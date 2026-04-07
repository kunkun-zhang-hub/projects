import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface BlogRequest {
  postId: string;
}

interface BlogResponse {
  id: string;
  title: string;
  summary: string;
  content: string;
  createdAt: string;
}

// 构建生成文章的 Prompt
const buildBlogPrompt = (title: string): string => {
  return `你是一个幽默风趣的情感专栏作家，请写一篇关于"${title}"的文章。

要求：
1. 风格轻松幽默，像朋友聊天一样
2. 字数在300-500字之间
3. 内容要实用，给出具体的建议
4. 可以用一些生动的例子或比喻
5. 结尾要点题，给人启发

直接返回文章内容，不要标题，不要其他说明。`;
};

// GET - 获取文章列表
export async function GET() {
  try {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('blog_posts')
      .select('id, title, summary, created_at')
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`查询失败: ${error.message}`);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Blog API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    );
  }
}

// POST - 获取/生成文章内容
export async function POST(request: NextRequest) {
  try {
    const body: BlogRequest = await request.json();
    const { postId } = body;

    const client = getSupabaseClient();
    
    // 先从数据库查询文章
    const { data: existingPost, error: queryError } = await client
      .from('blog_posts')
      .select('*')
      .eq('id', postId)
      .maybeSingle();
    
    if (queryError) throw new Error(`查询失败: ${queryError.message}`);
    
    if (!existingPost) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }
    
    // 如果已有内容，直接返回
    if (existingPost.content && existingPost.content.trim() !== '') {
      const result: BlogResponse = {
        id: existingPost.id,
        title: existingPost.title,
        summary: existingPost.summary,
        content: existingPost.content,
        createdAt: existingPost.created_at,
      };
      return NextResponse.json(result);
    }
    
    // 没有内容，调用 LLM 生成
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const llmClient = new LLMClient(config, customHeaders);

    const response = await llmClient.invoke(
      [{ role: 'user', content: buildBlogPrompt(existingPost.title) }],
      {
        model: 'doubao-seed-1-6-251015',
        temperature: 0.8,
      }
    );

    const generatedContent = response.content.trim();
    
    // 更新数据库
    const { error: updateError } = await client
      .from('blog_posts')
      .update({ content: generatedContent })
      .eq('id', postId);
    
    if (updateError) throw new Error(`更新失败: ${updateError.message}`);
    
    const result: BlogResponse = {
      id: existingPost.id,
      title: existingPost.title,
      summary: existingPost.summary,
      content: generatedContent,
      createdAt: existingPost.created_at,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Blog API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate blog post' },
      { status: 500 }
    );
  }
}
