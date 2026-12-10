import { useState } from 'react';
import { Play } from 'lucide-react';

import { Grid, Stack } from '../../../components/layout';
import { VideoFrame, VideoSurface } from '../../../components/media';
import {
  AnimatedPresence,
  EditorialParallax,
  FadeIn,
  PageTransition,
  RevealImage,
  RevealText,
  StaggerGroup,
  useMotionPreference,
} from '../../../components/motion';
import { Button, IconButton } from '../../../components/ui';
import { mockImages, mockProducts } from '../../../data/mock/catalogue.js';
import { Code, Demo, DsSection, Row } from '../ds.jsx';
import styles from '../ds.module.css';

const DURATIONS = [
  ['instant', 100, 'State flips, checkbox ticks'],
  ['micro', 180, 'Focus, toggles, small icons'],
  ['hover', 250, 'Hover colour, underline'],
  ['standard', 350, 'Accordion, toasts, presence'],
  ['overlay', 450, 'Modal, drawer, backdrop'],
  ['editorial', 700, 'Text and fade reveals'],
  ['cinematic', 1000, 'Image reveals, hero moments'],
];

const EASINGS = [
  ['standard', '0.25, 0.1, 0.25, 1', 'Colour and opacity changes'],
  ['editorial', '0.22, 1, 0.36, 1', 'Reveals: long, soft settle'],
  ['enter', '0.16, 1, 0.3, 1', 'Elements arriving'],
  ['exit', '0.4, 0, 1, 1', 'Elements leaving (accelerate out)'],
];

function useReplay() {
  const [key, setKey] = useState(0);
  return [key, () => setKey((k) => k + 1)];
}

export function MotionTokens() {
  const [run, setRun] = useState(false);
  return (
    <DsSection
      id="motion-tokens"
      number={21}
      title="Motion tokens"
      intro="Seven durations and four easings. Components reference tokens only, so reduced motion (which zeroes durations) applies everywhere at once."
      onReplay={() => setRun((r) => !r)}
      usage={[
        'Animate only transform, opacity and clip-path. Never animate layout properties.',
        'Entrances use enter or editorial easing; exits use exit and are shorter than entrances.',
        'Stagger: 80ms per item, capped at 640ms in total.',
        'No GSAP or motion library in Phase 01: native CSS transitions + IntersectionObserver.',
      ]}
      a11y={[
        'prefers-reduced-motion: reduce (or the in-page override) sets every duration token to 0ms.',
        'No motion conveys information on its own; nothing flashes more than 3 times per second.',
      ]}
    >
      <Stack gap={3}>
        {DURATIONS.map(([name, ms, use]) => (
          <div key={name} className={styles.motionRow}>
            <span>
              <Code>--duration-{name}</Code>
              <br />
              <span className="text-secondary">
                {ms}ms · {use}
              </span>
            </span>
            <div className={styles.motionTrack} data-run={run}>
              <span
                className={styles.motionDotWrap}
                style={{ '--d': `var(--duration-${name})`, '--e': 'var(--ease-editorial)' }}
              >
                <span className={styles.motionDot} />
              </span>
            </div>
          </div>
        ))}
      </Stack>
      <Stack gap={3}>
        {EASINGS.map(([name, curve, use]) => (
          <div key={name} className={styles.motionRow}>
            <span>
              <Code>--ease-{name}</Code>
              <br />
              <span className="text-secondary">{use}</span>
            </span>
            <div className={styles.motionTrack} data-run={run}>
              <span
                className={styles.motionDotWrap}
                style={{ '--d': 'var(--duration-cinematic)', '--e': `var(--ease-${name})` }}
              >
                <span className={styles.motionDot} />
              </span>
              <span
                className="text-caption text-secondary"
                style={{ position: 'absolute', insetInlineEnd: 0, insetBlockStart: '-0.25rem' }}
              >
                cubic-bezier({curve})
              </span>
            </div>
          </div>
        ))}
      </Stack>
      <Row>
        <Button variant="secondary" size="sm" onClick={() => setRun((r) => !r)}>
          {run ? 'Reset tracks' : 'Run tracks'}
        </Button>
      </Row>
    </DsSection>
  );
}

export function TextReveal() {
  const [key, replay] = useReplay();
  return (
    <DsSection
      id="text-reveal"
      number={22}
      title="Text reveal"
      intro="Line-by-line clipped reveal for display typography. Lines are authored, not split automatically, so editorial line breaks stay intentional."
      onReplay={replay}
      usage={[
        'Reserve for display headings and short statements (2–4 lines). Never for body copy.',
        'Plays once when 20% visible; it does not replay on scroll back.',
      ]}
      a11y={[
        'Text stays whole in the DOM (no per-letter spans), so it reads naturally.',
        'Reduced motion renders the final state immediately.',
      ]}
    >
      <div key={key}>
        <Stack gap={6}>
          <RevealText as="p" className="text-display" lines={['Light, held', 'in gold.']} />
          <RevealText
            as="p"
            className="text-h3"
            delay={200}
            lines={['Hand-finished in our atelier,', 'designed to be inherited.']}
          />
          <FadeIn delay={500}>
            <p className="text-body-lg text-secondary" style={{ margin: 0 }}>
              FadeIn · supporting copy rises 20px and fades in after the heading.
            </p>
          </FadeIn>
        </Stack>
      </div>
    </DsSection>
  );
}

