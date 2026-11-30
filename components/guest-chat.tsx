'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, ShieldCheck, Loader2, RefreshCw } from 'lucide-react';
type Message = { id: string; sender: 'visitor' | 'admin'; content: string; created_at: string };
type Thread = { id: string; subject: string; state: string; source: string };
class ChatApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
async function api(path: string, body?: unknown, method?: string) {
  const response = await fetch(path, {
    method: method || (body ? 'POST' : 'GET'),
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const value = await response.json();
  if (!response.ok)
    throw new ChatApiError(response.status, value.error || 'Could not connect. Try again.');
  return value;
}
function cache(id: string, messages: Message[]) {
  try {
    sessionStorage.setItem('ducky-chat-cache:' + id, JSON.stringify(messages.slice(-100)));
  } catch {}
}
export function GuestChat() {
  const [visitor, setVisitor] = useState<{ name: string; email: string } | null>(null),
    [threads, setThreads] = useState<Thread[]>([]),
    [selected, setSelected] = useState(''),
    [messages, setMessages] = useState<Message[]>([]),
    [draft, setDraft] = useState(''),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(true),
    [sending, setSending] = useState(false),
    [hasOlder, setHasOlder] = useState(false);
  const form = useRef<HTMLFormElement>(null),
    feed = useRef<HTMLDivElement>(null),
    pending = useRef<{ content: string; submissionId: string } | null>(null);
  async function loadSession() {
    setError('');
    try {
      const data = await api('/api/chat/session');
      setVisitor(data.visitor);
      setThreads(data.threads);
      if (data.visitor) {
        const wanted = new URLSearchParams(location.search).get('thread');
        setSelected((current) =>
          data.threads.some((t: Thread) => t.id === current)
            ? current
            : data.threads.find((t: Thread) => t.id === wanted)?.id || data.threads[0]?.id || '',
        );
      } else {
        setSelected('');
        setMessages([]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void loadSession();
  }, []);
  useEffect(() => {
    if (!selected) return;
    let disposed = false,
      timer: ReturnType<typeof setTimeout>;
    let after = '0';
    try {
      setMessages(JSON.parse(sessionStorage.getItem('ducky-chat-cache:' + selected) || '[]'));
      setDraft(sessionStorage.getItem('ducky-chat-draft:' + selected) || '');
    } catch {
      setMessages([]);
    }
    async function poll() {
      if (document.hidden) {
        timer = setTimeout(poll, 5000);
        return;
      }
      try {
        const data = await api(`/api/chat/threads/${selected}/messages?after=${after}`);
        if (disposed) return;
        const nearBottom =
          !feed.current ||
          feed.current.scrollHeight - feed.current.scrollTop - feed.current.clientHeight < 110;
        setMessages((current) => {
          const all = Array.from(
            new Map([...current, ...data.messages].map((m: Message) => [m.id, m])).values(),
          ).sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
          cache(selected, all);
          return all;
        });
        if (after === '0') setHasOlder(data.hasOlder);
        after = data.throughMessageId;
        setError('');
        if (nearBottom)
          requestAnimationFrame(() =>
            feed.current?.scrollTo({ top: feed.current.scrollHeight, behavior: 'smooth' }),
          );
        timer = setTimeout(poll, data.hasMore ? 100 : 5000);
      } catch (e) {
        if (!disposed) {
          if (e instanceof ChatApiError && e.status === 404) {
            try {
              sessionStorage.removeItem('ducky-chat-cache:' + selected);
              sessionStorage.removeItem('ducky-chat-draft:' + selected);
            } catch {}
            setMessages([]);
            setDraft('');
            pending.current = null;
            await loadSession();
            return;
          }
          setError((e as Error).message);
          timer = setTimeout(poll, 15000);
        }
      }
    }
    void poll();
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, [selected]);
  async function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const result = await api('/api/chat/session', {
        name: data.get('name'),
        email: data.get('email'),
      });
      setVisitor(result.visitor);
      setThreads(result.threads);
      setSelected(result.activeThreadId || result.threads[0]?.id || '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setError('');
    const content = draft.trim();
    if (pending.current?.content !== content)
      pending.current = { content, submissionId: crypto.randomUUID() };
    try {
      const data = await api(`/api/chat/threads/${selected}/messages`, pending.current);
      setMessages((current) => {
        const next = Array.from(new Map([...current, data.message].map((m) => [m.id, m])).values());
        cache(selected, next);
        return next;
      });
      setDraft('');
      try {
        sessionStorage.removeItem('ducky-chat-draft:' + selected);
      } catch {}
      pending.current = null;
      requestAnimationFrame(() =>
        feed.current?.scrollTo({ top: feed.current.scrollHeight, behavior: 'smooth' }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }
  async function older() {
    try {
      const data = await api(
        `/api/chat/threads/${selected}/messages?before=${messages[0]?.id || '0'}`,
      );
      setMessages((current) => [
        ...data.messages,
        ...current.filter((m) => !data.messages.some((item: Message) => item.id === m.id)),
      ]);
      setHasOlder(data.hasOlder);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function reset() {
    if (!confirm('End this browser session? You will need to start a new chat.')) return;
    try {
      await api('/api/chat/session', undefined, 'DELETE');
      for (const key of Object.keys(sessionStorage))
        if (key.startsWith('ducky-chat-')) sessionStorage.removeItem(key);
      await loadSession();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <section
      className={'guest-chat' + (visitor && threads.length ? ' has-session' : '')}
      aria-labelledby="chat-title"
    >
      <header className="chat-heading">
        <div>
          <span className="eyebrow">LET’S TALK</span>
          <h1 id="chat-title">
            A conversation.
            <br />
            <span className="accent">A good start.</span>
          </h1>
          <p>Tell me what you’re working on. I’ll reply here when I’m available.</p>
        </div>
        <div className="chat-trust">
          <ShieldCheck size={22} />
          <span>
            Private conversation
            <br />
            <small>No account needed</small>
          </span>
        </div>
      </header>
      <div className="chat-shell">
        <div className="chat-channel-heading">
          <div>
            <span className="chat-avatar">AD</span>
            <div>
              <strong>Aathil Ducky</strong>
              <small>Web development · AI agents · Security · Video editing</small>
            </div>
          </div>
          <span className="chat-asynchronous">Replies when available</span>
        </div>
        {loading ? (
          <div className="chat-welcome">
            <Loader2 size={25} />
            <p>Restoring your conversation…</p>
          </div>
        ) : !visitor || !threads.length ? (
          <form className="chat-start" ref={form} onSubmit={start}>
            <MessageCircle size={32} />
            <h2>Let’s get introduced.</h2>
            <p>
              Enter your name and email to start. This browser remembers your conversation for up to
              30 days.
            </p>
            <label>
              Your name
              <input
                name="name"
                defaultValue={visitor?.name || ''}
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                defaultValue={visitor?.email || ''}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <small>Your email is for contact, not a verified account or login.</small>
            <button className="button button-primary" disabled={sending}>
              {sending ? 'Starting…' : 'Start conversation'}
            </button>
          </form>
        ) : (
          <>
            <div className="chat-session-row">
              <span>
                Chatting as <strong>{visitor.name}</strong>
              </span>
              <button type="button" onClick={reset}>
                End session
              </button>
            </div>
            {threads.length > 1 && (
              <label className="chat-thread-select">
                Conversation
                <select
                  aria-label="Choose conversation"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  {threads.map((thread) => (
                    <option key={thread.id} value={thread.id}>
                      {thread.subject}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div
              className="chat-feed"
              ref={feed}
              role="log"
              aria-label="Conversation messages"
              aria-live="polite"
            >
              {hasOlder && (
                <button className="chat-older" type="button" onClick={older}>
                  Load earlier messages
                </button>
              )}
              {!messages.length && (
                <div className="chat-welcome">
                  <MessageCircle size={30} />
                  <h2>What do you have in mind?</h2>
                  <p>
                    Share your idea, a question, or what you’d like help with. Messages are saved,
                    so you can come back later.
                  </p>
                </div>
              )}
              {messages.map((message) => (
                <div className={'chat-bubble chat-bubble-' + message.sender} key={message.id}>
                  <span>{message.sender === 'admin' ? 'Aathil' : 'You'}</span>
                  <p>{message.content}</p>
                  <time dateTime={message.created_at}>
                    {new Date(message.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              ))}
            </div>
            <form className="chat-compose" onSubmit={send}>
              <label className="sr-only" htmlFor="chat-message">
                Your message
              </label>
              <textarea
                id="chat-message"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  try {
                    sessionStorage.setItem('ducky-chat-draft:' + selected, e.target.value);
                  } catch {}
                }}
                placeholder="Tell me about your project…"
                rows={2}
                maxLength={5000}
                required
                disabled={!selected}
              />
              <button
                className="button button-primary"
                disabled={sending || !draft.trim() || !selected}
                aria-label="Send chat message"
              >
                {sending ? <Loader2 size={20} /> : <Send size={20} />}
              </button>
            </form>
            <p className="chat-session-help">
              Your history stays available in this browser. Clearing cookies or ending the session
              removes your access.
            </p>
          </>
        )}
        {error && (
          <div className="chat-error" role="alert">
            {error}
            <button type="button" onClick={() => void loadSession()} aria-label="Reconnect chat">
              <RefreshCw size={15} />
            </button>
          </div>
        )}
      </div>
      <p className="chat-contact-link">
        Prefer a detailed brief? <Link href="/contact">Send a project enquiry</Link>.
      </p>
    </section>
  );
}
