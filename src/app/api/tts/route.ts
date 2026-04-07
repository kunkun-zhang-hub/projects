import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

interface TTSRequest {
  text: string;
  speaker: string;
  uid: string;
}

interface TTSResponse {
  audioUri: string;
  audioSize: number;
}

// 清理文本用于语音合成（去掉括号里的动作描述）
const cleanTextForTTS = (text: string): string => {
  return text
    .replace(/（[^）]*）/g, '')  // 去掉中文括号
    .replace(/\([^)]*\)/g, '')   // 去掉英文括号
    .replace(/\[[^\]]*\]/g, '')  // 去掉中括号
    .replace(/[「」『』]/g, '')  // 去掉其他标点
    .trim();
};

export async function POST(request: NextRequest) {
  try {
    const body: TTSRequest = await request.json();
    const { text, speaker, uid } = body;

    // 验证必要参数
    if (!text || !speaker || !uid) {
      return NextResponse.json(
        { error: 'Missing required parameters: text, speaker, or uid' },
        { status: 400 }
      );
    }

    // 清理文本
    const cleanText = cleanTextForTTS(text);
    
    if (!cleanText) {
      return NextResponse.json(
        { error: 'Text is empty after cleaning' },
        { status: 400 }
      );
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);

    // 调用 TTS
    const response = await client.synthesize({
      uid,
      text: cleanText,
      speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
    });

    const result: TTSResponse = {
      audioUri: response.audioUri,
      audioSize: response.audioSize,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('TTS API error:', error);
    return NextResponse.json(
      { error: 'Failed to synthesize speech' },
      { status: 500 }
    );
  }
}
