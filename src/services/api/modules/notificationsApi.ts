import ENV from '../../../config/env';
import { APP_CONFIG } from '../../../constants/strings';
import { asyncStorage } from '../../storage';
import { NotificationItem } from '../../../types/models';
import { formatRelativeTime, getTimeGroup } from '../../../utils/date';
import { apiClient, ApiError } from '../apiClient';
import { ENDPOINTS } from '../endpoints';

// Session latches prevent repeating 404/405/501 calls within the same app session.
let isFeedEndpointUnavailable = false;
let isSettingsEndpointUnavailable = false;

export function resetNotificationLatchesForTests(): void {
  isFeedEndpointUnavailable = false;
  isSettingsEndpointUnavailable = false;
}

function isEndpointMissingError(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 404 || err.status === 405 || err.status === 501);
}

function feedStorageKey(userType: string, userId?: string): string {
  return `${APP_CONFIG.STORAGE_KEYS.NOTIFICATIONS_PREFIX}${userType}${userId ? `_${userId}` : ''}`;
}

function settingsStorageKey(userType: string, userId?: string): string {
  return `${APP_CONFIG.STORAGE_KEYS.NOTIFICATION_SETTINGS_PREFIX}${userType}${userId ? `_${userId}` : ''}`;
}

function normalizeNotification(raw: unknown): NotificationItem {
  const n = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const createdAt =
    typeof n.created_at === 'string'
      ? n.created_at
      : typeof n.createdAt === 'string'
      ? n.createdAt
      : typeof n.timestamp === 'string'
      ? n.timestamp
      : undefined;
  const groupRaw = typeof n.group === 'string' ? n.group : undefined;
  const group: 'today' | 'yesterday' | 'week' =
    groupRaw === 'today' || groupRaw === 'yesterday' || groupRaw === 'week'
      ? groupRaw
      : getTimeGroup(createdAt);

  return {
    id: String(n.id ?? n._id ?? Math.random().toString(36).slice(2)),
    group,
    type: String(n.type ?? 'quest').toLowerCase(),
    tone: (n.tone as NotificationItem['tone']) || 'info',
    title: String(n.title ?? 'Notification'),
    description: String(n.description ?? n.message ?? n.body ?? ''),
    time: typeof n.time === 'string' && n.time ? n.time : formatRelativeTime(createdAt),
    source: typeof n.source === 'string' ? n.source : typeof n.category_label === 'string' ? n.category_label : undefined,
    read: Boolean(n.read ?? n.is_read ?? false),
    actionUrl: typeof n.action_url === 'string' ? n.action_url : typeof n.link === 'string' ? n.link : undefined,
    actionLabel: typeof n.action_label === 'string' ? n.action_label : undefined,
    created_at: createdAt,
  };
}

