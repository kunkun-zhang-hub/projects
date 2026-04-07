'use client';

import React from 'react';
import { GameProvider, useGame } from '@/context/GameContext';
import { StartScreen } from '@/components/StartScreen';
import { GameScreen } from '@/components/GameScreen';
import { GameOverScreen } from '@/components/GameOverScreen';

// 主游戏组件
const GameContainer: React.FC = () => {
  const { gameState } = useGame();

  // 根据游戏状态显示不同界面
  if (gameState.step === 0) {
    return <StartScreen />;
  } else if (gameState.gameOver) {
    return <GameOverScreen />;
  } else {
    return <GameScreen />;
  }
};

export default function Home() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
}
