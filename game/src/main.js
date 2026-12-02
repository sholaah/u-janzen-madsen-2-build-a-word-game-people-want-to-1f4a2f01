// Boot for Pasar Kata: read ?seed= (default 1) and ?shot=start|play|dayend|end
// from the URL, build a fresh game, stage the screenshot scene when asked,
// then hand the screen to the renderer and the controls to the input layer.
// The game is fully deterministic for a fixed seed.
import { newGame } from './engine.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const state = newGame(seed);
if (shot) stageShot(state, shot);
bindInput(state);
render(state);
