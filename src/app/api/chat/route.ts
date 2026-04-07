import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { Message, Option, Gender } from '@/types/game';

// 清理文本用于语音合成
export const cleanTextForSpeech = (text: string): string => {
  return text
    .replace(/（[^）]*）/g, '')  // 去掉中文括号
    .replace(/\([^)]*\)/g, '')   // 去掉英文括号
    .replace(/\[[^\]]*\]/g, '')  // 去掉中括号
    .replace(/[「」『』]/g, '')  // 去掉其他标点
    .trim();
};

interface ChatRequest {
  gender: Gender;
  scenario: string;
  messages: Message[];
  affection: number;
  step: number;
  isGameOver: boolean;
  won: boolean;
  generateSummary?: boolean;  // 是否生成总结话语
}

interface ChatResponse {
  partnerMessage: string;
  options: Option[];
  summary?: string;  // 总结话语
}

// 根据好感度获取情绪描述
const getEmotionByAffection = (affection: number): string => {
  if (affection < 0) {
    return '非常生气，可能冷暴力或激烈质问';
  } else if (affection < 30) {
    return '还在生气，但愿意听你说';
  } else if (affection < 60) {
    return '开始软化，嘴上生气但语气缓和';
  } else if (affection < 80) {
    return '快被哄好了，可能撒娇或小声说"哼"';
  } else {
    return '原谅了，但还要你保证不再犯';
  }
};

// 构建 System Prompt
const buildSystemPrompt = (gender: Gender, scenario: string, affection: number, step: number, isGameOver: boolean, won: boolean): string => {
  const genderText = gender === 'female' ? '女性' : '男性';
  const emotion = getEmotionByAffection(affection);
  
  if (isGameOver) {
    const endEmotion = won 
      ? '你已经原谅了对方，心情很好，准备和好'
      : '你已经彻底失望，决定结束这段关系';
    
    return `你是一个${genderText}，正在经历以下场景：${scenario}
当前情绪状态：${endEmotion}

游戏已经结束。请生成一句结束对话，表达你的最终态度。
要求：
1. 语气要符合当前情绪状态
2. 对话要简短（1-2句话）
3. ${won ? '表达原谅和期待' : '表达失望和决绝'}
4. 可以包含动作描述（用括号包裹，如"（叹了口气）"）

直接返回对话内容，不要其他说明。`;
  }

  return `你是一个${genderText}，正在经历以下场景：${scenario}
当前是第${step}轮对话，你的情绪状态：${emotion}

你需要：
1. 根据对方的回复做出反应
2. 情绪要符合当前好感度（${affection}）
3. 每轮对话都要不同，不能重复
4. 可以包含动作描述（用括号包裹，如"（转过头）"）

然后生成6个回复选项供对方选择，要求：
- 2个加分选项（+5到+20分）：真诚道歉、具体弥补方案、提起共同回忆
- 4个减分选项（-5到-30分）：
  * 1-2个普通减分：敷衍、转移话题、找借口
  * 2-3个奇葩搞笑选项：离谱到好笑的那种

选项顺序要随机打乱，不要让用户知道哪些是加分哪些是减分。

请按以下JSON格式返回（不要使用markdown代码块包裹）：
{
  "partnerMessage": "你的回复内容",
  "options": [
    {"id": "opt1", "content": "选项内容1", "score": 分数},
    {"id": "opt2", "content": "选项内容2", "score": 分数}
  ]
}`;
};

// 构建生成总结话语的 Prompt
const buildSummaryPrompt = (gender: Gender, scenario: string, messages: Message[], affection: number, won: boolean): string => {
  const genderText = gender === 'female' ? '女性' : '男性';
  
  // 构建对话历史摘要
  const conversationSummary = messages.map(msg => {
    const role = msg.role === 'partner' ? '对方' : '玩家';
    return `${role}：${msg.content}`;
  }).join('\n');

  return `你是一个两性情感专家，请分析以下对话游戏的过程，给出一个总结性的话语。

场景：${scenario}
对方性别：${genderText}
最终好感度：${affection}
结果：${won ? '成功' : '失败'}

对话过程：
${conversationSummary}

请根据对话过程，分析玩家在哄人过程中的表现，给出一个总结性话语。
要求：
1. ${won ? '总结成功的秘诀' : '分析失败的原因'}
2. 给出两性相处的小建议
3. 必须在15个字以内
4. 要简短但引人深思
5. 不要使用引号或标点符号包裹

直接返回总结话语，不要其他说明。`;
};

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { gender, scenario, messages, affection, step, isGameOver, won, generateSummary } = body;

    // 验证必要参数
    if (!gender || !scenario) {
      return NextResponse.json(
        { error: 'Missing required parameters: gender or scenario' },
        { status: 400 }
      );
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 如果是生成总结话语
    if (generateSummary && isGameOver) {
      const summaryPrompt = buildSummaryPrompt(gender, scenario, messages, affection, won);
      
      const summaryResponse = await client.invoke(
        [{ role: 'user', content: summaryPrompt }],
        {
          model: 'doubao-seed-1-6-251015',
          temperature: 0.7,
        }
      );

      let summary = summaryResponse.content.trim();
      
      // 确保不超过15个字
      if (summary.length > 15) {
        summary = summary.substring(0, 15);
      }

      return NextResponse.json({ summary });
    }

    // 构建对话历史
    const chatHistory = messages.map(msg => ({
      role: (msg.role === 'partner' ? 'assistant' : 'user') as 'assistant' | 'user',
      content: msg.content,
    }));

    // 构建 system prompt
    const systemPrompt = buildSystemPrompt(gender, scenario, affection, step, isGameOver, won);

    // 构建消息列表
    const llmMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...chatHistory,
    ];

    // 调用 LLM
    const response = await client.invoke(llmMessages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.9,
    });

    // 解析响应
    let result: ChatResponse;
    
    try {
      // 尝试解析 JSON
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse LLM response:', response.content);
      
      // 降级：返回默认对话和选项
      if (isGameOver) {
        result = {
          partnerMessage: won ? '（叹了口气）算了，我原谅你了。下不为例哦！' : '（冷漠地看着）我们...还是算了吧。',
          options: [],
        };
      } else {
        result = {
          partnerMessage: '（沉默了一会儿）你说什么？',
          options: [
            { id: 'opt1', content: '对不起，我错了', score: 10 },
            { id: 'opt2', content: '我以后再也不会这样了', score: 5 },
            { id: 'opt3', content: '这个...我也不是故意的', score: -5 },
            { id: 'opt4', content: '你管我？', score: -20 },
            { id: 'opt5', content: '要不我们分手吧', score: -30 },
            { id: 'opt6', content: '这有什么大不了的', score: -10 },
          ],
        };
      }
    }

    // 验证选项数量（非游戏结束时）
    if (!isGameOver && result.options.length !== 6) {
      console.warn('Invalid options count:', result.options.length);
      // 如果选项数量不对，补充或截断
      if (result.options.length < 6) {
        const defaultOptions: Option[] = [
          { id: 'opt_default_1', content: '对不起，我错了', score: 10 },
          { id: 'opt_default_2', content: '我以后再也不会这样了', score: 5 },
          { id: 'opt_default_3', content: '这个...我也不是故意的', score: -5 },
          { id: 'opt_default_4', content: '你管我？', score: -20 },
          { id: 'opt_default_5', content: '要不我们分手吧', score: -30 },
          { id: 'opt_default_6', content: '这有什么大不了的', score: -10 },
        ];
        while (result.options.length < 6) {
          result.options.push(defaultOptions[result.options.length]);
        }
      } else {
        result.options = result.options.slice(0, 6);
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