export const notificationsApi = {
  isFeedUnavailable: () => isFeedEndpointUnavailable,

  async fetchNotifications(params: {
    userType: string;
    userId?: string;
  }): Promise<{ notifications: NotificationItem[]; source: 'api' | 'cache' }> {
    const key = feedStorageKey(params.userType, params.userId);
    const cached = (await asyncStorage.getJson<NotificationItem[]>(key)) ?? [];

    if (!ENV.ENABLE_NOTIFICATIONS_API || isFeedEndpointUnavailable) {
      return { notifications: cached, source: 'cache' };
    }

    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.NOTIFICATIONS.BASE, {
        params: { account_type: params.userType },
      });
      const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
      const list = Array.isArray(res)
        ? res
        : Array.isArray(obj.notifications)
        ? obj.notifications
        : Array.isArray(obj.items)
        ? obj.items
        : Array.isArray((obj.data as Record<string, unknown>)?.notifications)
        ? ((obj.data as Record<string, unknown>).notifications as unknown[])
        : Array.isArray(obj.data)
        ? obj.data
        : [];
      const normalized = list.map(normalizeNotification);
      await asyncStorage.setJson(key, normalized);
      return { notifications: normalized, source: 'api' };
    } catch (err) {
      if (isEndpointMissingError(err)) {
        isFeedEndpointUnavailable = true;
      }
      return { notifications: cached, source: 'cache' };
    }
  },

  async markRead(params: {
    userType: string;
    userId?: string;
    id: string;
    read: boolean;
  }): Promise<NotificationItem[]> {
    const key = feedStorageKey(params.userType, params.userId);
    const cached = (await asyncStorage.getJson<NotificationItem[]>(key)) ?? [];
    const next = cached.map((item) =>
      item.id === params.id ? { ...item, read: params.read } : item,
    );
    await asyncStorage.setJson(key, next);

    if (!ENV.ENABLE_NOTIFICATIONS_API || isFeedEndpointUnavailable) {
      return next;
    }

    try {
      const endpoint = params.read
        ? ENDPOINTS.NOTIFICATIONS.MARK_READ(params.id)
        : ENDPOINTS.NOTIFICATIONS.MARK_UNREAD(params.id);
      await apiClient.patch(endpoint, { account_type: params.userType, read: params.read });
    } catch (err) {
      if (isEndpointMissingError(err)) {
        isFeedEndpointUnavailable = true;
      }
    }
    return next;
  },

  async markAllRead(params: { userType: string; userId?: string }): Promise<NotificationItem[]> {
    const key = feedStorageKey(params.userType, params.userId);
    const cached = (await asyncStorage.getJson<NotificationItem[]>(key)) ?? [];
    const next = cached.map((item) => ({ ...item, read: true }));
    await asyncStorage.setJson(key, next);

    if (!ENV.ENABLE_NOTIFICATIONS_API || isFeedEndpointUnavailable) {
      return next;
    }

    try {
      await apiClient.patch(ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, {
        account_type: params.userType,
      });
    } catch (err) {
      if (isEndpointMissingError(err)) {
        isFeedEndpointUnavailable = true;
      }
    }
    return next;
  },

  async deleteNotification(params: {
    userType: string;
    userId?: string;
    id: string;
  }): Promise<NotificationItem[]> {
    const key = feedStorageKey(params.userType, params.userId);
    const cached = (await asyncStorage.getJson<NotificationItem[]>(key)) ?? [];
    const next = cached.filter((item) => item.id !== params.id);
    await asyncStorage.setJson(key, next);

    if (!ENV.ENABLE_NOTIFICATIONS_API || isFeedEndpointUnavailable) {
      return next;
    }

    try {
      await apiClient.delete(ENDPOINTS.NOTIFICATIONS.DELETE(params.id), {
        params: { account_type: params.userType },
      });
    } catch (err) {
      if (isEndpointMissingError(err)) {
        isFeedEndpointUnavailable = true;
      }
    }
    return next;
  },

  async getSettings(userType: string, userId?: string): Promise<Record<string, unknown> | null> {
    const key = settingsStorageKey(userType, userId);
    if (!isSettingsEndpointUnavailable) {
      try {
        const res = await apiClient.get<Record<string, unknown>>(ENDPOINTS.SETTINGS.NOTIFICATIONS);
        await asyncStorage.setJson(key, res);
        return res;
      } catch (err) {
        if (isEndpointMissingError(err)) {
          isSettingsEndpointUnavailable = true;
        }
      }
    }
    return asyncStorage.getJson<Record<string, unknown>>(key);
  },

  // OpenAPI UpdateNotificationsRequest expects { preferences: { email, push } }.
  async updateSettings(
    userType: string,
    preferences: { email: boolean; push: boolean },
    cachedSections?: unknown,
    userId?: string,
  ): Promise<{ synced: boolean }> {
    const key = settingsStorageKey(userType, userId);
    if (cachedSections !== undefined) {
      await asyncStorage.setJson(key, cachedSections);
    }
    if (isSettingsEndpointUnavailable) {
      return { synced: false };
    }
    try {
      await apiClient.patch(ENDPOINTS.SETTINGS.NOTIFICATIONS, {
        preferences: {
          email: Boolean(preferences.email),
          push: Boolean(preferences.push),
        },
      });
      return { synced: true };
    } catch (err) {
      if (isEndpointMissingError(err)) {
        isSettingsEndpointUnavailable = true;
      }
      throw err;
    }
  },
};

export default notificationsApi;
