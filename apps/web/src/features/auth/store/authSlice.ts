import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LoginResponse } from "../../../shared/types/auth";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: LoginResponse["user"] | null;
  tenant: LoginResponse["tenant"] | null;
  membership: LoginResponse["membership"] | null;
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  user: null,
  tenant: null,
  membership: null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<LoginResponse>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      state.tenant = action.payload.tenant;
      state.membership = action.payload.membership;
    },
    clearSession(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.tenant = null;
      state.membership = null;
    }
  }
});

export const { setSession, clearSession } = authSlice.actions;
export const authReducer = authSlice.reducer;
