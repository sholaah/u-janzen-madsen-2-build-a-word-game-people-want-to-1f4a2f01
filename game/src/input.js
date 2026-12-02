// Controls for Pasar Kata: mouse clicks (delegated from #app) and the keyboard.
// Typing a letter moves the first matching rack tile into the tray; Enter
// serves the word; Backspace takes the last letter back; Escape clears.
import {
  addToTray, removeFromTray, clearTray, shuffleRack, submitWord,
  buyLetter, sellLetter, useHint, startGame, nextDay, backToTitle,
} from './engine.js';
import { render } from './render.js';

/** Handle one button click inside #app. Returns true when the state changed. */
function handleAction(state, action, el) {
  switch (action) {
    case 'start':
      startGame(state);
      return true;
    case 'next-day':
      nextDay(state);
      return true;
    case 'restart':
      backToTitle(state);
      return true;
    case 'submit':
      submitWord(state);
      return true;
    case 'clear':
      clearTray(state);
      return true;
    case 'shuffle':
      shuffleRack(state);
      return true;
    case 'hint':
      useHint(state);
      return true;
    case 'sell-toggle':
      state.sellMode = !state.sellMode;
      return true;
    case 'buy':
      buyLetter(state, el.dataset.letter);
      return true;
    case 'tile': {
      const id = Number(el.dataset.id);
      if (el.dataset.where === 'rack') {
        if (state.sellMode) sellLetter(state, id);
        else addToTray(state, id);
      } else {
        removeFromTray(state, id);
      }
      return true;
    }
    default:
      return false;
  }
}

/** Wire clicks and keys to the game. Call once at boot. */
export function bindInput(state) {
  const app = document.getElementById('app');
  app.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    if (handleAction(state, el.dataset.action, el)) render(state);
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') {
      if ((event.key === 'Enter' || event.key === ' ') && state.screen === 'title') {
        startGame(state);
        render(state);
      }
      return;
    }
    const key = event.key.toUpperCase();
    if (key === 'ENTER') {
      submitWord(state);
      render(state);
    } else if (key === 'BACKSPACE') {
      if (state.tray.length > 0) {
        const tile = state.tray[state.tray.length - 1];
        removeFromTray(state, tile.id);
        render(state);
      }
      event.preventDefault();
    } else if (key === 'ESCAPE') {
      clearTray(state);
      render(state);
    } else if (/^[A-Z]$/.test(key)) {
      const tile = state.rack.find((t) => t.letter === key);
      if (tile) {
        addToTray(state, tile.id);
        render(state);
      }
    }
  });
}
