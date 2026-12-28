import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import MomentsPage from '@/app/moments/page';
import HomePage from '@/app/page';
import {
  ANALYSIS_POINTS,
  CONSENT_NOTE,
  SAFETY_POINTS,
  EXAMPLE_VIDEO,
  MOMENTS_LINK,
  MOMENTS_STEPS,
} from '@/lib/moments';

jest.mock('next/navigation', () => ({
  usePathname: () => '/moments',
}));

describe('player and team moments, coming soon', () => {
  it('is announced on the home page, linking to its page', () => {
    render(<HomePage />);
    const banner = screen.getByRole('region', { name: 'Review player and team moments' });
    expect(within(banner).getByText('Coming soon')).toBeInTheDocument();
    expect(within(banner).getByRole('link', { name: /See what’s coming/ })).toHaveAttribute(
      'href',
      MOMENTS_LINK.href,
    );
    expect(MOMENTS_LINK.href).toBe('/moments');
  });

  it('says it is coming soon, with nothing to sign up for yet', () => {
    render(<MomentsPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Review player and team moments' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button')).not.toHaveTextContent(/sign up|join|notify/i);
  });

  it('explains the four steps, in order', () => {
    render(<MomentsPage />);
    const steps = within(screen.getByRole('region', { name: 'How it will work' }));
    expect(steps.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      MOMENTS_STEPS.map((s) => s.title),
    );
  });

  it('asks for short clips, what to look for and who the feedback is for', () => {
    const [clips, moment, audience, video] = MOMENTS_STEPS;
    expect(`${clips.title} ${clips.text}`).toMatch(/1 to 3 short videos.*20 to 35 seconds/);
    expect(moment.text).toMatch(/shirt number/);
    expect(moment.text).toMatch(/For the team/);
    expect(audience.text).toMatch(/Feedback for one player/);
    expect(audience.text).toMatch(/team moment/);
    expect(video.text).toMatch(/When it’s ready, buy it and download it/);
  });

  it('spots the player by what can be seen, never by their name', () => {
    const player = MOMENTS_STEPS.find((s) => s.title === 'Describe the moment');
    expect(player?.text).toMatch(/There’s no need for their name/);
  });

  it('ends the steps with consent from the family and the footage’s owner', () => {
    render(<MomentsPage />);
    const steps = screen.getByRole('region', { name: 'How it will work' });
    const lead = within(steps).getByText('Always make sure you have consent');
    expect(lead.tagName).toBe('STRONG');
    const note = lead.closest('p');
    expect(note?.closest('li')).toBeNull();
    expect(note).toHaveTextContent(/parents or carers of the players in the footage/);
    expect(note).toHaveTextContent(/any club or brand/);
    expect(note).toHaveTextContent(/LuchoAI4Coaches takes care of the rest/);
  });

  it('shows the example video, loading nothing until it is played', () => {
    render(<MomentsPage />);
    const example = within(screen.getByRole('region', { name: 'See an example' }));
    const video = example.getByLabelText(EXAMPLE_VIDEO.label) as HTMLVideoElement;
    expect(video.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('src', '/video/feedback-example.mp4');
    expect(video).toHaveAttribute('poster', '/video/feedback-example-poster.webp');
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).toHaveAttribute('controls');
    expect(video).not.toHaveAttribute('autoplay');
    expect(example.getByText(/Footage: EFA · Veo/)).toBeInTheDocument();
    expect(example.getByText(/no voice-over: every note is on screen/)).toBeInTheDocument();
  });

  it('serves the example video and its poster from this site', () => {
    for (const file of [EXAMPLE_VIDEO.src, EXAMPLE_VIDEO.poster]) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', file))).toBe(true);
    }
  });

  it('puts children’s safety and the family’s permission first', () => {
    render(<MomentsPage />);
    const safety = screen.getByRole('region', { name: 'Children’s safety comes first' });
    expect(safety).toHaveTextContent(/permission from their parent or carer/);
    expect(safety).toHaveTextContent(/welfare officer/);
    expect(safety).toHaveTextContent(/still has no place for a child’s name, photo or video/);
  });

  it('offers feedback, never scouting', () => {
    const { container } = render(<MomentsPage />);
    expect(container).not.toHaveTextContent(/scout|trial/i);
    expect(JSON.stringify(EXAMPLE_VIDEO)).not.toMatch(/scout/i);
  });

  it('never names a price or a launch date, and never rates a child', () => {
    const text = JSON.stringify([
      MOMENTS_STEPS, CONSENT_NOTE, EXAMPLE_VIDEO, ANALYSIS_POINTS, SAFETY_POINTS,
    ]);
    expect(text).not.toMatch(/[$£€]\s?\d|per month|\/mo\b/i);
    expect(text).not.toMatch(/\b20\d\d\b|january|february|march|april|june|july|august/i);
    expect(text).toMatch(/no scores, rankings or guesses/);
  });
});
