'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { Gender } from '@/types/game';

interface LoadingAnimationProps {
  gender: Gender | null;
}

export const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ gender }) => {
  const genderText = gender === 'female' ? '她' : gender === 'male' ? '他' : 'TA';

  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-3">
      <div className="relative">
        <Heart 
          className="w-10 h-10 text-pink-500 animate-pulse" 
          fill="currentColor"
        />
        <div className="absolute inset-0 animate-ping">
          <Heart 
            className="w-10 h-10 text-pink-300" 
            fill="currentColor"
          />
        </div>
      </div>
      <p className="text-gray-600 animate-pulse">{genderText}正在思考...</p>
    </div>
  );
};
