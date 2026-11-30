'use client';
import { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
export function EmailActions({ email }: { email: string }) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    setStatus('copying');
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timer.current = setTimeout(() => setStatus('idle'), 5000);
  }
  return (
    <div className="contact-copy">
      <button className="copy-button" type="button" onClick={copy} disabled={status === 'copying'}>
        {status === 'copied' ? (
          <Check className="icon" aria-hidden="true" />
        ) : (
          <Copy className="icon" aria-hidden="true" />
        )}
        {status === 'copied' ? 'Email copied' : 'Copy email address'}
      </button>
      <p className="copy-feedback" role="status" aria-live="polite">
        {status === 'copied'
          ? 'Email address copied to your clipboard.'
          : status === 'error'
            ? 'Couldn’t copy. Select the email address above to copy it.'
            : ''}
      </p>
    </div>
  );
}
