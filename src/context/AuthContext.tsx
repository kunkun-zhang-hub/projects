'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface User {
  id: number;
  username: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 获取当前用户信息
  const fetchUser = useCallback(async () => {
    console.log('[AuthContext] fetchUser started');
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include', // 确保发送 cookies
      });
      const data = await response.json();
      console.log('[AuthContext] fetchUser response:', JSON.stringify(data));
      
      // 检查浏览器 Cookie
      if (typeof document !== 'undefined') {
        const cookies = document.cookie;
        console.log('[AuthContext] Browser cookies:', cookies || '(empty)');
      }
      
      setUser(data.user);
    } catch (error) {
      console.error('[AuthContext] Failed to fetch user:', error);
      setUser(null);
    } finally {
      console.log('[AuthContext] Setting isLoading to false');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // 登录
  const login = async (username: string, password: string) => {
    try {
      console.log('[AuthContext] Login attempt for:', username);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // 确保发送和接收 cookies
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log('[AuthContext] Login response:', JSON.stringify(data));

      if (!response.ok) {
        return { success: false, error: data.error || '登录失败' };
      }

      // 检查浏览器 Cookie
      if (typeof document !== 'undefined') {
        const cookies = document.cookie;
        console.log('[AuthContext] Browser cookies after login:', cookies || '(empty)');
      }

      setUser(data.user);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: '登录失败，请稍后重试' };
    }
  };

  // 注册
  const register = async (username: string, password: string) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // 确保发送和接收 cookies
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || '注册失败' };
      }

      setUser(data.user);
      return { success: true };
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, error: '注册失败，请稍后重试' };
    }
  };

  // 登出
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { 
        method: 'POST',
        credentials: 'include', // 确保发送 cookies
      });
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
