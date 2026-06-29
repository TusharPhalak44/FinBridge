import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import type { LoginResponse } from "../../../shared/types/auth";
import { clearSession, setSession } from "../store/authSlice";

export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state: RootState) => state.auth);

  return {
    auth,
    isAuthenticated: Boolean(auth.accessToken),
    setSession: (payload: LoginResponse) => dispatch(setSession(payload)),
    clearSession: () => dispatch(clearSession())
  };
}
