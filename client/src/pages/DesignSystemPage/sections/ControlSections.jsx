import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleUserRound,
  Heart,
  Info,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react';

import {
  Checkbox,
  FormField,
  PasswordInput,
  RadioGroup,
  SearchInput,
  Select,
  TextInput,
  Textarea,
} from '../../../components/forms';
import { Grid, Stack } from '../../../components/layout';
import { Button, Icon, IconButton } from '../../../components/ui';
import { Code, Demo, DsSection, Row } from '../ds.jsx';
import styles from '../ds.module.css';

const ICON_SET = [
  ['search', Search],
  ['menu', Menu],
  ['close', X],
  ['account', CircleUserRound],
  ['wishlist', Heart],
  ['bag', ShoppingBag],
  ['arrow', ArrowRight],
  ['chevron', ChevronDown],
  ['plus', Plus],
  ['minus', Minus],
  ['filter', SlidersHorizontal],
  ['play', Play],
  ['pause', Pause],
  ['info', Info],
  ['check', Check],
  ['warning', TriangleAlert],
];

const VARIANTS = ['primary', 'secondary', 'ghost', 'text', 'destructive'];

export function Buttons() {
  const [loading, setLoading] = useState(false);
  const simulate = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1800);
  };

  return (
    <DsSection
      id="buttons"
      number={8}
      title="Buttons"
      intro='Five variants in three sizes. Buttons default to type="button"; submit buttons must be explicit.'
      usage={[
        'One primary action per view. Secondary for alternatives; text links for tertiary navigation.',
        'Destructive only for irreversible functional actions (remove, delete), never for emphasis.',
        'Labels are verbs in sentence case: “Add to bag”, not “ADD TO BAG”.',
        'Pass href to render a link with button styling; never use a button for navigation.',
      ]}
      a11y={[
        'Loading keeps the button focusable (aria-disabled + aria-busy) and announces “Loading”.',
        'Disabled buttons use the native disabled attribute; prefer explaining why an action is unavailable.',
        'Focus ring: 2px charcoal outline, 3px offset, visible on every variant.',
      ]}
    >
      <Stack gap={6}>
        {VARIANTS.map((variant) => (
          <Demo key={variant} label={`variant="${variant}" · sm / md / lg / with icon / disabled`}>
            <Row>
              {['sm', 'md', 'lg'].map((size) => (
                <Button key={size} variant={variant} size={size}>
                  {variant === 'destructive' ? 'Remove item' : 'Add to bag'}
                </Button>
              ))}
              <Button
                variant={variant}
                iconEnd={variant === 'destructive' ? undefined : ArrowRight}
                iconStart={variant === 'destructive' ? Trash2 : undefined}
              >
                {variant === 'destructive' ? 'Delete' : 'Discover'}
              </Button>
              <Button variant={variant} disabled>
                Disabled
              </Button>
            </Row>
          </Demo>
        ))}
        <Grid columns={{ base: 1, md: 2 }}>
          <Demo label="Loading state (click to simulate)">
            <Row>
              <Button loading={loading} loadingLabel="Adding to bag" onClick={simulate}>
                Add to bag
              </Button>
              <Button variant="secondary" loading>
                Saving
              </Button>
            </Row>
          </Demo>
          <Demo label="On charcoal" tone="dark">
            <Row>
              <span style={{ color: 'var(--color-text-inverse)' }} className="text-small">
                Inverse button variants arrive with the hero in Phase 03.
              </span>
            </Row>
          </Demo>
        </Grid>
        <Demo label="Full width (mobile sticky actions)">
          <Button fullWidth size="lg">
            Add to bag
          </Button>
        </Demo>
      </Stack>
    </DsSection>
  );
}

