import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SITE_CONFIG } from '../config/site.config';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';
import { buildSeededUnderlinePath } from '../utils/sketchPath';
import { MarkerHighlight } from './sketch/MarkerHighlight';
import { SectionMarginalia } from './sketch/SectionMarginalia';
import { SketchButton } from './sketch/SketchButton';
import { SketchCard } from './sketch/SketchCard';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const { t, pickLocalized } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [copied, setCopied] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const formUnderline = useMemo(
    () => buildSeededUnderlinePath('lets-talk-form-underline', 190, 7, 1.8),
    []
  );

  const handleCopyEmail = async () => {
    const email = PORTFOLIO_DATA.profile.email;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleTopicSelect = (topic: string) => {
    setValues((prev) => ({ ...prev, subject: topic }));
    messageInputRef.current?.focus();
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (values.name.trim().length < 2) {
      nextErrors.name = t.contact.form.errors.nameRequired;
    }
    if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = t.contact.form.errors.emailInvalid;
    }
    if (values.message.trim().length < 12) {
      nextErrors.message = t.contact.form.errors.messageTooShort;
    }
    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setValues({ name: '', email: '', subject: '', message: '' });
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 4500);
  };

  const renderSocialIcon = (id: 'github' | 'linkedin' | 'email') => {
    if (id === 'github') return <GitBranch size={16} />;
    if (id === 'linkedin') return <Linkedin size={16} />;
    return <Mail size={16} />;
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <SectionMarginalia sectionId="contact" containerRef={sectionRef} />

      {/* Header + Asymmetric Margin Note */}
      <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-sketch mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            <MarkerHighlight variant="sweep" seed="contact-title-sweep">
              {t.contact.sectionTitle}
            </MarkerHighlight>
          </h2>
          <p
            className="max-w-2xl text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {t.contact.sectionSubtitle}
          </p>
        </div>

        <p
          className="font-sketch hidden max-w-xs text-lg lg:block"
          style={{
            color: 'var(--ink-secondary)',
            borderInlineStart: '2px dashed var(--accent-marker)',
            paddingInlineStart: '0.75rem',
          }}
        >
          {t.contact.marginNote}
        </p>
      </div>

      {/* Two-Spread Sketchbook Desk Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Pinned Direct Contact Card + Topic Starters + Socials */}
        <div className="space-y-7 lg:col-span-5">
          <div className="transition-transform duration-200 lg:-rotate-[0.6deg] lg:hover:rotate-0">
            <SketchCard seed="contact-direct-card" variant="sticky" accent="pin">
              <div className="space-y-5">
                <div>
                  <div
                    className="font-mono-tech mb-1.5 flex flex-wrap items-center gap-2 text-xs"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <span>{t.contact.directHeading}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pickLocalized(PORTFOLIO_DATA.profile.location)}</span>
                  </div>

                  <p className="font-sketch text-3xl font-bold leading-tight">
                    {pickLocalized(PORTFOLIO_DATA.profile.name)}
                  </p>
                  <a
                    href={`mailto:${PORTFOLIO_DATA.profile.email}`}
                    className="font-mono-tech mt-1 inline-block break-all text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: 'var(--accent-marker)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  >
                    {PORTFOLIO_DATA.profile.email}
                  </a>
                </div>

                <div
                  className="flex flex-wrap items-center gap-3 pt-4"
                  style={{ borderTop: '1px dashed var(--border-ink)' }}
                >
                  <SketchButton
                    type="button"
                    variant="secondary"
                    seed="copy-email-btn"
                    onClick={handleCopyEmail}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span>
                      {copied ? t.contact.emailCopied : t.contact.copyEmail}
                    </span>
                  </SketchButton>

                  <SketchButton
                    href={`mailto:${PORTFOLIO_DATA.profile.email}`}
                    variant="primary"
                    seed="open-email-btn"
                  >
                    <Mail size={15} />
                    <span>{t.contact.openEmailApp}</span>
                  </SketchButton>
                </div>
              </div>
            </SketchCard>
          </div>

          {/* Interactive Conversation Topic Starters */}
          <div className="px-1">
            <h3
              className="font-mono-tech mb-2.5 text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {t.contact.topicsHeading}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {t.contact.topics.map((topic) => {
                const selected = values.subject === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleTopicSelect(topic)}
                    className="min-h-[38px] cursor-pointer rounded-sm px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      backgroundColor: selected
                        ? 'var(--accent-marker)'
                        : 'var(--bg-card)',
                      color: selected
                        ? 'var(--ink-on-accent)'
                        : 'var(--ink-primary)',
                      border: '1.5px solid var(--border-ink)',
                      boxShadow: '2px 2px 0px var(--border-ink)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Elsewhere on the Web */}
          <div className="px-1">
            <h3
              className="font-mono-tech mb-2.5 text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {t.contact.socialHeading}
            </h3>
            <div className="flex flex-wrap gap-3">
              {SITE_CONFIG.socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--ink-primary)',
                    border: '1.5px solid var(--border-ink)',
                    boxShadow: '2px 2px 0px var(--border-ink)',
                    outlineColor: 'var(--accent-marker)',
                  }}
                >
                  {renderSocialIcon(link.id)}
                  <span>{t.contact.socialLabels[link.labelKey]}</span>
                  {link.external && <ExternalLink size={12} />}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Taped Sketchpad Note Form */}
        <div className="transition-transform duration-200 lg:col-span-7 lg:rotate-[0.4deg] lg:hover:rotate-0">
          <SketchCard seed="contact-note-sheet" variant="sticky" accent="tape">
            {/* Note Sheet Header + Hand-Drawn Paper Plane Doodle */}
            <div
              className="mb-6 flex items-start justify-between gap-4 pb-4"
              style={{ borderBottom: '1.5px dashed var(--border-ink)' }}
            >
              <div>
                <h3 className="font-sketch text-2xl font-bold sm:text-3xl">
                  {t.contact.formHeading}
                </h3>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 190 12"
                  preserveAspectRatio="none"
                  className="mt-0.5 h-2.5 w-40 overflow-visible"
                >
                  <path
                    d={formUnderline}
                    fill="none"
                    stroke="var(--accent-marker)"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <p
                  className="mt-1.5 text-xs sm:text-sm"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {t.contact.formHint}
                </p>
              </div>

              {/* Hand-Drawn Paper Plane SVG Doodle */}
              <svg
                aria-hidden="true"
                width="54"
                height="44"
                viewBox="0 0 58 46"
                fill="none"
                className="shrink-0 rotate-3 overflow-visible"
              >
                <path
                  d="M 6 24 L 50 7 L 36 39 L 25 28 L 50 7 M 25 28 L 24 38 L 30 33"
                  stroke="var(--border-ink)"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 4 32 Q 11 30 17 34"
                  stroke="var(--accent-marker)"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    {t.contact.form.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={values.name}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder={t.contact.form.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-sm px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      backgroundColor: 'var(--bg-paper)',
                      color: 'var(--ink-primary)',
                      border: errors.name
                        ? '2px solid var(--accent-marker)'
                        : '1.5px solid var(--border-ink)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  />
                  {errors.name && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium"
                      style={{ color: 'var(--accent-marker)' }}
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    {t.contact.form.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder={t.contact.form.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-sm px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      backgroundColor: 'var(--bg-paper)',
                      color: 'var(--ink-primary)',
                      border: errors.email
                        ? '2px solid var(--accent-marker)'
                        : '1.5px solid var(--border-ink)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  />
                  {errors.email && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium"
                      style={{ color: 'var(--accent-marker)' }}
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  {t.contact.form.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder={t.contact.form.subjectPlaceholder}
                  className="w-full rounded-sm px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: 'var(--bg-paper)',
                    color: 'var(--ink-primary)',
                    border: '1.5px solid var(--border-ink)',
                    outlineColor: 'var(--accent-marker)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  {t.contact.form.messageLabel}
                </label>
                <textarea
                  ref={messageInputRef}
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={values.message}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) {
                      setErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  placeholder={t.contact.form.messagePlaceholder}
                  aria-invalid={Boolean(errors.message)}
                  className="w-full resize-y rounded-sm px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: 'var(--bg-paper)',
                    color: 'var(--ink-primary)',
                    border: errors.message
                      ? '2px solid var(--accent-marker)'
                      : '1.5px solid var(--border-ink)',
                    outlineColor: 'var(--accent-marker)',
                  }}
                />
                {errors.message && (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-medium"
                    style={{ color: 'var(--accent-marker)' }}
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <SketchButton
                  type="submit"
                  variant="primary"
                  seed="lets-talk-submit-btn"
                >
                  <Send size={15} />
                  <span>{t.contact.form.submitButton}</span>
                </SketchButton>

                <AnimatePresence>
                  {toastVisible && (
                    <motion.div
                      role="status"
                      aria-live="polite"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold sm:text-sm"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        color: 'var(--ink-primary)',
                        border: '1.5px solid var(--accent-marker)',
                      }}
                    >
                      <Check
                        size={16}
                        style={{ color: 'var(--accent-marker)' }}
                      />
                      <span>{t.contact.form.successToast}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </SketchCard>
        </div>
      </div>
    </section>
  );
}
