'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '@/context/GameContext';
import { AffectionBar } from '@/components/AffectionBar';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { Button } from '@/components/ui/button';
import { Option, VOICE_CONFIGS, MAX_ROUNDS } from '@/types/game';
import { Volume2, VolumeX } from 'lucide-react';

export const GameScreen: React.FC = () => {
  const { gameState, selectOption, addPartnerMessage, setIsLoading, isLoading } = useGame();
  const [audioUri, setAudioUri] = useState<string | undefined>(undefined);
  const [currentAudioMessageId, setCurrentAudioMessageId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isGeneratingRef = useRef(false);
  const lastGeneratedStep = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 获取语音配置
  const voiceConfig = VOICE_CONFIGS.find(v => v.type === gameState.voiceType);

  // 滚动到底部
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // 生成下一轮对话
  const generateNextRound = useCallback(async () => {
    // 防止重复生成
    if (isGeneratingRef.current || isLoading || gameState.gameOver) {
      return;
    }

    // 检查是否已经生成过这一轮
    if (lastGeneratedStep.current >= gameState.step) {
      return;
    }

    // 如果已经有选项了，不需要生成
    if (gameState.currentOptions.length > 0) {
      return;
    }

    isGeneratingRef.current = true;
    setIsLoading(true);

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
          isGameOver: false,
          won: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate response');
      }

      const data = await response.json();
      
      // 更新最后生成的轮次
      lastGeneratedStep.current = gameState.step;
      
      // 添加对方消息和选项
      addPartnerMessage(data.partnerMessage, data.options);
    } catch (error) {
      console.error('Failed to generate next round:', error);
      // 降级：添加默认消息
      addPartnerMessage('（沉默了一会儿）你说什么？', [
        { id: 'opt1', content: '对不起，我错了', score: 10 },
        { id: 'opt2', content: '我以后再也不会这样了', score: 5 },
        { id: 'opt3', content: '这个...我也不是故意的', score: -5 },
        { id: 'opt4', content: '你管我？', score: -20 },
        { id: 'opt5', content: '要不我们分手吧', score: -30 },
        { id: 'opt6', content: '这有什么大不了的', score: -10 },
      ]);
    } finally {
      isGeneratingRef.current = false;
      setIsLoading(false);
    }
  }, [gameState, isLoading, addPartnerMessage, setIsLoading]);

  // 生成语音
  const generateSpeech = useCallback(async (text: string) => {
    if (!voiceConfig || !text) return;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          speaker: voiceConfig.speaker,
          uid: `user-${Date.now()}`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const data = await response.json();
      setAudioUri(data.audioUri);
    } catch (error) {
      console.error('Failed to generate speech:', error);
    }
  }, [voiceConfig]);

  // 监听轮次变化，生成新对话
  useEffect(() => {
    if (gameState.step > 0 && !gameState.gameOver) {
      generateNextRound();
    }
  }, [gameState.step, gameState.gameOver, generateNextRound]);

  // 监听消息变化，生成语音
  useEffect(() => {
    const lastPartnerMessage = [...gameState.messages].reverse().find(m => m.role === 'partner');
    
    if (lastPartnerMessage && gameState.voiceType) {
      const messageId = `${lastPartnerMessage.role}-${lastPartnerMessage.content}-${gameState.messages.length}`;
      
      // 检测新消息
      if (currentAudioMessageId !== messageId) {
        setAudioUri(undefined);
        setCurrentAudioMessageId(messageId);
        generateSpeech(lastPartnerMessage.content);
      }
    }
  }, [gameState.messages, gameState.voiceType, currentAudioMessageId, generateSpeech]);

  // 滚动到底部
  useEffect(() => {
    scrollToBottom();
  }, [gameState.messages, scrollToBottom]);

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

  // 选择选项
  const handleSelectOption = async (option: Option) => {
    if (isLoading || gameState.gameOver) return;
    
    // 重置音频状态
    setAudioUri(undefined);
    setCurrentAudioMessageId(null);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    
    selectOption(option);
  };

  // 获取最后一条对方消息
  const lastPartnerMessage = [...gameState.messages].reverse().find(m => m.role === 'partner');

  return (
    <div className="min-h-screen flex flex-col" style={{
      background: 'linear-gradient(to bottom, #fce7f3, #f3e8ff, #e0e7ff)'
    }}>
      {/* 顶部信息栏 */}
      <div className="sticky top-0 bg-white/90 backdrop-blur-sm shadow-sm p-4 space-y-3 z-10">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold text-gray-800">
            第 {gameState.step} / {MAX_ROUNDS} 轮
          </span>
        </div>
        <AffectionBar affection={gameState.affection} />
      </div>

      {/* 对话区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {gameState.messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className="flex items-start space-x-2 max-w-[75%]">
              {message.role === 'partner' && (
                <div className="flex-shrink-0 w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-pink-600">TA</span>
                </div>
              )}
              <div
                className={`px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white rounded-br-md'
                    : 'bg-white text-gray-800 rounded-bl-md shadow'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">我</span>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* 语音播放按钮 */}
        {lastPartnerMessage && audioUri && (
          <div className="flex justify-start ml-10">
            <Button
              onClick={toggleAudio}
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-700"
            >
              {isPlaying ? (
                <VolumeX className="w-4 h-4 mr-1" />
              ) : (
                <Volume2 className="w-4 h-4 mr-1" />
              )}
              {isPlaying ? '暂停' : '播放语音'}
            </Button>
          </div>
        )}
        
        {/* 加载动画 */}
        {isLoading && <LoadingAnimation gender={gameState.gender} />}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 选项区域 */}
      {!isLoading && gameState.currentOptions.length > 0 && !gameState.gameOver && (
        <div className="sticky bottom-0 bg-white/90 backdrop-blur-sm border-t border-gray-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {gameState.currentOptions.map((option) => (
              <Button
                key={option.id}
                onClick={() => handleSelectOption(option)}
                variant="outline"
                className="h-auto min-h-[48px] px-4 py-3 text-left whitespace-pre-wrap text-sm font-normal hover:bg-pink-50 hover:border-pink-300 hover:text-pink-700"
              >
                {option.content}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* 隐藏的音频元素 */}
      {audioUri && (
        <audio
          ref={audioRef}
          src={audioUri}
          onEnded={() => setIsPlaying(false)}
          onError={() => console.error('Audio playback error')}
        />
      )}
    </div>
  );
};
