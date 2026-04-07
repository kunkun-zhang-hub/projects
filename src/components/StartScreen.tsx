'use client';

import React from 'react';
import Link from 'next/link';
import { useGame } from '@/context/GameContext';
import { SCENARIOS, getVoiceConfigsByGender, Gender } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Navbar } from '@/components/Navbar';
import { Heart, BookOpen, Trophy } from 'lucide-react';

export const StartScreen: React.FC = () => {
  const { gameState, setGender, setScenario, setVoiceType, startGame } = useGame();

  const handleGenderChange = (value: string) => {
    const gender = value as Gender;
    setGender(gender);
    // 重置语音选择
    setVoiceType(null as any);
  };

  const handleStartGame = () => {
    if (gameState.gender && gameState.scenario && gameState.voiceType) {
      startGame();
    }
  };

  const voiceConfigs = gameState.gender ? getVoiceConfigsByGender(gameState.gender) : [];

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
    }}>
      {/* 顶部导航栏 */}
      <Navbar />
      
      {/* 主内容区 */}
      <div className="flex items-center justify-center p-4 pt-8">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 backdrop-blur">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-3 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full">
                <Heart className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              哄哄模拟器
            </CardTitle>
            <CardDescription className="text-base text-gray-600">
              AI扮演生气的对象，看看你能不能在10轮内把TA哄好
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* 性别选择 */}
            <div className="space-y-3">
              <Label className="text-base font-semibold text-gray-700">选择对方性别</Label>
              <RadioGroup
                value={gameState.gender || ''}
                onValueChange={handleGenderChange}
                className="grid grid-cols-2 gap-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female" className="cursor-pointer">女</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male" className="cursor-pointer">男</Label>
                </div>
              </RadioGroup>
            </div>

            {/* 场景选择 */}
            <div className="space-y-3">
              <Label className="text-base font-semibold text-gray-700">选择场景</Label>
              <RadioGroup
                value={gameState.scenario?.id || ''}
                onValueChange={(value) => {
                  const scenario = SCENARIOS.find(s => s.id === value);
                  if (scenario) setScenario(scenario);
                }}
                className="space-y-2"
              >
                {SCENARIOS.map(scenario => (
                  <div key={scenario.id} className="flex items-start space-x-2">
                    <RadioGroupItem value={scenario.id} id={scenario.id} className="mt-1" />
                    <div className="flex-1">
                      <Label htmlFor={scenario.id} className="cursor-pointer font-medium">
                        {scenario.title}
                      </Label>
                      <p className="text-sm text-gray-500 mt-0.5">{scenario.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* 语音选择 */}
            {gameState.gender && (
              <div className="space-y-3">
                <Label className="text-base font-semibold text-gray-700">选择语音类型</Label>
                <RadioGroup
                  value={gameState.voiceType || ''}
                  onValueChange={(value) => setVoiceType(value as any)}
                  className="space-y-2"
                >
                  {voiceConfigs.map(voice => (
                    <div key={voice.type} className="flex items-center space-x-2">
                      <RadioGroupItem value={voice.type} id={voice.type} />
                      <Label htmlFor={voice.type} className="cursor-pointer">{voice.label}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}

            {/* 开始按钮 */}
            <Button
              onClick={handleStartGame}
              disabled={!gameState.gender || !gameState.scenario || !gameState.voiceType}
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              开始游戏
            </Button>

            {/* 其他入口 */}
            <div className="grid grid-cols-2 gap-3">
              <Link href="/leaderboard">
                <Button
                  variant="outline"
                  className="w-full h-12 text-base font-medium border-purple-200 hover:bg-purple-50 hover:border-purple-300"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  排行榜
                </Button>
              </Link>
              <Link href="/blog">
                <Button
                  variant="outline"
                  className="w-full h-12 text-base font-medium border-pink-200 hover:bg-pink-50 hover:border-pink-300"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  恋爱攻略
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
