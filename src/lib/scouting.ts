import type { IconName } from './icons';

/** Where the home page's "coming soon" banner points. */
export const SCOUTING_LINK = { href: '/scouting', text: 'See what’s coming' };

export interface ScoutingStep {
  icon: IconName;
  title: string;
  text: string;
}

export interface ScoutingPoint {
  title: string;
  text: string;
}

/**
 * How scouting videos are meant to work. Nothing here is built yet, so the page must not promise
 * a date or a price, and must not suggest the app stores anything about a child today.
 */
export const SCOUTING_STEPS: ScoutingStep[] = [
  {
    icon: 'stadium',
    title: 'Add a match clip',
    text:
      'Footage of a match, training game or trial, from a phone or a club camera. Use footage ' +
      'you and your club are allowed to share.',
  },
  {
    icon: 'target',
    title: 'Mark the player',
    text: 'Tap the player once. A gold marker follows them through the clip.',
  },
  {
    icon: 'eyes',
    title: 'See their key moments',
    text:
      'The AI picks out what they did, such as receiving under pressure, turning a defender or ' +
      'a shot, and pauses on each one with a short note in plain words.',
  },
  {
    icon: 'medal',
    title: 'Share a scouting video',
    text:
      'A short video of those moments with a summary at the end, ready for the family to keep ' +
      'or send to a club or trial.',
  },
];

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** The example scouting video the page shows. It has music and no voice-over. */
export const EXAMPLE_VIDEO = {
  src: `${BASE_PATH}/video/scouting-example.mp4`,
  poster: `${BASE_PATH}/video/scouting-example-poster.webp`,
  label: 'Example scouting video: two goals by one player, with a note on each moment',
  length: '1:54',
  title: 'Two goals, from the build-up to the finish',
  text:
    'The player is marked in gold. The video pauses on each key moment with a short note, ' +
    'then sums up what the two goals show. It has music and no voice-over: every note is on ' +
    'screen.',
  credit: 'Made with LuchoAI. Footage: EFA · Veo. Notes describe only what this footage shows.',
};

/** What the analysis will and won't do, for coaches and parents. */
export const ANALYSIS_POINTS: ScoutingPoint[] = [
  {
    title: 'Notes describe what happened.',
    text:
      'Each note says what the player did in that moment. There are no scores, rankings or ' +
      'guesses about how good a child will be.',
  },
  {
    title: 'Strengths first.',
    text:
      'The video shows what a player does well, so it is something a child can be proud of and ' +
      'learn from.',
  },
  {
    title: 'You check it before anyone sees it.',
    text: 'An AI can get things wrong. You read every note and can change or remove it.',
  },
];

/** How scouting is planned to keep children safe. Each one must hold when it launches. */
export const SAFETY_POINTS: ScoutingPoint[] = [
  {
    title: 'A parent or carer says yes first.',
    text:
      'No child’s footage is analysed without permission from their parent or carer, and the ' +
      'family decides who sees the video.',
  },
  {
    title: 'Your club’s rules come first.',
    text:
      'Follow your club’s safeguarding and filming policy. If you are not sure a clip can be ' +
      'used, ask your club’s welfare officer.',
  },
  {
    title: 'Nothing changes today.',
    text:
      'LuchoAI4Coaches still has no place for a child’s name, photo or video. Before scouting ' +
      'launches, the privacy page will say exactly what it keeps, where and for how long.',
  },
];
