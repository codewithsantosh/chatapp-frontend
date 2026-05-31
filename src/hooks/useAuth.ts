import { useState, useEffect, useCallback } from 'react';
import authService, { User } from '../services/authService';
import { socketService } from '../services/socketService';

type AuthState = 'loading' | 'authenticated' | 'unauthenticated';

export function useAuth() {
  const [state, setState] = useState<AuthState>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const session = await authService.getSession();
        if (session) {
          const validUser = await authService.verifyToken(session.token);
          if (validUser) {
            setUser(validUser);
            setToken(session.token);
            setState('authenticated');
            return;
          }
          await authService.clearSession();
        }
      } catch {
      }
      setState('unauthenticated');
    })();
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setError(null);
    try {
      const { token: t, user: u } = await authService.login(username, password);
      await authService.saveSession(t, u);
      setUser(u);
      setToken(t);
      setState('authenticated');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    }
  }, []);

  const register = useCallback(async (username: string, password: string) => {
    setError(null);
    try {
      const { token: t, user: u } = await authService.register(username, password);
      await authService.saveSession(t, u);
      setUser(u);
      setToken(t);
      setState('authenticated');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    socketService.disconnect();
    await authService.clearSession();
    setUser(null);
    setToken(null);
    setState('unauthenticated');
  }, []);

  return { state, user, token, error, login, register, logout };
}
