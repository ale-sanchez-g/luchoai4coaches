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
 * a date or a price, and must not suggest the app stores anything about a child today. The coach
 * describes the player by what can be seen on the pitch, never by name.
 */
export const SCOUTING_STEPS: ScoutingStep[] = [
  {
    icon: 'stadium',
    title: 'Add 1 to 3 short videos',
    text:
      'Each one about 20 to 35 seconds long, filmed on a phone or a club camera at a match, ' +
      'training game or trial.',
  },
  {
    icon: 'speaking',
    title: 'Describe the player',
    text:
      'In your own words, tell LuchoAI4Coaches how to spot the player: their shirt number, kit ' +
      'colour and the key moments to look for, such as “number 7 in blue, wins the ball and ' +
      'scores”. There’s no need for their name.',
  },
  {
    icon: 'target',
    title: 'Say what it’s for',
    text: 'A LinkedIn highlight to share, or scouting notes for a club or a trial.',
  },
  {
    icon: 'stopwatch',
    title: 'Wait for your video',
    text:
      'LuchoAI4Coaches finds the player and makes your video. When it’s ready, buy it and ' +
      'download it.',
  },
];

/** What the coach sorts out before adding a video. Everything after that is the app's job. */
export const CONSENT_NOTE = {
  lead: 'Always make sure you have consent',
  text:
    'from the player’s parents or carers, and from any club or brand the footage belongs to. ' +
    'LuchoAI4Coaches takes care of the rest: finding the player and their key moments, and ' +
    'making the video.',
};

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
