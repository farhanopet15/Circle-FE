import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../../lib/api";

type User = {
  id: string;
  username: string;
  email: string;
  full_name?: string | null;
  photo_profile?: string | null;
};

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
};

type LoginPayload = { email: string; password: string };
type RegisterPayload = { username: string; email: string; password: string; full_name: string };

type LoginResponse = {
  code: number;
  status: string;
  message: string;
  data: { user: User; token: string };
};

type RegisterResponse = LoginResponse;

export const login = createAsyncThunk<LoginResponse["data"], LoginPayload>(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<LoginResponse>("/api/auth/login", payload);
      return data.data;
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message || "Login gagal.");
    }
  }
);

export const register = createAsyncThunk<RegisterResponse["data"], RegisterPayload>(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<RegisterResponse>("/api/auth/register", payload);
      return data.data;
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message || "Register gagal.");
    }
  }
);

const initialState: AuthState = {
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      if (typeof window !== "undefined") localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    // login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<LoginResponse["data"]>) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem("token", action.payload.token);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<RegisterResponse["data"]>) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem("token", action.payload.token);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;