import { GuestChat } from '@/components/guest-chat';
export const metadata = {
  title: 'Chat with Aathil',
  description: 'Have a project or a question? Start a private conversation with Aathil Ducky.',
  robots: { index: false, follow: false },
};
export default function ChatPage() {
  return <GuestChat />;
}
