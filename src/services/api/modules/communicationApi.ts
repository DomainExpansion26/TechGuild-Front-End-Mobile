import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { ChatMessage, CommunicationChannel, UploadedFileAsset } from '../../../types/models';

export const communicationApi = {
  getChannels: () =>
    apiClient.get<{
      dm?: CommunicationChannel[];
      party?: CommunicationChannel[];
      quest?: CommunicationChannel[];
      channels?: CommunicationChannel[];
    }>(ENDPOINTS.COMMUNICATION.CHANNELS),

  getCentrifugoToken: () =>
    apiClient.get<{ token: string; ws_url: string }>(ENDPOINTS.COMMUNICATION.CENTRIFUGO_TOKEN),

  subscribeCentrifugoChannel: (payload: { user: string; channel: string }) =>
    apiClient.post(ENDPOINTS.COMMUNICATION.CENTRIFUGO_SUBSCRIBE_PROXY, payload),

  searchMessages: (query: string) =>
    apiClient.get(ENDPOINTS.COMMUNICATION.SEARCH, { params: { q: query } }),

  createDirectMessageChannel: (recipientId: string) =>
    apiClient.post<CommunicationChannel>(ENDPOINTS.COMMUNICATION.CHANNELS, {
      recipient_id: recipientId,
    }),

  startTemporaryChat: (applicationId: string) =>
    apiClient.post<CommunicationChannel>(ENDPOINTS.COMMUNICATION.TEMPORARY_CHATS, {
      application_id: applicationId,
    }),

  endTemporaryChat: (channelId: string) =>
    apiClient.post(ENDPOINTS.COMMUNICATION.CHANNEL_END(channelId)),

  getChannelDetails: (channelId: string) =>
    apiClient.get<CommunicationChannel>(ENDPOINTS.COMMUNICATION.CHANNEL(channelId)),

  setChannelMuted: (channelId: string, muted: boolean) =>
    apiClient.patch(ENDPOINTS.COMMUNICATION.CHANNEL_MUTE(channelId), { muted }),

  getPinnedChannelMessages: (channelId: string) =>
    apiClient.get<{ messages?: ChatMessage[] } | ChatMessage[]>(
      ENDPOINTS.COMMUNICATION.PINNED_CHANNEL_MESSAGES(channelId),
    ),

  getChannelMembers: (channelId: string) =>
    apiClient.get(ENDPOINTS.COMMUNICATION.CHANNEL_MEMBERS(channelId)),

  getChannelMessages: (
    channelId: string,
    params: Record<string, string | number | undefined> = {},
  ) =>
    apiClient.get<{
      messages?: ChatMessage[];
      items?: ChatMessage[];
      next_cursor?: string;
      has_more?: boolean;
    }>(ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGES(channelId), { params }),

  sendChannelMessage: (channelId: string, content_text: string, message_type = 'text') =>
    apiClient.post<ChatMessage>(ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGES(channelId), {
      content_text,
      message_type,
    }),

  updateChannelMessage: (channelId: string, messageId: string, content_text: string) =>
    apiClient.patch<ChatMessage>(ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGE(channelId, messageId), {
      content_text,
    }),

  deleteChannelMessage: (channelId: string, messageId: string) =>
    apiClient.delete<{ tombstone?: boolean }>(
      ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGE(channelId, messageId),
    ),

  pinChannelMessage: (channelId: string, messageId: string) =>
    apiClient.post(ENDPOINTS.COMMUNICATION.PIN_CHANNEL_MESSAGE(channelId, messageId)),

  unpinChannelMessage: (channelId: string, messageId: string) =>
    apiClient.delete(ENDPOINTS.COMMUNICATION.PIN_CHANNEL_MESSAGE(channelId, messageId)),

  addMessageReaction: (channelId: string, messageId: string, emoji: string) =>
    apiClient.post(ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGE_REACTIONS(channelId, messageId), {
      emoji,
    }),

  removeMessageReaction: (channelId: string, messageId: string, reactionId: string) =>
    apiClient.delete(
      ENDPOINTS.COMMUNICATION.CHANNEL_MESSAGE_REACTION(channelId, messageId, reactionId),
    ),

  uploadChannelFile: (channelId: string, file: UploadedFileAsset) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
    return apiClient.upload(ENDPOINTS.COMMUNICATION.CHANNEL_FILES(channelId), formData);
  },
};

export default communicationApi;