export function ImageReveal() {
  const [key, replay] = useReplay();
  return (
    <DsSection
      id="image-reveal"
      number={23}
      title="Image reveal"
      intro="Directional clip-path mask with a slow settle-in scale. The frame's aspect ratio is fixed, so nothing shifts."
      onReplay={replay}
      usage={[
        'Directions: up (default), down, left, right. Durations: standard, editorial, cinematic.',
        'Use for editorial and campaign imagery, not product grids.',
      ]}
      a11y={['The image keeps its alt text throughout; the mask is purely visual.']}
    >
      <Grid columns={{ base: 1, md: 3 }} key={key}>
        <Stack gap={2}>
          <RevealImage
            src={mockImages.ring}
            alt="Illustrative line drawing of a ring"
            direction="up"
          />
          <span className="text-caption text-secondary">direction=&quot;up&quot; · cinematic</span>
        </Stack>
        <Stack gap={2}>
          <RevealImage
            src={mockImages.necklace}
            alt="Illustrative line drawing of a necklace"
            direction="left"
            duration="editorial"
            delay={150}
          />
          <span className="text-caption text-secondary">
            direction=&quot;left&quot; · editorial
          </span>
        </Stack>
        <Stack gap={2}>
          <RevealImage
            src={mockImages.earrings}
            alt="Illustrative line drawing of earrings"
            direction="down"
            scale={false}
            delay={300}
          />
          <span className="text-caption text-secondary">direction=&quot;down&quot; · no scale</span>
        </Stack>
      </Grid>
    </DsSection>
  );
}

export function Stagger() {
  const [key, replay] = useReplay();
  const [show, setShow] = useState(true);
  const [page, setPage] = useState(0);
  return (
    <DsSection
      id="stagger"
      number={24}
      title="Stagger and presence"
      intro="StaggerGroup coordinates child entrances; AnimatedPresence keeps an element mounted until its exit transition ends; PageTransition is a short enter-only fade."
      onReplay={replay}
      usage={[
        'Stagger product grids and feature lists. Delay = index × 80ms, capped at 640ms.',
        'PageTransition is enter-only so navigation is never delayed. Not applied to the storefront yet.',
      ]}
      a11y={['Content is present in the DOM before it animates; only its appearance is delayed.']}
    >
      <StaggerGroup
        key={key}
        as="ul"
        itemAs="li"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(10rem, 100%), 1fr))',
          gap: 'var(--space-4)',
          listStyle: 'none',
          margin: 0,
          padding: 0,
        }}
      >
        {[...mockProducts, ...mockProducts].map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            style={{
              background: 'var(--color-sand)',
              padding: 'var(--space-4)',
              minBlockSize: '6rem',
            }}
            className="text-small"
          >
            {String(i + 1).padStart(2, '0')} · {product.name}
          </div>
        ))}
      </StaggerGroup>
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo label="AnimatedPresence (mount / unmount)">
          <Stack gap={4}>
            <Row>
              <Button variant="secondary" size="sm" onClick={() => setShow((s) => !s)}>
                {show ? 'Hide' : 'Show'}
              </Button>
            </Row>
            <div style={{ minBlockSize: '4rem' }}>
              <AnimatedPresence show={show} variant="rise">
                <p
                  className="text-small"
                  style={{ margin: 0, padding: 'var(--space-4)', background: 'var(--color-white)' }}
                >
                  Present. Unmounted after its exit transition ends.
                </p>
              </AnimatedPresence>
            </div>
          </Stack>
        </Demo>
        <Demo label="PageTransition (demo)">
          <Stack gap={4}>
            <Row>
              {['Rings', 'Necklaces', 'Earrings'].map((name, i) => (
                <Button
                  key={name}
                  variant={page === i ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={page === i}
                  onClick={() => setPage(i)}
                >
                  {name}
                </Button>
              ))}
            </Row>
            <PageTransition transitionKey={page}>
              <p className="text-h4" style={{ margin: 0 }}>
                {['Rings', 'Necklaces', 'Earrings'][page]}
              </p>
            </PageTransition>
          </Stack>
        </Demo>
      </Grid>
    </DsSection>
  );
}

