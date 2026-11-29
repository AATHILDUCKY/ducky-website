'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
export function ChatLauncher() {
  const path = usePathname();
  if (path === '/chat') return null;
  return (
    <Link href="/chat" className="floating-chat" aria-label="Chat with Aathil">
      <MessageCircle size={25} strokeWidth={1.8} />
      <span>Let’s chat</span>
    </Link>
  );
}
