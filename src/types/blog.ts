// 博客文章相关类型定义

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  createdAt: string;
}

// 预设文章主题
export const BLOG_TOPICS: { id: string; title: string; summary: string }[] = [
  {
    id: 'golden-30-minutes',
    title: '吵架之后的黄金 30 分钟',
    summary: '掌握这个时间窗口，让矛盾变成感情升温的契机',
  },
  {
    id: 'why-you-are-right-is-wrong',
    title: '为什么「你说得对」是最烂的回复',
    summary: '敷衍的背后，是对方更深的失望',
  },
  {
    id: 'how-to-apologize',
    title: '道歉的正确打开方式',
    summary: '会道歉的人，运气都不会太差',
  },
];
