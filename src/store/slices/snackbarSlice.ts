import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type SnackbarType = 'success' | 'error' | 'warning' | 'info';

export interface SnackbarState {
  open: boolean;
  message: string;
  title: string | null;
  type: SnackbarType;
  duration: number;
}

const initialState: SnackbarState = {
  open: false,
  message: '',
  title: null,
  type: 'info',
  duration: 4000,
};

type ShowSnackbarPayload =
  | string
  | {
      message: string;
      title?: string | null;
      type?: SnackbarType;
      duration?: number;
    };

const snackbarSlice = createSlice({
  name: 'snackbar',
  initialState,
  reducers: {
    showSnackbar(state, action: PayloadAction<ShowSnackbarPayload>) {
      if (typeof action.payload === 'string') {
        state.message = action.payload;
        state.title = null;
        state.type = 'info';
        state.duration = 4000;
      } else {
        state.message = action.payload.message;
        state.title = action.payload.title ?? null;
        state.type = action.payload.type ?? 'info';
        state.duration = action.payload.duration ?? 4000;
      }
      state.open = true;
    },
    hideSnackbar(state) {
      state.open = false;
    },
  },
});

export const { showSnackbar, hideSnackbar } = snackbarSlice.actions;
export default snackbarSlice.reducer;
