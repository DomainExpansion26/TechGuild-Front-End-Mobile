import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NotificationItem } from '../../types/models';

export interface NotificationsState {
  items: NotificationItem[];
  source: 'api' | 'cache' | null;
  loading: boolean;
}

const initialState: NotificationsState = {
  items: [],
  source: null,
  loading: false,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotificationsLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setNotifications(
      state,
      action: PayloadAction<{ items: NotificationItem[]; source: 'api' | 'cache' }>,
    ) {
      state.items = action.payload.items;
      state.source = action.payload.source;
      state.loading = false;
    },
    setNotificationItems(state, action: PayloadAction<NotificationItem[]>) {
      state.items = action.payload;
    },
    clearNotifications(state) {
      state.items = [];
      state.source = null;
      state.loading = false;
    },
  },
});

export const {
  setNotificationsLoading,
  setNotifications,
  setNotificationItems,
  clearNotifications,
} = notificationsSlice.actions;
export default notificationsSlice.reducer;
