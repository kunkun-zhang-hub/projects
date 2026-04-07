// 游戏相关类型定义

// 性别
export type Gender = 'female' | 'male';

// 语音类型
export type VoiceType = 'gentle-female' | 'cool-female' | 'cute-female' | 'deep-male' | 'gentle-male';

// 场景
export interface Scenario {
  id: string;
  title: string;
  description: string;
}

// 消息
export interface Message {
  role: 'user' | 'partner';
  content: string;
}

// 选项
export interface Option {
  id: string;
  content: string;
  score: number; // 好感度变化值
}

// 游戏状态
export interface GameState {
  step: number;              // 当前轮次 (1-10)
  affection: number;         // 好感度 (-50 到 100)
  gender: Gender | null;     // 对方性别
  scenario: Scenario | null; // 当前场景
  voiceType: VoiceType | null; // 语音类型
  messages: Message[];       // 对话历史
  currentOptions: Option[];  // 当前选项
  gameOver: boolean;         // 游戏是否结束
  won: boolean;              // 是否获胜
}

// 常量
export const INITIAL_AFFECTION = 20;
export const MAX_AFFECTION = 100;
export const MIN_AFFECTION = -50;
export const WIN_AFFECTION = 80;
export const MAX_ROUNDS = 10;

// 预设场景列表
export const SCENARIOS: Scenario[] = [
  {
    id: 'anniversary',
    title: '忘记纪念日',
    description: '今天是你们在一起三周年，你完全忘了...',
  },
  {
    id: 'late-night',
    title: '深夜不回消息',
    description: '你昨晚打游戏到凌晨三点，对方发了十几条消息你都没回...',
  },
  {
    id: 'flirty-chat',
    title: '被发现和异性聊天',
    description: '对方看到你和异性朋友的暧昧聊天记录...',
  },
  {
    id: 'lost-cat',
    title: '对方车剐蹭了',
    description: '车停在地下室被其他陌生人莫名剐蹭，对方找你来吐槽抱怨，报保险麻烦、上下班不方便等等',
  },
  {
    id: 'public-joke',
    title: '被发现和异性单独吃饭看电影',
    description: '对方发现你和异性单独吃饭开电影，没有提前说...',
  },
];

// 语音配置
export interface VoiceConfig {
  type: VoiceType;
  speaker: string;
  label: string;
  gender: Gender;
}

export const VOICE_CONFIGS: VoiceConfig[] = [
  {
    type: 'gentle-female',
    speaker: 'zh_female_xiaohe_uranus_bigtts',
    label: '温柔女声',
    gender: 'female',
  },
  {
    type: 'cool-female',
    speaker: 'zh_female_vv_uranus_bigtts',
    label: '霸道御姐',
    gender: 'female',
  },
  {
    type: 'cute-female',
    speaker: 'saturn_zh_female_keainvsheng_tob',
    label: '可爱软妹',
    gender: 'female',
  },
  {
    type: 'deep-male',
    speaker: 'zh_male_m191_uranus_bigtts',
    label: '低沉男声',
    gender: 'male',
  },
  {
    type: 'gentle-male',
    speaker: 'zh_male_taocheng_uranus_bigtts',
    label: '温柔男声',
    gender: 'male',
  },
];

// 根据性别获取语音配置
export const getVoiceConfigsByGender = (gender: Gender): VoiceConfig[] => {
  return VOICE_CONFIGS.filter(config => config.gender === gender);
};
