import React, { useState } from 'react';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { Container, MOBILE, Reveal, Section, reducedMotion, useInView } from './shared';

const EMAIL = 'agamlamba2@gmail.com';
const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/agamlamba/' },
  { label: 'Book a meeting', href: 'https://calendly.com/agamlamba2/30min' },
  {
    label: 'Download CV',
    href: 'https://www.dropbox.com/scl/fi/b92qa01p9q5m0mhhhizwy/Agam-Lamba-CV-v12-2026-compressed.pdf?rlkey=myfhl8lalme49w53od7z31fct&st=2mmmdgo6&e=1&dl=0',
  },
];

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
`;

const Prompt = styled.h2`
  max-width: 11em;
  text-align: center;
  font-size: clamp(44px, 7vw, 100px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: ${colors.white};
  text-wrap: balance;

  em {
    font-style: normal;
    color: ${colors.primary};
  }
`;

const Card = styled.form`
  width: 100%;
  max-width: 720px;
  padding: 16px 40px 40px;
  border-radius: 20px;
  background: ${colors.bgCard};
  border: 1px solid ${colors.border};

  ${MOBILE} {
    padding: 8px 20px 24px;
  }
`;

const Field = styled.label`
  display: grid;
  grid-template-columns: 110px 1fr auto;
  align-items: baseline;
  gap: 12px;
  padding: 20px 0;
  border-bottom: 1px solid ${colors.borderLight};
  transition: border-color 0.2s ease;

  &:focus-within {
    border-bottom-color: ${colors.primary};
  }

  > span:first-child {
    font-size: 18px;
    color: ${colors.gray};
  }

  input,
  textarea {
    width: 100%;
    background: none;
    border: 0;
    color: ${colors.white};
    font-size: 18px;
    line-height: 1.5;
    resize: none;
  }
  input::placeholder,
  textarea::placeholder {
    color: ${colors.grayDark};
  }

  &.message {
    border-bottom: 0;
    align-items: start;
  }

  ${MOBILE} {
    grid-template-columns: 64px 1fr auto;
    gap: 8px;
    > span:first-child,
    input,
    textarea {
      font-size: 16px; /* 16px stops iOS zooming into the field */
    }
  }
`;

const To = styled.span`
  font-size: 18px;
  color: ${colors.white};
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  ${MOBILE} {
    font-size: 15px;
  }
`;

const Copy = styled.button`
  font-size: 14px;
  color: ${colors.gray};
  transition: color 0.2s ease;
  &:hover,
  &:focus-visible {
    color: ${colors.white};
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 4px;
    border-radius: 4px;
  }
`;

const Send = styled.button`
  margin-top: 16px;
  padding: 12px 24px;
  border-radius: 999px;
  border: 1px solid ${colors.borderLight};
  color: ${colors.white};
  font-size: 17px;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.15s ease;

  &:hover {
    background: ${colors.primary};
    border-color: ${colors.primary};
  }
  &:active {
    transform: scale(0.97);
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 3px;
  }
`;

const LinkRow = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 32px;

  a {
    font-size: 17px;
    color: ${colors.gray};
    background: linear-gradient(${colors.primary}, ${colors.primary}) left bottom / 0 1px no-repeat;
    padding-bottom: 2px;
    transition: color 0.2s ease, background-size 0.3s ease;
  }
  a:hover,
  a:focus-visible {
    color: ${colors.white};
    background-size: 100% 1px;
  }
`;

const Foot = styled.footer`
  margin-top: 120px;
  padding: 24px 0 40px;
  border-top: 1px solid ${colors.border};
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
  color: ${colors.grayDark};

  ${MOBILE} {
    margin-top: 80px;
    flex-direction: column;
    align-items: center;
  }
`;

const ToTop = styled.button`
  font-size: 14px;
  color: ${colors.grayDark};
  transition: color 0.2s ease;
  &:hover,
  &:focus-visible {
    color: ${colors.white};
  }
`;

export default function Contact() {
  const [ref, inView] = useInView(0.2);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ from: '', subject: '', message: '' });
  const cls = inView ? 'in' : '';

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (e) {
      // Clipboard blocked (e.g. insecure context): the address stays visible to copy by hand.
    }
  };

  // No backend: hand the drafted message to the visitor's mail app.
  const send = (e) => {
    e.preventDefault();
    const body = form.from ? `${form.message}\n\n— ${form.from}` : form.message;
    const q = new URLSearchParams({ subject: form.subject, body });
    window.location.href = `mailto:${EMAIL}?${q.toString().replace(/\+/g, '%20')}`;
  };

  return (
    <Section id="contact" aria-labelledby="contact-heading">
      <Container>
        <Wrap ref={ref}>
          <Reveal className={cls}>
            <Prompt id="contact-heading">
              Let&rsquo;s make something together, <em>say hi.</em>
            </Prompt>
          </Reveal>
          <Reveal className={cls} $delay={0.15} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <Card onSubmit={send}>
              <Field as="div">
                <span>To</span>
                <To>{EMAIL}</To>
                <Copy type="button" onClick={copy} aria-live="polite">
                  {copied ? 'Copied' : 'Copy'}
                </Copy>
              </Field>
              <Field>
                <span>From</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.from}
                  onChange={set('from')}
                  autoComplete="email"
                />
              </Field>
              <Field>
                <span>Subject</span>
                <input type="text" value={form.subject} onChange={set('subject')} />
              </Field>
              <Field className="message">
                <span>Message</span>
                <textarea rows={4} value={form.message} onChange={set('message')} required />
              </Field>
              <Send type="submit">Send</Send>
            </Card>
          </Reveal>
          <Reveal className={cls} $delay={0.25}>
            <LinkRow>
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </LinkRow>
          </Reveal>
        </Wrap>
        <Foot>
          <span>© {new Date().getFullYear()} Agam Lamba</span>
          <ToTop
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
            }
          >
            Back to top ↑
          </ToTop>
        </Foot>
      </Container>
    </Section>
  );
}
