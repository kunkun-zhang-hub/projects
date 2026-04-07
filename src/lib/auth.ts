import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 密码哈希
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

// 验证密码
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// 生成 JWT Token
export async function generateToken(payload: { userId: number; username: string }): Promise<string> {
  const secret = new TextEncoder().encode(JWT_SECRET);
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d') // 7 天过期
    .sign(secret);
}

// 验证 JWT Token
export async function verifyToken(token: string): Promise<{ userId: number; username: string } | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload as { userId: number; username: string };
  } catch {
    return null;
  }
}

// Cookie 配置
export const COOKIE_NAME = 'auth_token';

// 判断是否应该使用 secure cookie
const isSecureEnvironment = () => {
  // 检查环境变量或协议
  if (process.env.NODE_ENV === 'production') return true;
  // 沙箱环境检测 - 域名是 HTTPS
  if (process.env.COZE_PROJECT_DOMAIN_DEFAULT) return true;
  return false;
};

// 获取 Cookie 选项
export const getCookieOptions = () => {
  const secure = isSecureEnvironment();
  
  console.log('[auth] Cookie options - secure:', secure, 'NODE_ENV:', process.env.NODE_ENV);
  
  // 在 HTTPS 环境下：
  // - SameSite=None：允许第三方上下文发送 Cookie（如在 iframe 中）
  // - Partitioned：支持 CHIPS，Chrome 127+ 第三方 Cookie 新标准
  // 这样可以同时支持直接访问和 iframe 嵌入
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' as const : 'lax' as const,
    maxAge: 60 * 60 * 24 * 7, // 7 天
    path: '/',
    partitioned: secure, // HTTPS 下启用 Partitioned
  };
};

// 保留静态导出用于向后兼容（不推荐使用）
export const COOKIE_OPTIONS = getCookieOptions();
