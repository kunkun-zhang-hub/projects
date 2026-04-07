import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { users } from '@/storage/database/shared/schema';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // 从 Cookie 获取 token
    const token = request.cookies.get(COOKIE_NAME)?.value;
    console.log('[auth/me] Token from cookie:', token ? 'exists' : 'not found');

    if (!token) {
      console.log('[auth/me] No token, returning null user');
      return NextResponse.json({ user: null });
    }

    // 验证 token
    const payload = await verifyToken(token);
    console.log('[auth/me] Token payload:', payload ? `userId: ${payload.userId}` : 'invalid');
    
    if (!payload) {
      console.log('[auth/me] Invalid token, returning null user');
      return NextResponse.json({ user: null });
    }

    const db = getDb();

    // 获取用户信息（不包含密码）
    const [user] = await db
      .select({ id: users.id, username: users.username, createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, payload.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Get user API error:', error);
    return NextResponse.json({ user: null });
  }
}
