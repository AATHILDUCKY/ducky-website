'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send, CheckCircle2 } from 'lucide-react';
import { submitContactRequest } from '@/app/contact-actions';
const empty = { name: '', email: '', subject: '', message: '' };
export function ContactForm() {
  const [state, action, pending] = useActionState(submitContactRequest, {});
  const [values, setValues] = useState(empty);
  const [submissionId, setSubmissionId] = useState('');
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    setSubmissionId(crypto.randomUUID());
  }, []);
  useEffect(() => {
    if (state.success) {
      setValues(empty);
      ref.current?.reset();
      setSubmissionId(crypto.randomUUID());
    } else if (state.errors)
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  return (
    <section className="contact-request-section container" aria-labelledby="contact-request-title">
      <div className="contact-request-intro">
        <span className="eyebrow">LET’S CONNECT</span>
        <h2 id="contact-request-title">Tell me about your project.</h2>
        <p>
          Have a website to build, a task to automate, or a custom AI workflow in mind? Tell me the
          result you want, the tools you use, and your timeline. Security reviews and video editing
          projects are welcome too.
        </p>
        <span className="contact-privacy">Your message is shared privately with Aathil.</span>
      </div>
      <form ref={ref} action={action} className="contact-request-form">
        <input type="hidden" name="submissionId" value={submissionId} />
        <div className="contact-field-grid">
          {(['name', 'email', 'subject', 'message'] as const).map((field) => (
            <div className={`contact-field contact-field-${field}`} key={field}>
              <label htmlFor={`contact-${field}`}>
                {field === 'name'
                  ? 'Your name'
                  : field === 'email'
                    ? 'Email address'
                    : field === 'subject'
                      ? 'Subject'
                      : 'Message'}
              </label>
              {field === 'message' ? (
                <textarea
                  id={`contact-${field}`}
                  name={field}
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  value={values[field]}
                  onChange={(e) => setValues({ ...values, [field]: e.target.value })}
                  aria-invalid={!!state.errors?.[field]}
                  aria-describedby={state.errors?.[field] ? `${field}-error` : undefined}
                  placeholder="What would you like to build, automate, or improve? Share the task, tools you use, expected result, timeline, and useful links…"
                />
              ) : (
                <input
                  id={`contact-${field}`}
                  name={field}
                  required
                  type={field === 'email' ? 'email' : 'text'}
                  autoComplete={field === 'name' ? 'name' : field === 'email' ? 'email' : undefined}
                  minLength={field === 'name' ? 2 : field === 'subject' ? 3 : undefined}
                  maxLength={field === 'name' ? 100 : field === 'email' ? 254 : 160}
                  value={values[field]}
                  onChange={(e) => setValues({ ...values, [field]: e.target.value })}
                  aria-invalid={!!state.errors?.[field]}
                  aria-describedby={state.errors?.[field] ? `${field}-error` : undefined}
                />
              )}
              {state.errors?.[field] && (
                <small className="contact-field-error" id={`${field}-error`}>
                  {state.errors[field][0]}
                </small>
              )}
            </div>
          ))}
          <div className="contact-field">
            <label htmlFor="project-type">What do you need?</label>
            <select id="project-type" name="project_type" defaultValue="">
              <option value="">Choose a service (optional)</option>
              {[
                'Web development',
                'Custom AI agents',
                'Automation scripts & workflows',
                'Custom agentic skills',
                'Security review',
                'Video editing',
                'Something else',
              ].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>
          <div className="contact-field">
            <label htmlFor="project-budget">Budget range</label>
            <input
              id="project-budget"
              name="budget"
              maxLength={120}
              placeholder="Your range and currency (optional)"
            />
          </div>
          <div className="contact-field">
            <label htmlFor="project-timeline">Timeline</label>
            <input
              id="project-timeline"
              name="timeline"
              maxLength={120}
              placeholder="When would you like to start?"
            />
          </div>
          <div className="contact-field">
            <label htmlFor="project-reference">Website or reference link</label>
            <input
              id="project-reference"
              name="reference_url"
              type="url"
              maxLength={2000}
              placeholder="https://… (optional)"
            />
            {state.errors?.reference_url && (
              <small className="contact-field-error">{state.errors.reference_url[0]}</small>
            )}
          </div>
        </div>
        <div
          className={`contact-feedback ${state.success ? 'success' : ''}`}
          role="status"
          aria-live="polite"
        >
          {state.success && <CheckCircle2 size={19} />} {state.message}
        </div>
        {state.success && state.threadId && (
          <Link className="contact-chat-followup" href={'/chat?thread=' + state.threadId}>
            Open your private conversation to receive replies
          </Link>
        )}
        <button className="button button-dark" disabled={pending} type="submit">
          <Send size={18} />
          {pending ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </section>
  );
}
