'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { Trophy, ArrowLeft, Medal, Crown, Award, Loader2 } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  score: number;
  scenario: string;
  playedAt: string;
}

interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  currentUserId: number | null;
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard', {
          credentials: 'include',
        });
        
        if (!response.ok) {
          throw new Error('获取排行榜失败');
        }
        
        const result = await response.json();
        setData(result);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
        setError('加载排行榜失败，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // 获取排名图标
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-gray-500 font-medium">{rank}</span>;
    }
  };

  // 获取排名样式
  const getRankStyle = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return 'bg-gradient-to-r from-pink-100 to-purple-100 border-pink-300';
    }
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200';
      case 2:
        return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200';
      case 3:
        return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200';
      default:
        return 'bg-white border-gray-100';
    }
  };

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
    }}>
      {/* 顶部导航栏 */}
      <Navbar />

      {/* 主内容区 */}
      <div className="max-w-4xl mx-auto p-4 py-8">
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur">
          <CardHeader className="text-center border-b border-gray-100">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full shadow-lg">
                <Trophy className="w-10 h-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
              🏆 哄人大师排行榜
            </CardTitle>
            <p className="text-sm text-gray-500 mt-2">
              只有登录用户的成绩才会出现在排行榜上
            </p>
          </CardHeader>
          
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin mb-4" />
                <p className="text-gray-500">加载中...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500 mb-4">{error}</p>
                <Button onClick={() => window.location.reload()} variant="outline">
                  重试
                </Button>
              </div>
            ) : data?.leaderboard.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">暂无排行数据</p>
                <p className="text-sm text-gray-400 mt-2">登录后玩游戏，成为第一个上榜的人吧！</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data?.leaderboard.map((entry) => {
                  const isCurrentUser = entry.userId === data?.currentUserId;
                  return (
                    <div
                      key={`${entry.userId}-${entry.playedAt}`}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all hover:shadow-md ${getRankStyle(entry.rank, isCurrentUser)}`}
                    >
                      {/* 排名 */}
                      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center">
                        {getRankIcon(entry.rank)}
                      </div>

                      {/* 用户名 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold truncate ${isCurrentUser ? 'text-pink-600' : 'text-gray-800'}`}>
                            {entry.username}
                          </span>
                          {isCurrentUser && (
                            <span className="px-2 py-0.5 text-xs bg-pink-500 text-white rounded-full">
                              你
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 truncate">{entry.scenario}</p>
                      </div>

                      {/* 分数 */}
                      <div className="text-right">
                        <div className={`text-xl font-bold ${entry.rank === 1 ? 'text-yellow-600' : entry.rank === 2 ? 'text-gray-500' : entry.rank === 3 ? 'text-amber-600' : 'text-purple-600'}`}>
                          {entry.score}
                        </div>
                        <p className="text-xs text-gray-400">好感度</p>
                      </div>

                      {/* 时间 */}
                      <div className="hidden sm:block text-right text-sm text-gray-400 min-w-[100px]">
                        {formatDate(entry.playedAt)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 提示信息 */}
            {!isLoading && !error && data?.leaderboard && data?.leaderboard.length > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-100">
                <p className="text-sm text-center text-gray-600">
                  💡 排名按<strong>最高好感度</strong>排序，同分按<strong>达成时间</strong>排序
                </p>
              </div>
            )}

            {/* 返回按钮 */}
            <div className="mt-8 text-center">
              <Link href="/">
                <Button variant="outline" className="gap-2 px-6">
                  <ArrowLeft className="w-4 h-4" />
                  返回首页
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
