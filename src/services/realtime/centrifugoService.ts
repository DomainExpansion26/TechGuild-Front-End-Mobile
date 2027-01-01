import { Centrifuge, Subscription } from 'centrifuge';
import { communicationApi } from '../api/modules/communicationApi';
import { ChatMessage } from '../../types/models';

export interface RealtimeConnectionHandlers {
  onPublication: (message: ChatMessage) => void;
  onStatusChange?: (status: 'connecting' | 'connected' | 'disconnected' | 'error', error?: string) => void;
}

export interface ActiveRealtimeHandle {
  disconnect: () => void;
}

/**
 * Connects to TechGuild's Centrifugo server using the exact `ws_url` returned
 * by `GET /v1/communication/token` and subscribes after calling subscribe-proxy.
 */
export async function connectChannelRealtime(params: {
  userId: string;
  channelId: string;
  handlers: RealtimeConnectionHandlers;
}): Promise<ActiveRealtimeHandle> {
  params.handlers.onStatusChange?.('connecting');

  const [, tokenRes] = await Promise.all([
    communicationApi.subscribeCentrifugoChannel({
      user: params.userId,
      channel: params.channelId,
    }),
    communicationApi.getCentrifugoToken(),
  ]);

  const wsUrl = tokenRes?.ws_url;
  if (!wsUrl || (!wsUrl.startsWith('ws://') && !wsUrl.startsWith('wss://'))) {
    throw new Error('Server did not return a valid real-time WebSocket URL.');
  }

  const client = new Centrifuge(wsUrl, {
    token: tokenRes.token,
    getToken: async () => {
      const fresh = await communicationApi.getCentrifugoToken();
      return fresh.token;
    },
  });

  const sub: Subscription = client.newSubscription(params.channelId);

  sub.on('subscribed', () => {
    params.handlers.onStatusChange?.('connected');
  });

  sub.on('publication', (ctx) => {
    const data = ctx?.data as ChatMessage | { message?: ChatMessage } | undefined;
    const candidate =
      data && typeof data === 'object' && 'message' in data && data.message
        ? data.message
        : data;
    if (candidate && typeof candidate === 'object' && 'id' in candidate && candidate.id) {
      params.handlers.onPublication(candidate as ChatMessage);
    }
  });

  sub.on('error', (ctx) => {
    params.handlers.onStatusChange?.('error', ctx?.error?.message || 'Subscription error');
  });

  client.on('disconnected', () => {
    params.handlers.onStatusChange?.('disconnected');
  });

  client.on('error', (ctx) => {
    params.handlers.onStatusChange?.('error', ctx?.error?.message || 'Connection error');
  });

  sub.subscribe();
  client.connect();

  return {
    disconnect: () => {
      try {
        sub.unsubscribe();
        sub.removeAllListeners();
        client.removeAllListeners();
        client.disconnect();
      } catch {
        // Ignore teardown errors
      }
    },
  };
}
