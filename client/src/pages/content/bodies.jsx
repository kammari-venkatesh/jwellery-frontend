import { useState } from 'react';
import { Link } from 'react-router';

import { ErrorSummary, NotConnectedNotice } from '../../components/checkout';
import { FormField, Select, Textarea, TextInput } from '../../components/forms';
import { Accordion, AccordionItem } from '../../components/overlays';
import Button from '../../components/ui/Button.jsx';
import { homepageBrandStoryConfig } from '../../config/homepageBrandStory.js';
import { homepageLifestyleConfig } from '../../config/homepageLifestyle.js';
import { CONTACT_TOPICS, DEVICE_STORAGE, FAQ_GROUPS } from '../../config/supportingPages.js';
import { SIZE_SYSTEMS } from '../../data/sizeSystems.js';
import { SIZE_GUIDE_INSTRUCTIONS } from '../../data/sizeGuides.js';
import { useFormFields } from '../../hooks/useFormFields.js';
import { CONTACT_FIELDS, hasErrors, validators } from '../../services/checkout';

import styles from './content.module.css';

export function StoryBody() {
  const { media } = homepageBrandStoryConfig;
  return (
    <figure className={styles.storyFigure}>
      <img
        src={media.src}
        alt={media.alt}
        width={media.width}
        height={media.height}
        className={styles.storyImage}
        fetchPriority="high"
      />
    </figure>
  );
}

/** Existing campaign photography only; captions name the category edits, not products. */
export function LookbookBody() {
  return (
    <ul className={styles.lookbook} aria-label="Style edits">
      {homepageLifestyleConfig.items.map((item, index) => (
        <li key={item.id}>
          <Link to={item.to} className={styles.lookbookItem}>
            <img
              src={item.image}
              alt=""
              width={item.width}
              height={item.height}
              loading={index < 2 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <span className={styles.lookbookCaption}>
              {item.caption}
              <span className={styles.lookbookMeta}>Browse {item.categoryLabel.toLowerCase()}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FaqBody() {
  return (
    <div className={styles.faq}>
      {FAQ_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`faq-${group.id}`} className={styles.faqGroup}>
          <h2 id={`faq-${group.id}`} className={styles.sectionHeading}>
            {group.title}
          </h2>
          <Accordion>
            {group.items.map(([question, answer]) => (
              <AccordionItem key={question} title={question} headingLevel="h3">
                <p className={styles.paragraph}>{answer}</p>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
      <p className={styles.paragraph}>
        Not answered here? Visit <Link to="/assistance">Personal Assistance</Link>.
      </p>
    </div>
  );
}

export function SizeGuideBody() {
  return (
    <div className={styles.sizeGuide}>
      {Object.values(SIZE_SYSTEMS).map((system) => (
        <section key={system.id} aria-labelledby={`size-${system.id}`} className={styles.section}>
          <h2 id={`size-${system.id}`} className={styles.sectionHeading}>
            {system.systemName}
          </h2>
          <ol className={styles.list}>
            {(SIZE_GUIDE_INSTRUCTIONS[system.id] ?? []).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      ))}
      <NotConnectedNotice title="Size charts in preparation">
        <p>
          Verified size charts have not been published yet, so this guide shows how to measure but
          does not list measurements or convert between sizing systems.
        </p>
      </NotConnectedNotice>
    </div>
  );
}

export function CareBody() {
  return (
    <p className={styles.paragraph}>
      Unsure about a piece? <Link to="/assistance">Ask Personal Assistance</Link>.
    </p>
  );
}

export function PrivacyBody() {
  return (
    <section className={styles.section} aria-labelledby="device-storage">
      <h2 id="device-storage" className={styles.sectionHeading}>
        Stored in your browser today
      </h2>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">Where</th>
              <th scope="col">What</th>
            </tr>
          </thead>
          <tbody>
            {DEVICE_STORAGE.map(([feature, where, what]) => (
              <tr key={feature}>
                <th scope="row">{feature}</th>
                <td>{where}</td>
                <td>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const CONTACT_FORM_FIELDS = [
  CONTACT_FIELDS[0],
  CONTACT_FIELDS[1],
  {
    name: 'topic',
    label: 'Topic',
    rules: [
      validators.choice(
        'topic',
        CONTACT_TOPICS.map((t) => t.value),
      ),
    ],
  },
  {
    name: 'message',
    label: 'Message',
    rules: [validators.required('message'), validators.maxLength('Message', 2000)],
  },
];

/** Contact form preview: validates locally, never submits, stores or logs anything. */
export function ContactBody() {
  const form = useFormFields({
    initialValues: { fullName: '', email: '', topic: '', message: '' },
    schema: Object.fromEntries(CONTACT_FORM_FIELDS.map((field) => [field.name, field.rules])),
    idPrefix: 'contact',
  });
  const [sent, setSent] = useState(false);

  const onSubmit = (event) => {
    event.preventDefault();
    setSent(false);
    if (!hasErrors(form.submit())) setSent(true);
  };
  const input = (name) => ({
    name,
    value: form.values[name],
    onChange: (event) => form.setValue(name, event.target.value),
  });

  return (
    <>
      <section className={styles.section} aria-labelledby="help-topics">
        <h2 id="help-topics" className={styles.sectionHeading}>
          What we can help with
        </h2>
        <ul className={styles.topics}>
          <li>
            <Link to="/size-guide">Sizing</Link> — how to measure for rings, chains and bracelets.
          </li>
          <li>
            <Link to="/care">Care</Link> — keeping your pieces at their best.
          </li>
          <li>
            <Link to="/shipping-info">Delivery</Link>, <Link to="/returns">returns</Link> and{' '}
            <Link to="/payment-info">payments</Link>.
          </li>
          <li>
            <Link to="/faq">Frequently asked questions</Link>.
          </li>
        </ul>
      </section>
      <section className={styles.section} aria-labelledby="contact-form">
        <h2 id="contact-form" className={styles.sectionHeading}>
          Send a message
        </h2>
        <NotConnectedNotice>
          <p>
            This form is a preview. Messages cannot be sent yet: nothing you type is sent or saved.
          </p>
        </NotConnectedNotice>
        <form noValidate onSubmit={onSubmit} className={styles.contactForm}>
          <ErrorSummary errors={form.errors} fields={CONTACT_FORM_FIELDS} fieldId={form.fieldId} />
          <FormField
            id={form.fieldId('fullName')}
            label="Full name"
            error={form.errors.fullName}
            required
          >
            <TextInput autoComplete="name" {...input('fullName')} />
          </FormField>
          <FormField id={form.fieldId('email')} label="Email" error={form.errors.email} required>
            <TextInput
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              {...input('email')}
            />
          </FormField>
          <FormField id={form.fieldId('topic')} label="Topic" error={form.errors.topic} required>
            <Select placeholder="Select a topic" options={CONTACT_TOPICS} {...input('topic')} />
          </FormField>
          <FormField
            id={form.fieldId('message')}
            label="Message"
            error={form.errors.message}
            required
          >
            <Textarea rows={5} {...input('message')} />
          </FormField>
          <div>
            <Button type="submit">Send Message</Button>
          </div>
          <div aria-live="polite">
            {sent && (
              <NotConnectedNotice title="Message not sent" testId="contact-not-sent">
                <p>The contact form is not connected yet, so your message was not sent.</p>
              </NotConnectedNotice>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
