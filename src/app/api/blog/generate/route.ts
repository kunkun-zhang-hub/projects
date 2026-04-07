import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 构建生成新文章主题的 Prompt
const buildNewArticlePrompt = (): string => {
  return `你是一个情感专栏作家，请生成一个新的文章主题，关于情侣相处、哄人技巧、恋爱沟通等话题。

要求：
1. 标题要有吸引力，能引起共鸣
2. 摘要要简洁有趣，让读者想点进去看
3. 主题要实用，不要太虚

请按以下 JSON 格式返回（不要其他内容）：
{
  "title": "文章标题",
  "summary": "文章摘要（一句话）"
}`;
};

// POST - 生成新的文章主题和内容
export async function POST(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const llmClient = new LLMClient(config, customHeaders);

    // 生成文章主题
    const topicResponse = await llmClient.invoke(
      [{ role: 'user', content: buildNewArticlePrompt() }],
      {
        model: 'doubao-seed-1-6-251015',
        temperature: 0.9,
      }
    );

    // 解析返回的 JSON
    let topicData: { title: string; summary: string };
    try {
      // 尝试提取 JSON 部分
      const jsonMatch = topicResponse.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response');
      }
      topicData = JSON.parse(jsonMatch[0]);
    } catch {
      // 解析失败，使用默认主题
      topicData = {
        title: '恋爱中的小智慧',
        summary: '让感情更甜蜜的实用技巧',
      };
    }

    // 生成文章内容
    const contentPrompt = `你是一个幽默风趣的情感专栏作家，请写一篇关于"${topicData.title}"的文章。

要求：
1. 风格轻松幽默，像朋友聊天一样
2. 字数在300-500字之间
3. 内容要实用，给出具体的建议
4. 可以用一些生动的例子或比喻
5. 结尾要点题，给人启发

直接返回文章内容，不要标题，不要其他说明。`;

    const contentResponse = await llmClient.invoke(
      [{ role: 'user', content: contentPrompt }],
      {
        model: 'doubao-seed-1-6-251015',
        temperature: 0.8,
      }
    );

    const generatedContent = contentResponse.content.trim();

    // 生成唯一 ID
    const id = `post-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    // 保存到数据库
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_posts')
      .insert({
        id,
        title: topicData.title,
        summary: topicData.summary,
        content: generatedContent,
      })
      .select()
      .single();

    if (error) throw new Error(`保存失败: ${error.message}`);

    return NextResponse.json({
      id: data.id,
      title: data.title,
      summary: data.summary,
      content: data.content,
      createdAt: data.created_at,
    });
  } catch (error) {
    console.error('Generate blog API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate new blog post' },
      { status: 500 }
    );
  }
}
