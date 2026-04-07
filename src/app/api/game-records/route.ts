import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { gameRecords } from '@/storage/database/shared/schema';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';

interface SaveRecordRequest {
  scenario: string;
  finalScore: number;
  result: 'win' | 'lose';
}

export async function POST(request: NextRequest) {
  try {
    // 验证用户是否已登录
    const token = request.cookies.get(COOKIE_NAME)?.value;
    console.log('[game-records] Token from cookie:', token ? 'exists' : 'not found');
    
    if (!token) {
      console.log('[game-records] No token, returning needLogin');
      return NextResponse.json(
        { error: '请先登录', needLogin: true },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    console.log('[game-records] Token payload:', payload ? `userId: ${payload.userId}` : 'invalid');
    
    if (!payload) {
      console.log('[game-records] Invalid token, returning needLogin');
      return NextResponse.json(
        { error: '登录已过期，请重新登录', needLogin: true },
        { status: 401 }
      );
    }

    const body: SaveRecordRequest = await request.json();
    const { scenario, finalScore, result } = body;

    // 验证参数
    if (!scenario || finalScore === undefined || !result) {
      return NextResponse.json(
        { error: '参数不完整' },
        { status: 400 }
      );
    }

    const db = getDb();

    // 保存游戏记录
    const [data] = await db
      .insert(gameRecords)
      .values({
        userId: payload.userId,
        scenario,
        finalScore,
        result,
      })
      .returning();

    return NextResponse.json({
      success: true,
      record: {
        id: data.id,
        scenario: data.scenario,
        finalScore: data.finalScore,
        result: data.result,
        playedAt: data.playedAt,
      },
    });
  } catch (error) {
    console.error('Save game record API error:', error);
    return NextResponse.json(
      { error: '保存游戏记录失败' },
      { status: 500 }
    );
  }
}
