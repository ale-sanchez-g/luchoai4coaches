import fs from 'fs';
import path from 'path';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import ScoutingPage from '@/app/scouting/page';
import HomePage from '@/app/page';
import {
  ANALYSIS_POINTS,
  CONSENT_NOTE,
  SAFETY_POINTS,
  EXAMPLE_VIDEO,
  SCOUTING_LINK,
  SCOUTING_STEPS,
} from '@/lib/scouting';

jest.mock('next/navigation', () => ({
  usePathname: () => '/scouting',
}));

describe('scouting videos, coming soon', () => {
  it('is announced on the home page, linking to its page', () => {
    render(<HomePage />);
    const banner = screen.getByRole('region', { name: 'Scouting videos for your players' });
    expect(within(banner).getByText('Coming soon')).toBeInTheDocument();
    expect(within(banner).getByRole('link', { name: /See what’s coming/ })).toHaveAttribute(
      'href',
      SCOUTING_LINK.href,
    );
    expect(SCOUTING_LINK.href).toBe('/scouting');
  });

  it('says it is coming soon, with nothing to sign up for yet', () => {
    render(<ScoutingPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Scouting videos for your players' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button')).not.toHaveTextContent(/sign up|join|notify/i);
  });

  it('explains the four steps, in order', () => {
    render(<ScoutingPage />);
    const steps = within(screen.getByRole('region', { name: 'How it will work' }));
    expect(steps.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      SCOUTING_STEPS.map((s) => s.title),
    );
  });

  it('asks for short clips, how to spot the player and what the video is for', () => {
    const [clips, player, purpose, video] = SCOUTING_STEPS;
    expect(`${clips.title} ${clips.text}`).toMatch(/1 to 3 short videos.*20 to 35 seconds/);
    expect(player.text).toMatch(/shirt number/);
    expect(player.text).toMatch(/key moments/);
    expect(purpose.text).toMatch(/Personal highlights/);
    expect(purpose.text).not.toMatch(/LinkedIn/);
    expect(purpose.text).toMatch(/scouting notes/);
    expect(video.text).toMatch(/When it’s ready, buy it and download it/);
  });

  it('spots the player by what can be seen, never by their name', () => {
    const player = SCOUTING_STEPS.find((s) => s.title === 'Describe the player');
    expect(player?.text).toMatch(/There’s no need for their name/);
  });

  it('ends the steps with consent from the family and the footage’s owner', () => {
    render(<ScoutingPage />);
    const steps = screen.getByRole('region', { name: 'How it will work' });
    const lead = within(steps).getByText('Always make sure you have consent');
    expect(lead.tagName).toBe('STRONG');
    const note = lead.closest('p');
    expect(note?.closest('li')).toBeNull();
    expect(note).toHaveTextContent(/the player’s parents or carers, and from any club or brand/);
    expect(note).toHaveTextContent(/LuchoAI4Coaches takes care of the rest/);
  });

  it('shows the example video, loading nothing until it is played', () => {
    render(<ScoutingPage />);
    const example = within(screen.getByRole('region', { name: 'See an example' }));
    const video = example.getByLabelText(EXAMPLE_VIDEO.label) as HTMLVideoElement;
    expect(video.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('src', '/video/scouting-example.mp4');
    expect(video).toHaveAttribute('poster', '/video/scouting-example-poster.webp');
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
    render(<ScoutingPage />);
    const safety = screen.getByRole('region', { name: 'Children’s safety comes first' });
    expect(safety).toHaveTextContent(/permission from their parent or carer/);
    expect(safety).toHaveTextContent(/welfare officer/);
    expect(safety).toHaveTextContent(/still has no place for a child’s name, photo or video/);
  });

  it('never names a price or a launch date, and never rates a child', () => {
    const text = JSON.stringify([
      SCOUTING_STEPS, CONSENT_NOTE, EXAMPLE_VIDEO, ANALYSIS_POINTS, SAFETY_POINTS,
    ]);
    expect(text).not.toMatch(/[$£€]\s?\d|per month|\/mo\b/i);
    expect(text).not.toMatch(/\b20\d\d\b|january|february|march|april|june|july|august/i);
    expect(text).toMatch(/no scores, rankings or guesses/);
  });
});
