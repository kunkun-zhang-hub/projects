'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  GameState,
  Gender,
  Scenario,
  VoiceType,
  Option,
  Message,
  INITIAL_AFFECTION,
  MAX_AFFECTION,
  MIN_AFFECTION,
  WIN_AFFECTION,
  MAX_ROUNDS,
} from '@/types/game';

interface GameContextType {
  gameState: GameState;
  setGender: (gender: Gender) => void;
  setScenario: (scenario: Scenario) => void;
  setVoiceType: (voiceType: VoiceType) => void;
  startGame: () => void;
  selectOption: (option: Option) => void;
  resetGame: () => void;
  addPartnerMessage: (content: string, options: Option[]) => void;
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

const initialGameState: GameState = {
  step: 0,
  affection: INITIAL_AFFECTION,
  gender: null,
  scenario: null,
  voiceType: null,
  messages: [],
  currentOptions: [],
  gameOver: false,
  won: false,
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [isLoading, setIsLoading] = useState(false);
  const isGeneratingRef = useRef(false);

  const setGender = useCallback((gender: Gender) => {
    setGameState(prev => ({ ...prev, gender }));
  }, []);

  const setScenario = useCallback((scenario: Scenario) => {
    setGameState(prev => ({ ...prev, scenario }));
  }, []);

  const setVoiceType = useCallback((voiceType: VoiceType) => {
    setGameState(prev => ({ ...prev, voiceType }));
  }, []);

  const startGame = useCallback(() => {
    setGameState(prev => {
      // 从 prev 读取最新值，避免闭包陷阱
      const gender = prev.gender;
      const scenario = prev.scenario;
      const voiceType = prev.voiceType;

      if (!gender || !scenario || !voiceType) {
        console.error('Missing game config:', { gender, scenario, voiceType });
        return prev;
      }

      return {
        ...prev,
        step: 1,
        messages: [],
        currentOptions: [],
        gameOver: false,
        won: false,
        affection: INITIAL_AFFECTION,
      };
    });
  }, []);

  const selectOption = useCallback((option: Option) => {
    // 防止重复生成
    if (isGeneratingRef.current) {
      return;
    }

    setGameState(prev => {
      // 添加用户选择的消息
      const userMessage: Message = {
        role: 'user',
        content: option.content,
      };

      const newMessages = [...prev.messages, userMessage];
      
      // 计算新的好感度
      let newAffection = prev.affection + option.score;
      newAffection = Math.max(MIN_AFFECTION, Math.min(MAX_AFFECTION, newAffection));

      // 检查是否游戏结束
      const newStep = prev.step + 1;
      let gameOver = false;
      let won = false;

      // 失败条件：好感度 < -50
      if (newAffection < MIN_AFFECTION) {
        gameOver = true;
        won = false;
      }
      // 胜利条件：好感度 >= 80
      else if (newAffection >= WIN_AFFECTION) {
        gameOver = true;
        won = true;
      }
      // 失败条件：10轮用完好感度 < 80
      else if (newStep > MAX_ROUNDS) {
        gameOver = true;
        won = false;
      }

      return {
        ...prev,
        messages: newMessages,
        affection: newAffection,
        step: newStep,
        gameOver,
        won,
        currentOptions: [],  // 清空选项，让 generateNextRound 生成新的对话
      };
    });
  }, []);

  const addPartnerMessage = useCallback((content: string, options: Option[]) => {
    setGameState(prev => {
      const partnerMessage: Message = {
        role: 'partner',
        content,
      };

      return {
        ...prev,
        messages: [...prev.messages, partnerMessage],
        currentOptions: options,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    isGeneratingRef.current = false;
    setIsLoading(false);
    setGameState(initialGameState);
  }, []);

  const value: GameContextType = {
    gameState,
    setGender,
    setScenario,
    setVoiceType,
    startGame,
    selectOption,
    resetGame,
    addPartnerMessage,
    setIsLoading,
    isLoading,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