export function Parallax() {
  return (
    <DsSection
      id="parallax"
      number={25}
      title="Editorial parallax"
      intro="A restrained vertical drift on native scroll. Scroll the page to see the image move within its frame."
      usage={[
        'Maximum one parallax element per viewport; strength 32–64px.',
        'Disabled below 768px by default, and always under reduced motion.',
        'Listens to scroll only while in view; work is batched per animation frame and writes one CSS variable.',
      ]}
      a11y={[
        'Vestibular safety: off under reduced motion; motion is subtle and tied to the user’s own scroll.',
      ]}
    >
      <EditorialParallax strength={56}>
        <img
          src={mockImages.editorialWide}
          alt="Illustrative line drawing of a ring, editorial crop"
          style={{
            display: 'block',
            inlineSize: '100%',
            aspectRatio: '16 / 9',
            objectFit: 'cover',
          }}
        />
      </EditorialParallax>
    </DsSection>
  );
}

const INVALID_SOURCES = {
  // Deliberately undecodable data URL: demonstrates the error path without a network 404.
  desktop: { mp4: 'data:video/mp4;base64,AAAAAA==' },
};

export function Video() {
  return (
    <DsSection
      id="video"
      number={26}
      title="Editorial video"
      intro="Native <video> with responsive sources, poster, muted inline autoplay and accessible controls. No footage is available yet, so every frame below is a clearly labelled test state; no video asset has been created."
      usage={[
        'Provide MP4 (H.264) plus optional WebM, desktop and mobile sets, and a poster for each.',
        'Only one source set is chosen at mount (mobile below 768px); the other is never downloaded.',
        'Muted, inline and looping by default; sound is opt-in via allowSound.',
        'Keep files short (≤ 15s), compressed and without essential information in the footage.',
      ]}
      a11y={[
        'Play/pause control is always available (WCAG 2.2.2); its label reflects the current state.',
        'Pauses off-screen and resumes only if the viewer had not paused it.',
        'Reduced motion: never autoplays; the poster is shown with a play button.',
        'Autoplay refusal or a load error falls back to the poster with an “unavailable” status.',
      ]}
    >
      <div className={styles.demoGridWide}>
        <Demo label="No sources supplied → poster fallback" test flush>
          <VideoSurface
            poster={mockImages.editorialWide}
            posterAlt=""
            label="Editorial video placeholder"
          />
        </Demo>
        <Demo label="Undecodable source → error state" test flush>
          <VideoSurface
            sources={INVALID_SOURCES}
            poster={mockImages.collectionHeirloom}
            label="Video with a failing source"
          />
        </Demo>
        <Demo label="Loading (simulated frame)" test flush>
          <VideoFrame
            status="loading"
            poster={mockImages.editorialWide}
            label="Loading state example"
          />
        </Demo>
        <Demo label="Paused / autoplay refused (simulated frame)" test flush>
          <VideoFrame
            status="paused"
            poster={mockImages.collectionHeirloom}
            label="Paused state example"
            controls={<IconButton icon={Play} label="Play video" variant="surface" />}
          />
        </Demo>
      </div>
      <pre className={styles.stateDump}>{`<VideoSurface
  sources={{ desktop: { mp4, webm }, mobile: { mp4, webm } }}
  poster={{ desktop, mobile }}
  ratio="16 / 9" objectPosition="50% 40%"
  allowSound={false} label="Atelier film" />`}</pre>
    </DsSection>
  );
}

export function AccessibilityMotion() {
  const motion = useMotionPreference();
  return (
    <DsSection
      id="accessibility"
      number={27}
      title="Accessibility and reduced motion"
      intro="Accessibility rules every component in this system follows."
      usage={[
        'Use the toolbar’s Motion switch to preview reduced motion without changing system settings.',
        'Every new component must ship with keyboard, screen-reader and reduced-motion behaviour documented here.',
      ]}
      a11y={[
        'Keyboard: every control reachable and operable; visible 2px focus ring; logical order.',
        'Targets ≥ 44 × 44px on touch; content reflows at 320px without horizontal scrolling.',
        'Colour: AA contrast for text and 3:1 for control boundaries; never colour alone.',
        'Motion: reduced-motion tokens are 0ms; parallax off; video never autoplays.',
      ]}
    >
      <pre
        className={styles.stateDump}
        data-testid="motion-state"
      >{`system prefers-reduced-motion: ${motion?.systemReduced ?? false}
in-page override: ${motion?.override ?? 'system'}
effective: ${motion?.reduced ? 'reduced' : 'full motion'}`}</pre>
      <Grid columns={{ base: 1, md: 2 }}>
        <Demo label="Focus ring on every surface">
          <Row>
            <Button variant="secondary">Tab to me</Button>
            <a href="#accessibility" className="text-small">
              Text link
            </a>
          </Row>
        </Demo>
        <Demo label="Focus ring on sand" tone="sand">
          <Row>
            <Button>Tab to me</Button>
          </Row>
        </Demo>
      </Grid>
    </DsSection>
  );
}
