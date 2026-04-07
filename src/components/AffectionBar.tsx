'use client';

import React from 'react';
import { MIN_AFFECTION, MAX_AFFECTION } from '@/types/game';

interface AffectionBarProps {
  affection: number;
}

export const AffectionBar: React.FC<AffectionBarProps> = ({ affection }) => {
  // 计算进度条百分比（基于 -50 到 100 的范围）
  const percentage = ((affection - MIN_AFFECTION) / (MAX_AFFECTION - MIN_AFFECTION)) * 100;
  
  // 根据好感度获取颜色
  const getColor = (): string => {
    if (affection < 0) return '#ef4444'; // 红色
    if (affection < 50) return '#eab308'; // 黄色
    if (affection < 80) return '#3b82f6'; // 蓝色
    return '#22c55e'; // 绿色
  };

  // 根据好感度获取表情
  const getEmoji = (): string => {
    if (affection < -20) return '😢';
    if (affection < 0) return '😔';
    if (affection < 30) return '😐';
    if (affection < 60) return '🙂';
    if (affection < 80) return '😊';
    return '🥰';
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">好感度</span>
        <span className="text-2xl">{getEmoji()}</span>
      </div>
      <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.max(0, Math.min(100, percentage))}%`,
            backgroundColor: getColor(),
          }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>💔 {MIN_AFFECTION}</span>
        <span className="font-semibold text-gray-700" style={{ color: getColor() }}>
          {affection}
        </span>
        <span>❤️ {MAX_AFFECTION}</span>
      </div>
    </div>
  );
};
