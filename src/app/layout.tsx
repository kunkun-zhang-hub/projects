import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '哄哄模拟器 | 扣子编程',
    template: '%s | 扣子编程',
  },
  description:
    'AI扮演生气的对象，看看你能不能在10轮内把TA哄好。一个有趣的情侣互动游戏，锻炼你的哄人技巧！',
  keywords: [
    '哄哄模拟器',
    '情侣游戏',
    '互动游戏',
    'AI对话',
    '语音合成',
    '扣子编程',
    'Coze Code',
  ],
  authors: [{ name: 'Coze Code Team', url: 'https://code.coze.cn' }],
  generator: 'Coze Code',
  openGraph: {
    title: '哄哄模拟器 | AI情侣互动游戏',
    description:
      'AI扮演生气的对象，看看你能不能在10轮内把TA哄好。一个有趣的情侣互动游戏，锻炼你的哄人技巧！',
    url: 'https://code.coze.cn',
    siteName: '哄哄模拟器',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
