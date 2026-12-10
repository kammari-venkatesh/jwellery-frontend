import { ArrowRight } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';

import { homepageNewsletterConfig } from '../../../../config/homepageNewsletter.js';
import { HelperText, TextInput, ValidationMessage } from '../../../forms';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import Button from '../../../ui/Button.jsx';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';

import styles from '../newsletter.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Homepage Phase 08 editorial newsletter signup section on Soft Sand.
 * Validates locally in preview mode without transmitting personal data before backend APIs connect.
 */
export default function NewsletterSection({ config = homepageNewsletterConfig }) {
  const headingId = useId();
  const inputId = useId();
  const helperId = `${inputId}-helper`;
  const messageId = `${inputId}-message`;

  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    id,
    eyebrow,
    heading,
    supporting,
    emailLabel,
    emailPlaceholder,
    submitLabel,
    helperNote,
    privacyPrefix,
    privacyLinkLabel,
    privacyTo,
    messages,
  } = config;

  const describedBy = [helperId, error || submittedEmail ? messageId : undefined]
    .filter(Boolean)
    .join(' ');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError(messages.emptyError);
      setSubmittedEmail('');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError(messages.invalidError);
      setSubmittedEmail('');
      return;
    }

    setError('');
    setSubmittedEmail(trimmed);
  };

  const handleChange = (event) => {
    setEmail(event.target.value);
    if (error) setError('');
    if (submittedEmail) setSubmittedEmail('');
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="newsletter-section"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.layout}>
          <div className={styles.copy}>
            <ProductSectionHeading
              headingId={headingId}
              eyebrow={eyebrow}
              heading={heading}
              supporting={supporting}
              variant="stacked"
            />
          </div>

          <div className={styles.formColumn}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <label className={styles.label} htmlFor={inputId}>
                {emailLabel}
              </label>

              <div className={styles.controlRow}>
                <div className={styles.inputWrap}>
                  <TextInput
                    id={inputId}
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder={emailPlaceholder}
                    value={email}
                    onChange={handleChange}
                    aria-describedby={describedBy}
                    aria-invalid={error ? true : undefined}
                    state={submittedEmail && !error ? 'success' : undefined}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  iconEnd={ArrowRight}
                  className={styles.submitBtn}
                >
                  {submitLabel}
                </Button>
              </div>

              <div className={styles.metaRow}>
                {error && <ValidationMessage id={messageId}>{error}</ValidationMessage>}
                {!error && submittedEmail && (
                  <ValidationMessage id={messageId} tone="success">
                    {messages.previewSuccess}
                  </ValidationMessage>
                )}
                <HelperText id={helperId}>{helperNote}</HelperText>
                <p className={styles.privacyNote}>
                  {privacyPrefix}{' '}
                  <Link to={privacyTo} className={styles.privacyLink}>
                    {privacyLinkLabel}
                  </Link>
                  .
                </p>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
