import type { IconName } from './icons';

/** Where the home page's "coming soon" banner points. */
export const MOMENTS_LINK = { href: '/moments', text: 'See what’s coming' };

export interface MomentsStep {
  icon: IconName;
  title: string;
  text: string;
}

export interface MomentsPoint {
  title: string;
  text: string;
}

/**
 * How reviewing player and team moments is meant to work. Nothing here is built yet, so the page
 * must not promise a date or a price, and must not suggest the app stores anything about a child
 * today. The coach describes a player by what can be seen on the pitch, never by name.
 */
export const MOMENTS_STEPS: MomentsStep[] = [
  {
    icon: 'stadium',
    title: 'Add 1 to 3 short videos',
    text:
      'Each one about 20 to 35 seconds long, filmed on a phone or a club camera at a match ' +
      'or training game.',
  },
  {
    icon: 'speaking',
    title: 'Describe the moment',
    text:
      'In your own words, say what to look for. For one player, give their shirt number and kit ' +
      'colour, such as “number 7 in blue, wins the ball and scores”. There’s no need for their ' +
      'name. For the team, say what they did together, such as “we press high and win it back”.',
  },
  {
    icon: 'target',
    title: 'Say who it’s for',
    text: 'Feedback for one player, or a team moment to watch and talk about together.',
  },
  {
    icon: 'stopwatch',
    title: 'Wait for your video',
    text:
      'LuchoAI4Coaches finds the moments and makes your feedback video. When it’s ready, buy it ' +
      'and download it.',
  },
];

/** What the coach sorts out before adding a video. Everything after that is the app's job. */
export const CONSENT_NOTE = {
  lead: 'Always make sure you have consent',
  text:
    'from the parents or carers of the players in the footage, and from any club or brand it ' +
    'belongs to. LuchoAI4Coaches takes care of the rest: finding the key moments and making the ' +
    'video.',
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** The example feedback video the page shows. It has music and no voice-over. */
export const EXAMPLE_VIDEO = {
  src: `${BASE_PATH}/video/feedback-example.mp4`,
  poster: `${BASE_PATH}/video/feedback-example-poster.webp`,
  label: 'Example feedback video: two goals by one player, with feedback on each moment',
  length: '1:54',
  title: 'Feedback for one player, from two goals',
  text:
    'The player is marked in gold. The video pauses on each key moment to say what went well, ' +
    'what to try next time or what the team did together, then sums it all up. It has music and ' +
    'no voice-over: every note is on screen.',
  credit: 'Made with LuchoAI. Footage: EFA · Veo. Feedback is based only on this footage.',
};

/** What the analysis will and won't do, for coaches and parents. */
export const ANALYSIS_POINTS: MomentsPoint[] = [
  {
    title: 'Notes describe what happened.',
    text:
      'Each note says what the player or the team did in that moment. There are no scores, ' +
      'rankings or guesses about how good a child will be.',
  },
  {
    title: 'Strengths first, then one thing to try.',
    text:
      'The video starts from what went well, then gives an idea for next time, so it is ' +
      'something a child can be proud of and learn from.',
  },
  {
    title: 'Team moments are about the team.',
    text:
      'They show what the players did together, such as a press or a run of passes. They never ' +
      'single out a child for a mistake.',
  },
  {
    title: 'You check it before anyone sees it.',
    text: 'An AI can get things wrong. You read every note and can change or remove it.',
  },
];

/** How reviewing moments is planned to keep children safe. Each one must hold when it launches. */
export const SAFETY_POINTS: MomentsPoint[] = [
  {
    title: 'A parent or carer says yes first.',
    text:
      'No child’s footage is analysed without permission from their parent or carer. That goes ' +
      'for every child in a team moment too, and families decide who sees the video.',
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
      'LuchoAI4Coaches still has no place for a child’s name, photo or video. Before this ' +
      'launches, the privacy page will say exactly what it keeps, where and for how long.',
  },
];
