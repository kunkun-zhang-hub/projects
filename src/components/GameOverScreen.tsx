'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, HeartCrack, Volume2, VolumeX, CheckCircle, AlertCircle } from 'lucide-react';
import { VOICE_CONFIGS } from '@/types/game';

export const GameOverScreen: React.FC = () => {
  const { gameState, resetGame } = useGame();
  const { user, isLoading: authLoading } = useAuth();
  const [endMessage, setEndMessage] = useState<string>('');
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<string>('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [recordSaved, setRecordSaved] = useState<'saving' | 'success' | 'error' | 'needLogin' | null>(null);

  // 添加调试日志：跟踪 auth 状态变化
  useEffect(() => {
    console.log('[GameOverScreen] Auth state:', { authLoading, user: user ? user.username : null });
  }, [authLoading, user]);

  const voiceConfig = VOICE_CONFIGS.find(v => v.type === gameState.voiceType);

  // 游戏结束时保存记录
  useEffect(() => {
    // 只在游戏结束时执行
    if (!gameState.gameOver) return;
    
    // 已经有保存结果了，不再重复
    if (recordSaved !== null) return;
    
    // auth 还在加载中，等待
    if (authLoading) {
      console.log('[GameOverScreen] Auth loading, waiting...');
      return;
    }

    console.log('[GameOverScreen] Auth ready, user:', user ? user.username : 'null');

    // 未登录用户
    if (!user) {
      console.log('[GameOverScreen] No user, setting needLogin');
      setRecordSaved('needLogin');
      return;
    }

    // 已登录，执行保存
    const saveRecord = async () => {
      setRecordSaved('saving');
      
      // 检查浏览器 Cookie
      if (typeof document !== 'undefined') {
        const cookies = document.cookie;
        console.log('[GameOverScreen] Browser cookies before save:', cookies || '(empty)');
      }
      
      try {
        const response = await fetch('/api/game-records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include', // 确保发送 cookies
          body: JSON.stringify({
            scenario: gameState.scenario?.title || '未知场景',
            finalScore: gameState.affection,
            result: gameState.won ? 'win' : 'lose',
          }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          console.log('[GameOverScreen] Record saved successfully');
          setRecordSaved('success');
        } else if (data.needLogin) {
          console.log('[GameOverScreen] Need login from API');
          setRecordSaved('needLogin');
        } else {
          console.log('[GameOverScreen] Save failed:', data.error);
          setRecordSaved('error');
        }
      } catch (error) {
        console.error('[GameOverScreen] Save error:', error);
        setRecordSaved('error');
      }
    };

    console.log('[GameOverScreen] User logged in, saving record...');
    saveRecord();
  }, [gameState.gameOver, authLoading, user, recordSaved, gameState.scenario?.title, gameState.affection, gameState.won]);

  // 获取结束对话
  const fetchEndMessage = useCallback(async () => {
    if (!gameState.gameOver) return;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender: gameState.gender,
          scenario: gameState.scenario?.title,
          messages: gameState.messages,
          affection: gameState.affection,
          step: gameState.step,
          isGameOver: true,
          won: gameState.won,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate end message');
      }

      const data = await response.json();
      setEndMessage(data.partnerMessage);
      
      // 生成语音
      if (voiceConfig && data.partnerMessage) {
        const ttsResponse = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: data.partnerMessage,
            speaker: voiceConfig.speaker,
            uid: `user-${Date.now()}`,
          }),
        });

        if (ttsResponse.ok) {
          const ttsData = await ttsResponse.json();
          setAudioUri(ttsData.audioUri);
        }
      }
    } catch (error) {
      console.error('Failed to generate end message:', error);
      // 降级：使用默认消息
      setEndMessage(
        gameState.won 
          ? '（叹了口气）算了，我原谅你了。下不为例哦！'
          : '（冷漠地看着）我们...还是算了吧。'
      );
    } finally {
      setIsLoading(false);
    }
  }, [gameState, voiceConfig]);

  // 获取总结话语
  const fetchSummary = useCallback(async () => {
    if (!gameState.gameOver) return;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender: gameState.gender,
          scenario: gameState.scenario?.title,
          messages: gameState.messages,
          affection: gameState.affection,
          step: gameState.step,
          isGameOver: true,
          won: gameState.won,
          generateSummary: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary');
      }

      const data = await response.json();
      setSummary(data.summary || '用心比用脑更动人');
    } catch (error) {
      console.error('Failed to generate summary:', error);
      // 降级：使用默认总结
      setSummary(
        gameState.won 
          ? '真诚是最好的套路'
          : '敷衍是感情的杀手'
      );
    } finally {
      setIsLoadingSummary(false);
    }
  }, [gameState]);

  useEffect(() => {
    fetchEndMessage();
    fetchSummary();
  }, [fetchEndMessage, fetchSummary]);

  // 播放/暂停语音
  const toggleAudio = () => {
    if (!audioRef.current || !audioUri) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // 重玩
  const handleReplay = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    // 重置保存状态
    setRecordSaved(null);
    resetGame();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: gameState.won
        ? 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
        : 'linear-gradient(135deg, #fee2e2 0%, #fecaca 50%, #fca5a5 100%)'
    }}>
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 backdrop-blur">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className={`p-3 rounded-full ${
              gameState.won 
                ? 'bg-gradient-to-r from-pink-500 to-purple-500' 
                : 'bg-gradient-to-r from-red-400 to-red-500'
            }`}>
              {gameState.won ? (
                <Heart className="w-12 h-12 text-white" fill="currentColor" />
              ) : (
                <HeartCrack className="w-12 h-12 text-white" />
              )}
            </div>
          </div>
          <CardTitle className={`text-3xl font-bold ${
            gameState.won 
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent' 
              : 'text-red-600'
          }`}>
            {gameState.won ? '🎉 通关！' : '💔 失败了'}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* 结束对话 */}
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-pulse text-gray-500">
                {gameState.won ? '正在生成甜蜜的结束语...' : '正在生成绝情的结束语...'}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-center text-gray-800 leading-relaxed">{endMessage}</p>
              
              {/* 语音播放按钮 */}
              {audioUri && (
                <div className="flex justify-center mt-3">
                  <Button
                    onClick={toggleAudio}
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-800"
                  >
                    {isPlaying ? (
                      <>
                        <VolumeX className="w-4 h-4 mr-1" />
                        暂停语音
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 mr-1" />
                        播放语音
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* 结果信息 */}
          <div className="text-center space-y-2">
            <p className="text-gray-600">
              最终好感度：<span className={`font-semibold ${
                gameState.won ? 'text-green-600' : 'text-red-600'
              }`}>{gameState.affection}</span>
            </p>
            <p className="text-sm text-gray-500">
              {gameState.won 
                ? '恭喜你成功哄好了TA！'
                : '很遗憾，TA已经对你失望了...'}
            </p>
          </div>

          {/* 总结话语 */}
          <div className="text-center py-3 px-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-100">
            {isLoadingSummary ? (
              <p className="text-sm text-gray-500 animate-pulse">正在分析对话...</p>
            ) : (
              <p className={`text-sm font-medium italic ${
                gameState.won ? 'text-purple-700' : 'text-red-700'
              }`}>
                💡 {summary}
              </p>
            )}
          </div>

          {/* 游戏记录保存状态 */}
          {recordSaved && (
            <div className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg ${
              recordSaved === 'success' ? 'bg-green-50 text-green-700' :
              recordSaved === 'needLogin' ? 'bg-yellow-50 text-yellow-700' :
              recordSaved === 'saving' ? 'bg-gray-50 text-gray-500' :
              'bg-red-50 text-red-700'
            }`}>
              {recordSaved === 'saving' && (
                <>
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  <span className="text-sm">正在保存游戏记录...</span>
                </>
              )}
              {recordSaved === 'success' && (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">您的游戏记录已保存</span>
                </>
              )}
              {recordSaved === 'needLogin' && (
                <>
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">
                    登录后可保存你的游戏记录，{' '}
                    <Link href="/login" className="underline font-medium">
                      去登录
                    </Link>
                  </span>
                </>
              )}
              {recordSaved === 'error' && (
                <>
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">保存失败，请稍后重试</span>
                </>
              )}
            </div>
          )}

          {/* 提示 */}
          <div className="text-center">
            <p className="text-sm text-gray-500">
              {gameState.won 
                ? '分享给朋友试试？'
                : '再试一次？'}
            </p>
          </div>

          {/* 重玩按钮 */}
          <Button
            onClick={handleReplay}
            className={`w-full h-12 text-lg font-semibold ${
              gameState.won
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600'
                : 'bg-gradient-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600'
            }`}
          >
            再玩一次
          </Button>
        </CardContent>
      </Card>

      {/* 隐藏的音频元素 */}
      {audioUri && (
        <audio
          ref={audioRef}
          src={audioUri}
          onEnded={() => setIsPlaying(false)}
          onError={() => console.error('Audio playback error')}
        />
      )}

      {/* 成功撒花动画 */}
      {gameState.won && (
        <style jsx global>{`
          @keyframes fall {
            to {
              transform: translateY(100vh) rotate(720deg);
            }
          }
        `}</style>
      )}
    </div>
  );
};
