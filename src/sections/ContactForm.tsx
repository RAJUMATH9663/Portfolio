import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Loader2, RotateCcw } from 'lucide-react';
import './ContactForm.css';

// Messages are delivered by FormSubmit (formsubmit.co), the same service the
// previous version of this site used. The first submission sends a one-time
// activation email to this address; after that, messages arrive directly.
const INBOX = 'rajumthpt@gmail.com';
const ENDPOINT = `https://formsubmit.co/ajax/${INBOX}`;
const TOPICS = ['Freelance project', 'Job opportunity', 'Collaboration', 'Just saying hi'] as const;
const LIMIT = 1500;

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'activate' | 'error' | 'rate-limited';
const EMPTY = { name: '', email: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: typeof EMPTY) {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Please enter a valid email so I can reply.';
  if (values.message.trim().length < 10) errors.message = 'Please write at least a short message (10+ characters).';
  return errors;
}

// The very first submission to a new FormSubmit address is answered with an
// activation redirect that the AJAX endpoint cannot follow. Posting a regular
// form in a new tab completes that step (same approach as the earlier site).
function submitInNewTab(fields: Record<string, string>) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `https://formsubmit.co/${INBOX}`;
  form.target = '_blank';
  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });
  document.body.appendChild(form);
  form.submit();
  form.remove();
}

