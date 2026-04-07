'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Heart, User, LogOut, Loader2, Trophy } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isLoading, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="sticky top-0 bg-white/90 backdrop-blur-sm shadow-sm z-50">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            哄哄模拟器
          </span>
        </Link>

        {/* 右侧操作区 */}
        <div className="flex items-center gap-3">
          {/* 排行榜入口 */}
          <Link href="/leaderboard">
            <Button variant="ghost" size="sm" className="gap-2 text-gray-600 hover:text-gray-800">
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">排行榜</span>
            </Button>
          </Link>

          {/* 用户状态 */}
          {isLoading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link href="/profile">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-pink-50 rounded-full hover:bg-pink-100 transition-colors cursor-pointer">
                  <User className="w-4 h-4 text-pink-500" />
                  <span className="text-sm font-medium text-gray-700">{user.username}</span>
                </div>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-500 hover:text-gray-700"
              >
                <LogOut className="w-4 h-4 mr-1" />
                退出
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-800">
                  登录
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600">
                  注册
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
