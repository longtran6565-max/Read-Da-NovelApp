import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  loginUser,
  logoutUser,
  refreshUserProfile,
  registerUser,
  selectAuthBootstrapping,
  selectAuthUser,
  setUser,
} from '../store/authSlice';

export default function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector(selectAuthUser);
  const isLoading = useSelector(selectAuthBootstrapping);

  return useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login: (payload) => dispatch(loginUser(payload)).unwrap(),
      register: (payload) => dispatch(registerUser(payload)).unwrap(),
      logout: () => dispatch(logoutUser()).unwrap(),
      refreshProfile: () => dispatch(refreshUserProfile()).unwrap(),
      setUser: (nextUser) => dispatch(setUser(nextUser)),
    }),
    [dispatch, isLoading, user],
  );
}
