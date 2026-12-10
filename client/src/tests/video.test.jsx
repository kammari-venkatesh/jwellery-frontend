import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { VideoSurface } from '../components/media';

import { media, setMediaQuery, triggerIntersection } from './browserMocks.js';

const SOURCES = {
  desktop: { mp4: '/desktop.mp4', webm: '/desktop.webm' },
  mobile: { mp4: '/mobile.mp4' },
};

function getVideo(container) {
  return container.querySelector('video');
}

describe('VideoSurface', () => {
  it('without sources shows the poster and an unavailable status, never a video element', () => {
    const { container } = render(<VideoSurface poster="/poster.svg" label="Film" />);
    expect(getVideo(container)).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', '/poster.svg');
    expect(screen.getByRole('status')).toHaveTextContent('Video unavailable');
  });

  it('is muted, inline and loops; loads only the desktop set on desktop', () => {
    const { container } = render(<VideoSurface sources={SOURCES} poster="/p.svg" />);
    const video = getVideo(container);
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('playsinline');
    expect(video.loop).toBe(true);
    const sources = [...video.querySelectorAll('source')].map((s) => s.getAttribute('src'));
    expect(sources).toEqual(['/desktop.webm', '/desktop.mp4']);
  });

  it('loads only the mobile set below 768px', () => {
    setMediaQuery('(max-width: 767px)', true);
    const { container } = render(<VideoSurface sources={SOURCES} />);
    const sources = [...getVideo(container).querySelectorAll('source')].map((s) =>
      s.getAttribute('src'),
    );
    expect(sources).toEqual(['/mobile.mp4']);
  });

  it('has an accessible play/pause control that reflects state', async () => {
    const user = userEvent.setup();
    const { container } = render(<VideoSurface sources={SOURCES} label="Atelier film" />);
    expect(screen.getByRole('group', { name: 'Atelier film' })).toBeInTheDocument();
    triggerIntersection(true);
    expect(screen.getByRole('button', { name: 'Pause video' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause video' }));
    expect(getVideo(container).paused).toBe(true);
    expect(screen.getByRole('button', { name: 'Play video' })).toBeInTheDocument();
  });

  it('pauses off-screen and keeps a manual pause when scrolled back', async () => {
    const user = userEvent.setup();
    const { container } = render(<VideoSurface sources={SOURCES} />);
    const video = getVideo(container);
    triggerIntersection(true);
    expect(video.paused).toBe(false);

    triggerIntersection(false);
    expect(video.paused).toBe(true);
    triggerIntersection(true);
    expect(video.paused).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Pause video' }));
    triggerIntersection(false);
    triggerIntersection(true);
    expect(video.paused).toBe(true);
  });

  it('handles autoplay refusal by staying paused with a play button', async () => {
    media.playResult = 'reject';
    render(<VideoSurface sources={SOURCES} />);
    triggerIntersection(true);
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'Play video' })).toBeInTheDocument();
  });

  it('never autoplays under reduced motion', () => {
    setMediaQuery('(prefers-reduced-motion: reduce)', true);
    const { container } = render(<VideoSurface sources={SOURCES} />);
    const video = getVideo(container);
    expect(video.autoplay).toBe(false);
    triggerIntersection(true);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it('shows the poster with an unavailable status when the last source fails', () => {
    const { container } = render(<VideoSurface sources={SOURCES} poster="/p.svg" />);
    const sources = getVideo(container).querySelectorAll('source');
    act(() => {
      sources[sources.length - 1].dispatchEvent(new Event('error'));
    });
    expect(screen.getByRole('status')).toHaveTextContent('Video unavailable');
    expect(screen.queryByRole('button', { name: /video/i })).not.toBeInTheDocument();
  });

  it('offers an opt-in sound toggle', async () => {
    const { container } = render(<VideoSurface sources={SOURCES} allowSound />);
    await userEvent.click(screen.getByRole('button', { name: 'Unmute video' }));
    expect(getVideo(container).muted).toBe(false);
    expect(screen.getByRole('button', { name: 'Mute video' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
