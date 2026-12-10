import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  EditorialParallax,
  FadeIn,
  MotionProvider,
  RevealImage,
  RevealText,
  StaggerGroup,
  useMotionPreference,
} from '../components/motion';

import { observers, setMediaQuery, triggerIntersection } from './browserMocks.js';

const REDUCED = '(prefers-reduced-motion: reduce)';

describe('RevealText', () => {
  it('keeps each authored line as real text and reveals once in view', () => {
    render(<RevealText as="h2" lines={['Light, held', 'in gold.']} />);
    const heading = screen.getByRole('heading', { name: 'Light, held in gold.' });
    expect(heading).toHaveAttribute('data-revealed', 'false');
    triggerIntersection(true);
    expect(heading).toHaveAttribute('data-revealed', 'true');
  });

  it('plays once: the observer disconnects and leaving the viewport does not hide it', () => {
    render(<RevealText lines={['Once']} />);
    expect(observers.size).toBe(1);
    triggerIntersection(true);
    expect(observers.size).toBe(0);
    triggerIntersection(false);
    expect(screen.getByText('Once').closest('[data-revealed]')).toHaveAttribute(
      'data-revealed',
      'true',
    );
  });

  it('renders the final state immediately under reduced motion, without observing', () => {
    setMediaQuery(REDUCED, true);
    render(<RevealText lines={['Calm']} />);
    expect(screen.getByText('Calm').closest('[data-revealed]')).toHaveAttribute(
      'data-revealed',
      'true',
    );
    expect(observers.size).toBe(0);
  });

  it('cleans up its observer on unmount', () => {
    const { unmount } = render(<FadeIn>Hello</FadeIn>);
    expect(observers.size).toBe(1);
    unmount();
    expect(observers.size).toBe(0);
  });
});

describe('RevealImage and StaggerGroup', () => {
  it('reveal image keeps alt text and a fixed ratio', () => {
    render(<RevealImage src="/x.svg" alt="A ring" ratio="4 / 5" />);
    const img = screen.getByRole('img', { name: 'A ring' });
    expect(img.closest('figure')).toHaveStyle({ aspectRatio: '4 / 5' });
  });

  it('stagger assigns increasing indices to children', () => {
    const { container } = render(
      <StaggerGroup>
        <span>a</span>
        <span>b</span>
        <span>c</span>
      </StaggerGroup>,
    );
    const items = container.firstChild.children;
    expect([...items].map((el) => el.style.getPropertyValue('--stagger-index'))).toEqual([
      '0',
      '1',
      '2',
    ]);
  });
});

describe('MotionProvider', () => {
  function Toggle() {
    const motion = useMotionPreference();
    return (
      <button type="button" onClick={() => motion.setOverride('reduced')}>
        {motion.reduced ? 'reduced' : 'full'}
      </button>
    );
  }

  it('in-app override reduces motion and mirrors it to html[data-motion]', async () => {
    render(
      <MotionProvider>
        <Toggle />
        <RevealText lines={['Text']} />
      </MotionProvider>,
    );
    expect(screen.getByRole('button')).toHaveTextContent('full');
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('reduced');
    expect(document.documentElement).toHaveAttribute('data-motion', 'reduced');
    expect(screen.getByText('Text').closest('[data-revealed]')).toHaveAttribute(
      'data-revealed',
      'true',
    );
  });

  it('system preference always wins', () => {
    setMediaQuery(REDUCED, true);
    render(
      <MotionProvider>
        <Toggle />
      </MotionProvider>,
    );
    expect(screen.getByRole('button')).toHaveTextContent('reduced');
  });
});

describe('EditorialParallax', () => {
  it('is disabled under reduced motion and on mobile by default', () => {
    setMediaQuery(REDUCED, true);
    const { container, unmount } = render(<EditorialParallax>img</EditorialParallax>);
    expect(container.firstChild).toHaveAttribute('data-parallax', 'off');
    unmount();

    setMediaQuery(REDUCED, false);
    setMediaQuery('(max-width: 767px)', true);
    const second = render(<EditorialParallax>img</EditorialParallax>);
    expect(second.container.firstChild).toHaveAttribute('data-parallax', 'off');
  });

  it('is enabled on desktop with full motion and removes listeners on unmount', () => {
    const { container, unmount } = render(<EditorialParallax>img</EditorialParallax>);
    expect(container.firstChild).toHaveAttribute('data-parallax', 'on');
    expect(observers.size).toBe(1);
    unmount();
    expect(observers.size).toBe(0);
  });
});
