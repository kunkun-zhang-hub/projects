'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { ArrowLeft } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  createdAt: string;
}

export default function BlogPostPage() {
  const params = useParams();
  const postId = params.id as string;
  
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('/api/blog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ postId }),
        });

        if (!response.ok) {
          if (response.status === 404) {
            setError('文章不存在');
          } else {
            throw new Error('Failed to fetch post');
          }
          return;
        }

        const data = await response.json();
        setPost({
          id: data.id,
          title: data.title,
          summary: data.summary,
          content: data.content,
          createdAt: data.createdAt,
        });
      } catch (error) {
        console.error('Failed to fetch post:', error);
        setError('加载失败，请重试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  // 格式化日期
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  if (error) {
    return (
      <div className="min-h-screen" style={{
        background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
      }}>
        <Navbar />
        <div className="flex items-center justify-center p-4 pt-8">
          <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 backdrop-blur">
            <CardContent className="p-8 text-center">
              <p className="text-gray-600 mb-4">{error}</p>
              <Link href="/blog">
                <Button>返回博客列表</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
    }}>
      {/* 顶部导航栏 */}
      <Navbar />

      {/* 文章内容 */}
      <div className="max-w-4xl mx-auto p-4 py-8">
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur">
          <CardHeader>
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
              </div>
            ) : (
              <>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  {post?.title}
                </CardTitle>
                <p className="text-gray-600 mt-2">{post?.summary}</p>
                {post?.createdAt && (
                  <p className="text-xs text-gray-400 mt-2">
                    {formatDate(post.createdAt)}
                  </p>
                )}
              </>
            )}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <div className="animate-pulse flex space-x-4">
                  <div className="flex-1 space-y-4 py-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
                <p className="text-center text-gray-500 animate-pulse">正在生成文章内容...</p>
              </div>
            ) : post ? (
              <div className="prose prose-pink max-w-none">
                {post.content.split('\n').map((paragraph, index) => (
                  <p key={index} className="text-gray-800 leading-relaxed mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center">加载失败，请重试</p>
            )}
          </CardContent>
        </Card>

        {/* 底部导航 */}
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/blog">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              查看更多文章
            </Button>
          </Link>
          <Link href="/">
            <Button className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600">
              去玩游戏 →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
