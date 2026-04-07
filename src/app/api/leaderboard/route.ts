import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { eq, desc, asc, inArray } from 'drizzle-orm';
import { gameRecords, users } from '@/storage/database/shared/schema';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  score: number;
  scenario: string;
  playedAt: string;
}

export async function GET(request: NextRequest) {
  try {
    const db = getDb();

    // 获取当前登录用户（用于高亮显示）
    const token = request.cookies.get(COOKIE_NAME)?.value;
    let currentUserId: number | null = null;
    
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        currentUserId = payload.userId;
      }
    }

    // 查询所有胜利记录
    const records = await db
      .select()
      .from(gameRecords)
      .where(eq(gameRecords.result, 'win'))
      .orderBy(desc(gameRecords.finalScore), asc(gameRecords.playedAt))
      .limit(100);

    if (!records || records.length === 0) {
      return NextResponse.json({
        leaderboard: [],
        currentUserId,
      });
    }

    // 获取所有相关用户ID
    const userIds = [...new Set(records.map(r => r.userId))];
    
    // 查询用户信息
    const userList = await db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(inArray(users.id, userIds));

    // 创建用户ID到用户名的映射
    const userMap = new Map<number, string>();
    for (const user of userList) {
      userMap.set(user.id, user.username);
    }

    // 按用户去重，只保留每个用户的最高分
    const userBestScores = new Map<number, typeof records[0]>();
    for (const record of records) {
      if (!userBestScores.has(record.userId)) {
        userBestScores.set(record.userId, record);
      }
    }

    // 转换为排行榜格式并排序
    const leaderboard: LeaderboardEntry[] = Array.from(userBestScores.values())
      .map((record) => ({
        rank: 0, // 稍后设置排名
        userId: record.userId,
        username: userMap.get(record.userId) || '未知用户',
        score: record.finalScore,
        scenario: record.scenario,
        playedAt: record.playedAt,
      }))
      .sort((a, b) => {
        // 先按分数降序，再按时间升序
        if (b.score !== a.score) return b.score - a.score;
        return new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime();
      })
      .slice(0, 20)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));

    return NextResponse.json({
      leaderboard,
      currentUserId,
    });
  } catch (error) {
    console.error('Leaderboard API error:', error);
    return NextResponse.json(
      { error: '获取排行榜失败' },
      { status: 500 }
    );
  }
}
