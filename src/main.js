import './styles/main.css';
import { GameEngine } from './core/gameEngine.js';
import { loadGiftConfig } from './core/giftConfig.js';
import { createBrowserStorage } from './core/storage.js';
import { AppView } from './ui/appView.js';

const rootEl = document.getElementById('app');
const storage = createBrowserStorage();
const engine = new GameEngine({ storage });
const giftConfig = loadGiftConfig(window.location.search, storage);

const view = new AppView({
  rootEl,
  engine,
  giftConfig,
});

view.mount();
