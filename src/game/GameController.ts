import Phaser from 'phaser';
import { saveLanguage } from '../i18n';
import { audioFX } from './AudioFX';
import { DEFAULT_ASTEROID_COUNT } from './constants';
import { SpaceWarScene } from './PhaserScene';
import { SpaceWarSimulation } from './Simulation';
import {
  BuildingType,
  DragToolMode,
  GameConfig,
  HudSnapshot,
  Language,
} from './types';

export class GameController {
  public sim: SpaceWarSimulation;
  public scene: SpaceWarScene;
  private game: Phaser.Game;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    this.onHudUpdate = onHudUpdate;
    this.sim = new SpaceWarSimulation({
      planetCount: 5,
      difficulty: 'tactique',
      asteroidCount: DEFAULT_ASTEROID_COUNT,
    });
    audioFX.setMusicAllowed(false);
    this.scene = new SpaceWarScene(this.sim, onHudUpdate);

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: container.clientWidth || window.innerWidth,
      height: container.clientHeight || window.innerHeight,
      backgroundColor: '#050814',
      antialias: true,
      input: {
        activePointers: 3,
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [this.scene],
    });
  }

  public startNewGame(config: GameConfig, startPaused = false) {
    audioFX.setMusicAllowed(true);
    this.sim.resetWorld(config, startPaused ? 'PAUSED' : 'PLAYING');
    if (startPaused && this.sim.selectedPlanetId) {
      this.scene.focusPlanet(this.sim.selectedPlanetId);
    } else {
      this.scene.resetCameraToOverview();
    }
    this.emitHud();
  }

  public setLanguage(lang: Language) {
    saveLanguage(lang);
    this.sim.setLanguage(lang);
    this.emitHud();
  }

  public returnToTitle(config?: GameConfig) {
    audioFX.setMusicAllowed(false);
    this.sim.resetWorld(config ?? this.sim.config, 'TITLE_MENU');
    this.scene.resetCameraToOverview();
    this.emitHud();
  }

  public togglePause() {
    if (this.sim.mode === 'PLAYING') {
      this.sim.mode = 'PAUSED';
    } else if (this.sim.mode === 'PAUSED') {
      this.sim.mode = 'PLAYING';
    }
    this.emitHud();
  }

  public setPaused(paused: boolean) {
    if (paused && this.sim.mode === 'PLAYING') {
      this.sim.mode = 'PAUSED';
      this.emitHud();
    } else if (!paused && this.sim.mode === 'PAUSED') {
      this.sim.mode = 'PLAYING';
      this.emitHud();
    }
  }

  public toggleSpeed() {
    this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
    this.emitHud();
  }

  public setDragToolMode(mode: DragToolMode) {
    this.sim.dragToolMode = mode;
    this.emitHud();
  }

  public selectAndFocusPlanet(planetId: string) {
    this.sim.selectedPlanetId = planetId;
    this.scene.focusPlanet(planetId);
    this.emitHud();
  }

  public setNRatio(planetId: string, n: number) {
    this.sim.setPlanetNRatio(planetId, n);
    this.emitHud();
  }

  public buyBuilding(planetId: string, type: BuildingType) {
    const res = this.sim.buyBuilding(planetId, type);
    this.emitHud();
    return res;
  }

  public sellBuilding(planetId: string, type: BuildingType) {
    this.sim.sellBuilding(planetId, type);
    this.emitHud();
  }

  public launchAllMissiles(planetId: string) {
    this.sim.launchAllMissilesOnPlanet(planetId);
    this.emitHud();
  }

  public buyPlanetShield(planetId: string) {
    this.sim.buyPlanetShield(planetId);
    this.emitHud();
  }

  public triggerDeathStarCharge(shipId: string) {
    this.sim.triggerDeathStarCharge(shipId);
    this.emitHud();
  }

  public deployDeathStarHangar(shipId: string) {
    this.sim.deployDeathStarHangar(shipId);
    this.emitHud();
  }

  public deployAllHangars(planetId: string) {
    this.sim.deployAllHangarsOnPlanet(planetId);
    this.emitHud();
  }

  public clearShipSelection() {
    this.sim.clearShipSelection();
    this.emitHud();
  }

  public zoomBy(delta: number) {
    this.scene.adjustZoom(delta);
  }

  public resetOverview() {
    this.scene.resetCameraToOverview();
  }

  private emitHud() {
    this.onHudUpdate(this.sim.getHudSnapshot());
  }

  public destroy() {
    this.game.destroy(true);
  }
}
