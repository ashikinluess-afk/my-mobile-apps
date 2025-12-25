import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types';
import { users } from '@/mocks/users';

const AUTH_STORAGE_KEY = '@petronas_auth_user';

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (storedUserId) {
        const user = users.find((u) => u.id === storedUserId);
        if (user) {
          setCurrentUser(user);
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setCurrentUser(user);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, userId);
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const switchUser = async (userId: string) => {
    await login(userId);
  };

  return {
    currentUser,
    isLoading,
    isAuthenticated: currentUser !== null,
    isManager: currentUser?.role === 'manager',
    isStaff: currentUser?.role === 'staff',
    login,
    logout,
    switchUser,
  };
});
