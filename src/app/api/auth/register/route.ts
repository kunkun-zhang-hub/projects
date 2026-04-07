import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { users } from '@/storage/database/shared/schema';
import { hashPassword, generateToken, COOKIE_NAME, getCookieOptions } from '@/lib/auth';

interface RegisterRequest {
  username: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RegisterRequest = await request.json();
    const { username, password } = body;
    const db = getDb();

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    if (username.length < 2 || username.length > 50) {
      return NextResponse.json(
        { error: '用户名长度需要在 2-50 个字符之间' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少需要 6 个字符' },
        { status: 400 }
      );
    }

    // 检查用户名是否已存在
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: '用户名已被注册' },
        { status: 400 }
      );
    }

    // 哈希密码
    const hashedPassword = await hashPassword(password);

    // 创建用户
    const [newUser] = await db
      .insert(users)
      .values({
        username,
        password: hashedPassword,
      })
      .returning({ id: users.id, username: users.username, createdAt: users.createdAt });

    // 生成 JWT Token
    const token = await generateToken({
      userId: newUser.id,
      username: newUser.username,
    });

    // 创建响应并设置 Cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        createdAt: newUser.createdAt,
      },
    });

    // 设置 Cookie
    const cookieOptions = getCookieOptions();
    response.cookies.set(COOKIE_NAME, token, cookieOptions);

    return response;
  } catch (error) {
    console.error('Register API error:', error);
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    );
  }
}
