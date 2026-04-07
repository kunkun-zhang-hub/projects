import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { users } from '@/storage/database/shared/schema';
import { verifyPassword, generateToken, COOKIE_NAME, getCookieOptions } from '@/lib/auth';

interface LoginRequest {
  username: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { username, password } = body;
    const db = getDb();

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    // 查找用户
    const [user] = await db
      .select({ id: users.id, username: users.username, password: users.password, createdAt: users.createdAt })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 验证密码
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 生成 JWT Token
    const token = await generateToken({
      userId: user.id,
      username: user.username,
    });

    console.log('[auth/login] Generated token for user:', user.username);

    // 创建响应并设置 Cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        createdAt: user.createdAt,
      },
    });

    // 设置 Cookie
    const cookieOptions = getCookieOptions();
    response.cookies.set(COOKIE_NAME, token, cookieOptions);
    console.log('[auth/login] Cookie set:', {
      name: COOKIE_NAME,
      options: cookieOptions,
      tokenLength: token.length,
    });

    return response;
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { error: '登录失败，请稍后重试' },
      { status: 500 }
    );
  }
}
