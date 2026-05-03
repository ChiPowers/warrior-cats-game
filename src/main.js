import './style.css';
import { GameApp } from './core/GameApp.js';
import { MenuScene } from './scenes/MenuScene.js';

const app = new GameApp();
app.setScene(new MenuScene());
