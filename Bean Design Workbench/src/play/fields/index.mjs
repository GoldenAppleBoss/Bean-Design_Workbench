// One module per game. engine.mjs and physics.mjs call these hooks and never
// test a game name. An absent hook or setting means the game does not need it.
import * as crystal from "./crystal.mjs";
import * as beforecore from "./beforecore.mjs";
import * as heist from "./heist.mjs";
import * as reef from "./reef.mjs";
import * as rebuilt from "./rebuilt.mjs";
export const fields = { crystal, beforecore, heist, reef, rebuilt };
export const games = Object.fromEntries(
  Object.entries(fields).map(([key, field]) => [key, field.spec]),
);
