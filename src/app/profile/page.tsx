'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { Loader2, Trophy, Heart, HeartCrack, Calendar, ArrowLeft } from 'lucide-react';

interface GameRecord {
  id: number;
  scenario: string;
  finalScore: number;
  result: 'win' | 'lose';
  playedAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);

  // 如果未登录，跳转到登录页
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // 获取游戏记录
  useEffect(() => {
    if (user) {
      const fetchRecords = async () => {
        try {
          const response = await fetch('/api/game-records/my');
          const data = await response.json();
          setRecords(data.records || []);
        } catch (error) {
          console.error('Failed to fetch records:', error);
        } finally {
          setIsLoadingRecords(false);
        }
      };
      fetchRecords();
    }
  }, [user]);

  // 格式化日期
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  // 统计数据
  const totalGames = records.length;
  const wins = records.filter(r => r.result === 'win').length;
  const avgScore = totalGames > 0 
    ? Math.round(records.reduce((sum, r) => sum + r.finalScore, 0) / totalGames) 
    : 0;

  // 加载中
  if (authLoading || !user) {
    return (
      <div className="min-h-screen" style={{
        background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
      }}>
        <Navbar />
        <div className="flex items-center justify-center p-4 pt-8">
          <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
    }}>
      {/* 顶部导航栏 */}
      <Navbar />

      {/* 主内容区 */}
      <div className="max-w-4xl mx-auto p-4 py-8">
        {/* 用户信息卡片 */}
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur mb-6">
          <CardHeader>
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              我的主页
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-800">{user.username}</p>
                  <p className="text-sm text-gray-500">
                    注册于 {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>
              <Link href="/">
                <Button variant="outline" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  返回首页
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* 统计卡片 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="shadow-lg border-0 bg-white/90 backdrop-blur">
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{totalGames}</p>
              <p className="text-xs text-gray-500">总场次</p>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-0 bg-white/90 backdrop-blur">
            <CardContent className="p-4 text-center">
              <Heart className="w-6 h-6 text-pink-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{wins}</p>
              <p className="text-xs text-gray-500">成功哄好</p>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-0 bg-white/90 backdrop-blur">
            <CardContent className="p-4 text-center">
              <span className="text-2xl">📊</span>
              <p className="text-2xl font-bold text-gray-800">{avgScore}</p>
              <p className="text-xs text-gray-500">平均好感度</p>
            </CardContent>
          </Card>
        </div>

        {/* 游戏记录列表 */}
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              游戏记录
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingRecords ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">还没有游戏记录</p>
                <Link href="/">
                  <Button className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600">
                    开始第一局
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record, index) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        record.result === 'win' 
                          ? 'bg-green-100' 
                          : 'bg-red-100'
                      }`}>
                        {record.result === 'win' ? (
                          <Heart className="w-5 h-5 text-green-600" fill="currentColor" />
                        ) : (
                          <HeartCrack className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{record.scenario}</p>
                        <p className="text-xs text-gray-500">{formatDate(record.playedAt)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        record.result === 'win' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {record.result === 'win' ? '通关' : '失败'}
                      </p>
                      <p className="text-sm text-gray-500">好感度: {record.finalScore}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
