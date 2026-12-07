// The screenshot scenes behind ?shot=start|play|end. Each one stages the real
// game state — the same flags, items and dialogue a player would have at that
// moment — so the frame is what a short game really looks like, and the same
// seed always gives the same frame. The play scene is staged mid-puzzle: the
// keeper by the lamp, two objects in his pockets, the gull mid-sentence, and
// every hotspot labelled, so one frame shows the whole game.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const PIPPIN_PLAY_LINES = [
  'Kraw! Three nights dark, keeper. Three! My nest is cold and the ships are gone.',
  'I saw where the little brass key went. But a gull does not work on an empty stomach...',
];

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best time to show.
 */
export function stageShot(name, world) {
  const S = world.state;
  world.reset();
  if (name === 'play') {
    // Mid-game, honestly staged: the keeper has the fish and the oil can, the
    // gull is talking, the lamp hatch is still locked.
    S.flags.tookFish = true;
    S.flags.tookOil = true;
    S.inventory = ['fish', 'oilcan'];
    S.px = 500;
    S.dir = 1;
    S.dialogue = { speaker: 'Pippin', lines: PIPPIN_PLAY_LINES, index: 0 };
    S.showLabels = true;
    return { screen: SCREEN_PLAY, bestSeconds: null };
  }
  if (name === 'end') {
    // The lamp is lit: every puzzle solved, the beam sweeping, the keeper home.
    S.flags = {
      tookFish: true, fedGull: true, tookKey: true, hatchOpen: true,
      tookOil: true, lampOiled: true, tookMatches: true, lampLit: true,
    };
    S.inventory = ['brasskey'];
    S.solved = 3;
    S.won = true;
    S.playSeconds = 247;
    S.px = 640;
    S.dir = 1;
    return { screen: SCREEN_OVER, bestSeconds: 247 };
  }
  // start: the title screen over the lamp room, lamp dark.
  return { screen: SCREEN_TITLE, bestSeconds: null };
}