export default function ContactForm() {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>(TOPICS[0]);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [rateLimitMinutes, setRateLimitMinutes] = useState<number>(15);
  const [honey, setHoney] = useState('');
  const errors = validate(values);

  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: name === 'message' ? value.slice(0, LIMIT) : value }));
    if (status === 'error') setStatus('idle');
  };
  const blur = (field: Field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errors).length) {
      const first = (['name', 'email', 'message'] as Field[]).find((f) => errors[f]);
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    if (honey) { setStatus('sent'); return; } // a bot filled the hidden field

    const fields = {
      name: values.name.trim(),
      email: values.email.trim(),
      topic,
      message: values.message.trim(),
      _subject: `Portfolio: ${topic} — ${values.name.trim()}`,
      _replyto: values.email.trim(),
      _template: 'table',
      _captcha: 'false',
    };
    setStatus('sending');

    // Try the self-hosted Express + Redis API first; fall back to FormSubmit when hosted statically.
    try {
      const apiRes = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fields.name,
          email: fields.email,
          topic: fields.topic,
          message: fields.message,
        }),
      });
      if (apiRes.ok) {
        setStatus('sent');
        setValues(EMPTY);
        setTouched({});
        return;
      }
      if (apiRes.status === 429) {
        const rateData = await apiRes.json().catch(() => ({}));
        const secs = Number(rateData.retryAfterSeconds) || 900;
        setRateLimitMinutes(Math.max(1, Math.ceil(secs / 60)));
        setStatus('rate-limited');
        return;
      }
      if (apiRes.status !== 404 && apiRes.status < 500) {
        setStatus('error');
        return;
      }
    } catch {
      // Backend not reachable (e.g. static hosting); continue to FormSubmit fallback.
    }

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      });
      const data = await response.json().catch(() => ({}));
      const ok = response.ok && String(data.success) === 'true';
      if (ok) {
        setStatus('sent');
        setValues(EMPTY);
        setTouched({});
      } else if (/activat/i.test(String(data.message ?? ''))) {
        setStatus('activate');
      } else {
        throw new Error(String(data.message ?? response.status));
      }
    } catch {
      // Network or CORS failure (typical before activation): fall back to a normal post.
      try {
        submitInNewTab(fields);
        setStatus('activate');
      } catch {
        setStatus('error');
      }
    }
  };

  if (status === 'sent' || status === 'activate') {
    return (
      <div className="cf cf-done" role="status">
        <span className="cf-done-icon" aria-hidden="true"><Check size={34} strokeWidth={2.4} /></span>
        <h3>{status === 'sent' ? 'Message sent. Thank you!' : 'Almost there'}</h3>
        <p>
          {status === 'sent'
            ? 'It’s on its way to my inbox — I’ll reply to the email you gave as soon as I can.'
            : 'Your message was handed to the mail service in a new tab. If nothing arrives, please email me directly at '}
          {status === 'activate' && <a href={`mailto:${INBOX}`}>{INBOX}</a>}
        </p>
        <button type="button" className="cf-again" onClick={() => setStatus('idle')}>
          <RotateCcw size={16} aria-hidden="true" /> Send another message
        </button>
      </div>
    );
  }

  const show = (field: Field) => touched[field] && errors[field];
  return (
    <form className="cf" onSubmit={submit} noValidate aria-labelledby={`${id}-title`}>
      <div className="cf-head">
        <h3 id={`${id}-title`}>Send a message</h3>
        <p>Goes straight to my inbox, and my reply goes to the email you enter.</p>
      </div>

      <fieldset className="cf-topics">
        <legend>What’s it about?</legend>
        <div>
          {TOPICS.map((t) => (
            <label key={t} className="cf-chip">
              <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cf-row">
        <div className={`cf-field${show('name') ? ' has-error' : ''}`}>
          <input id={`${id}-name`} name="name" type="text" autoComplete="name" placeholder=" " value={values.name}
            onChange={change} onBlur={() => blur('name')} aria-invalid={Boolean(show('name'))}
            aria-describedby={show('name') ? `${id}-name-error` : undefined} />
          <label htmlFor={`${id}-name`}>Your name</label>
          {show('name') && <p id={`${id}-name-error`} className="cf-error"><AlertCircle size={14} aria-hidden="true" />{errors.name}</p>}
        </div>
        <div className={`cf-field${show('email') ? ' has-error' : ''}`}>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" placeholder=" " value={values.email}
            onChange={change} onBlur={() => blur('email')} aria-invalid={Boolean(show('email'))}
            aria-describedby={show('email') ? `${id}-email-error` : undefined} />
          <label htmlFor={`${id}-email`}>Email address</label>
          {show('email') && <p id={`${id}-email-error`} className="cf-error"><AlertCircle size={14} aria-hidden="true" />{errors.email}</p>}
        </div>
      </div>

      <div className={`cf-field cf-message${show('message') ? ' has-error' : ''}`}>
        <textarea id={`${id}-message`} name="message" rows={5} placeholder=" " value={values.message}
          onChange={change} onBlur={() => blur('message')} aria-invalid={Boolean(show('message'))}
          aria-describedby={`${id}-count${show('message') ? ` ${id}-message-error` : ''}`} />
        <label htmlFor={`${id}-message`}>Tell me about your project or idea</label>
        <span id={`${id}-count`} className="cf-count">{values.message.length} / {LIMIT}</span>
        {show('message') && <p id={`${id}-message-error`} className="cf-error"><AlertCircle size={14} aria-hidden="true" />{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="cf-honey" aria-hidden="true">
        <label>Leave this field empty<input type="text" name="_honey" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} /></label>
      </div>

      <div className="cf-foot">
        {status === 'rate-limited' && (
          <p className="cf-fail" role="alert"><AlertCircle size={16} aria-hidden="true" />
            Too many messages sent. Please wait about {rateLimitMinutes} minute{rateLimitMinutes === 1 ? '' : 's'} before trying again.
          </p>
        )}
        {status === 'error' && (
          <p className="cf-fail" role="alert"><AlertCircle size={16} aria-hidden="true" />
            Something went wrong sending that. Please try again, or email <a href={`mailto:${INBOX}`}>{INBOX}</a>.
          </p>
        )}
        <button type="submit" className="cf-submit" disabled={status === 'sending'}>
          {status === 'sending'
            ? <><Loader2 size={18} className="cf-spin" aria-hidden="true" /> Sending…</>
            : <>Send message <span className="cf-submit-icon" aria-hidden="true"><ArrowRight size={18} /></span></>}
        </button>
      </div>
    </form>
  );
}