export function IconButtons() {
  const [pressed, setPressed] = useState(false);
  return (
    <DsSection
      id="icon-buttons"
      number={9}
      title="Icon buttons and icons"
      intro="Lucide icons at a single 1.25px stroke so the set reads as one family. Icon buttons are 44px on touch devices."
      usage={[
        'Use <Icon> for every glyph; it fixes stroke weight and hides decorative icons from assistive technology.',
        'Variants: ghost (default), outline, solid, surface (over imagery).',
        'Toggles (wishlist, mute) pass pressed to expose state.',
      ]}
      a11y={[
        'IconButton requires a label; it becomes the accessible name (a dev warning fires without one).',
        'Toggle state uses aria-pressed and a visible change in the glyph (e.g. filled heart).',
      ]}
    >
      <Demo label="Icon set · 20px · stroke 1.25">
        <div
          className={styles.demoGrid}
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(6.5rem, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {ICON_SET.map(([name, glyph]) => (
            <div
              key={name}
              style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-2)' }}
              data-testid="icon-specimen"
            >
              <Icon icon={glyph} size={24} />
              <span className="text-caption text-secondary">{name}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo label="Variants · ghost / outline / solid / disabled">
          <Row>
            <IconButton icon={Search} label="Search" />
            <IconButton icon={ShoppingBag} label="Bag" variant="outline" />
            <IconButton icon={Menu} label="Menu" variant="solid" />
            <IconButton icon={X} label="Close" disabled />
          </Row>
        </Demo>
        <Demo label="Surface variant over imagery · toggle state" tone="sand">
          <Row>
            <IconButton
              icon={Heart}
              label={pressed ? 'Remove from wishlist' : 'Add to wishlist'}
              variant="surface"
              pressed={pressed}
              onClick={() => setPressed(!pressed)}
              iconProps={{ fill: pressed ? 'currentColor' : 'none' }}
            />
            <span className="text-caption">
              aria-pressed=<Code>{String(pressed)}</Code>
            </span>
          </Row>
        </Demo>
      </Grid>
      <Demo label="Sizes · sm 36px / md 44px / lg 56px">
        <Row>
          <IconButton icon={Plus} label="Add (small)" size="sm" variant="outline" />
          <IconButton icon={Plus} label="Add (medium)" size="md" variant="outline" />
          <IconButton icon={Plus} label="Add (large)" size="lg" variant="outline" />
        </Row>
      </Demo>
    </DsSection>
  );
}

const SELECT_OPTIONS = [
  { value: 'ring', label: 'Ring sizing' },
  { value: 'care', label: 'Care and repair' },
  { value: 'bespoke', label: 'Bespoke commission' },
];

export function Forms() {
  const [email, setEmail] = useState('');
  const [search, setSearch] = useState('Solitaire');
  const [contact, setContact] = useState('email');
  const [agree, setAgree] = useState(true);
  const emailError =
    email && !/^\S+@\S+\.\S+$/.test(email)
      ? 'Enter an email address like name@example.com.'
      : undefined;

  return (
    <DsSection
      id="forms"
      number={10}
      title="Form components"
      intro="Native controls with hairline frames. FormField wires the label, helper text and validation message to the control automatically."
      usage={[
        'Always use a visible label; placeholders are examples, never labels.',
        'Mark required fields with required (asterisk is decorative); mark optional ones when fewer.',
        'Validate on blur or submit, not on every keystroke; describe how to fix the error.',
        'The password field here is a visual demo only: no authentication exists in Phase 01.',
      ]}
      a11y={[
        'Helper and error text are linked with aria-describedby; errors set aria-invalid and announce via role="alert".',
        'Error and success states pair colour with an icon and message text.',
        'Radio groups use fieldset and legend; arrow keys move between options natively.',
        'Native select is kept for best mobile and screen-reader support.',
      ]}
    >
      <div className={styles.demoGridWide}>
        <Demo label="Default · with helper" tone="white">
          <FormField label="Full name" helper="As it appears on your ID.">
            <TextInput autoComplete="name" placeholder="e.g. Ananya Rao" />
          </FormField>
        </Demo>
        <Demo label="Live validation · email (type to test)" tone="white">
          <FormField
            label="Email"
            required
            error={emailError}
            success={email && !emailError ? 'Looks good.' : undefined}
          >
            <TextInput
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>
        </Demo>
        <Demo label="Filled" tone="white">
          <FormField label="City">
            <TextInput defaultValue="Mumbai" autoComplete="address-level2" />
          </FormField>
        </Demo>
        <Demo label="Error" tone="white">
          <FormField label="Phone" required error="Enter a 10-digit mobile number.">
            <TextInput type="tel" defaultValue="98765" autoComplete="tel" />
          </FormField>
        </Demo>
        <Demo label="Success" tone="white">
          <FormField label="PIN code" success="Delivery available to 400001.">
            <TextInput defaultValue="400001" inputMode="numeric" />
          </FormField>
        </Demo>
        <Demo label="Disabled" tone="white">
          <FormField label="Country" helper="We currently ship within India only.">
            <TextInput defaultValue="India" disabled />
          </FormField>
        </Demo>
        <Demo label="Password (demo only)" tone="white">
          <FormField label="Password" helper="At least 8 characters.">
            <PasswordInput autoComplete="new-password" />
          </FormField>
        </Demo>
        <Demo label="Select" tone="white">
          <FormField label="Enquiry type" optional>
            <Select options={SELECT_OPTIONS} placeholder="Choose a topic" defaultValue="" />
          </FormField>
        </Demo>
        <Demo label="Search" tone="white">
          <SearchInput
            label="Search jewellery"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search jewellery"
          />
        </Demo>
        <Demo label="Textarea" tone="white">
          <FormField label="Engraving message" helper="Up to 20 characters." optional>
            <Textarea maxLength={20} rows={3} />
          </FormField>
        </Demo>
        <Demo label="Checkbox · checked / unchecked / disabled" tone="white">
          <Stack gap={0}>
            <Checkbox
              label="Gift wrap this order"
              hint="Complimentary signature box"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <Checkbox label="Subscribe to private previews" />
            <Checkbox
              label="Express delivery"
              hint="Unavailable for made-to-order pieces"
              disabled
            />
          </Stack>
        </Demo>
        <Demo label="Radio group" tone="white">
          <RadioGroup
            legend="Preferred contact"
            name="contact"
            value={contact}
            onChange={setContact}
            options={[
              { value: 'email', label: 'Email' },
              { value: 'phone', label: 'Phone call' },
              { value: 'whatsapp', label: 'WhatsApp', disabled: true, hint: 'Coming soon' },
            ]}
          />
        </Demo>
      </div>
    </DsSection>
  );
}
