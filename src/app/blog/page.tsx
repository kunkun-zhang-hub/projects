'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { Plus, Sparkles } from 'lucide-react';

interface BlogPostSummary {
  id: string;
  title: string;
  summary: string;
  created_at: string;
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // 加载文章列表
  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/blog');
      if (!response.ok) throw new Error('Failed to fetch posts');
      const data = await response.json();
      setPosts(data || []);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 生成新文章
  const handleGenerateNew = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to generate post');
      const newPost = await response.json();
      // 添加到列表顶部
      setPosts(prev => [{
        id: newPost.id,
        title: newPost.title,
        summary: newPost.summary,
        created_at: newPost.createdAt,
      }, ...prev]);
    } catch (error) {
      console.error('Failed to generate post:', error);
      alert('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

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

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 50%, #e0e7ff 100%)'
    }}>
      {/* 顶部导航栏 */}
      <Navbar />

      {/* 内容区域 */}
      <div className="max-w-4xl mx-auto p-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
            恋爱攻略
          </h2>
          <p className="text-gray-600">
            让你的哄人技能更上一层楼 💪
          </p>
        </div>

        {/* 生成新文章按钮 */}
        <div className="mb-6 flex justify-center">
          <Button
            onClick={handleGenerateNew}
            disabled={isGenerating}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 gap-2"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                AI 正在创作中...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                AI 生成新文章
              </>
            )}
          </Button>
        </div>

        {/* 文章列表 */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="border-0 bg-white/90 backdrop-blur">
                <CardHeader>
                  <div className="animate-pulse flex items-start gap-4">
                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">暂无文章</p>
            <Button onClick={handleGenerateNew} className="gap-2">
              <Plus className="w-4 h-4" />
              生成第一篇文章
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-1">
            {posts.map((post, index) => (
              <Link key={post.id} href={`/blog/${post.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 bg-white/90 backdrop-blur">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-800 hover:text-pink-600 transition-colors">
                          {post.title}
                        </CardTitle>
                        <CardDescription className="mt-2 text-gray-600">
                          {post.summary}
                        </CardDescription>
                        {post.created_at && (
                          <p className="text-xs text-gray-400 mt-2">
                            {formatDate(post.created_at)}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* 底部提示 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>💡 点击文章卡片查看完整内容</p>
        </div>
      </div>
    </div>
  );
}
