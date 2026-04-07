import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import { gameRecords } from '@/storage/database/shared/schema';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';

// GET - 获取当前用户的游戏记录
export async function GET(request: NextRequest) {
  try {
    // 验证用户是否已登录
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ records: [] });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ records: [] });
    }

    const db = getDb();

    // 获取用户的游戏记录，按时间倒序
    const data = await db
      .select()
      .from(gameRecords)
      .where(eq(gameRecords.userId, payload.userId))
      .orderBy(desc(gameRecords.playedAt))
      .limit(50);

    const records = data.map(record => ({
      id: record.id,
      scenario: record.scenario,
      finalScore: record.finalScore,
      result: record.result,
      playedAt: record.playedAt,
    }));

    return NextResponse.json({ records });
  } catch (error) {
    console.error('Get game records API error:', error);
    return NextResponse.json({ records: [] });
  }
}
