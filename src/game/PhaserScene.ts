import Phaser from 'phaser';
import { getTranslations } from '../i18n';
import {
  DEATH_STAR_CHARGE_DURATION,
  FACTIONS,
  FACTORY_CYCLE_DURATION,
  FIRST_ORBIT_RADIUS,
  MISSILE_FACTORY_CYCLE_DURATION,
  MISSILE_TYPES_BY_TIER,
  ORBIT_STEP,
  STAR_RADIUS,
} from './constants';
import { SpaceWarSimulation } from './Simulation';
import { ActiveMissile, HudSnapshot, NuclearEffect, Planet, Ship } from './types';

interface StarPoint {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
}

export class SpaceWarScene extends Phaser.Scene {
  public sim: SpaceWarSimulation;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private bgGraphics!: Phaser.GameObjects.Graphics;
  private worldGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private labelPool: Phaser.GameObjects.Text[] = [];
  private planetLabelMap: Map<string, Phaser.GameObjects.Text> = new Map();
  private buildingLabelPool: Phaser.GameObjects.Text[] = [];

  private stars: StarPoint[] = [];
  private hudEmitTimer = 0;

  // Camera & Input
  private heldKeys: Set<string> = new Set();
  private isDraggingBox = false;
  private boxStartScreen = { x: 0, y: 0 };
  private boxStartWorld = { x: 0, y: 0 };
  private boxCurrentWorld = { x: 0, y: 0 };

  private isPanning = false;
  private panLastScreen = { x: 0, y: 0 };
  private panMoved = false;

  private isPinching = false;
  private pinchCooldownUntil = 0;
  private lastPinchDist = 0;
  private lastPinchMid = { x: 0, y: 0 };

  private lastHangarClick = { id: '', time: 0 };
  private lastDeathStarClick = { id: '', time: 0 };

  constructor(
    sim: SpaceWarSimulation,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    super({ key: 'SpaceWarScene' });
    this.sim = sim;
    this.onHudUpdate = onHudUpdate;
  }

  public create() {
    this.cameras.main.setBackgroundColor('#050814');

    this.bgGraphics = this.add.graphics();
    this.worldGraphics = this.add.graphics();
    this.fxGraphics = this.add.graphics();

    // Generate procedural starfield
    this.stars = [];
    for (let i = 0; i < 380; i++) {
      this.stars.push({
        x: (Math.random() - 0.5) * 4400,
        y: (Math.random() - 0.5) * 4400,
        r: 0.7 + Math.random() * 1.7,
        alpha: 0.22 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.sim.onCameraShake = (intensity: number) => {
      this.cameras.main.shake(160, intensity);
    };
    this.sim.onSystemFlash = () => {
      this.cameras.main.flash(420, 255, 245, 195);
    };

    // Initial camera view
    this.resetCameraToOverview();

    // Disable browser context menu on canvas & bind multi-touch pinch
    this.game.canvas.addEventListener('contextmenu', this.handleContextMenu);
    this.game.canvas.addEventListener('touchstart', this.handleTouchStart, {
      passive: false,
    });
    this.game.canvas.addEventListener('touchmove', this.handleTouchMove, {
      passive: false,
    });
    this.game.canvas.addEventListener('touchend', this.handleTouchEnd);
    this.game.canvas.addEventListener('touchcancel', this.handleTouchEnd);

    // Pointer Events
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('pointerupoutside', this.handlePointerUp, this);
    this.input.on('pointercancel', this.handlePointerCancel, this);
    this.input.on('wheel', this.handleWheel, this);

    // Keyboard & global pointer/touch safety listeners
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('pointerup', this.handleWindowPointerUp);
    window.addEventListener('pointercancel', this.handleWindowPointerCancel);
    window.addEventListener('touchend', this.handleTouchEnd);
    window.addEventListener('touchcancel', this.handleTouchEnd);

    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.game.canvas.removeEventListener(
        'contextmenu',
        this.handleContextMenu
      );
      this.game.canvas.removeEventListener('touchstart', this.handleTouchStart);
      this.game.canvas.removeEventListener('touchmove', this.handleTouchMove);
      this.game.canvas.removeEventListener('touchend', this.handleTouchEnd);
      this.game.canvas.removeEventListener('touchcancel', this.handleTouchEnd);
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      window.removeEventListener('blur', this.handleWindowBlur);
      window.removeEventListener('pointerup', this.handleWindowPointerUp);
      window.removeEventListener('pointercancel', this.handleWindowPointerCancel);
      window.removeEventListener('touchend', this.handleTouchEnd);
      window.removeEventListener('touchcancel', this.handleTouchEnd);
    });

    this.onHudUpdate(this.sim.getHudSnapshot());
  }

  private getTouchCanvasPoint(touch: Touch): { x: number; y: number } {
    const rect = this.game.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? this.scale.width / rect.width : 1;
    const scaleY = rect.height > 0 ? this.scale.height / rect.height : 1;
    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY,
    };
  }

  private handleTouchStart = (e: TouchEvent) => {
    if (this.sim.mode !== 'PLAYING') {
      this.isPinching = false;
      return;
    }
    if (e.targetTouches.length >= 2) {
      e.preventDefault();
      this.isPinching = true;
      this.isPanning = false;
      this.isDraggingBox = false;
      this.panSource = null;
      this.activePointerId = null;
      const p1 = this.getTouchCanvasPoint(e.targetTouches[0]);
      const p2 = this.getTouchCanvasPoint(e.targetTouches[1]);
      this.lastPinchDist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      this.lastPinchMid = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2,
      };
    } else if (e.touches.length <= 1 && this.isPinching) {
      this.isPinching = false;
    }
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (this.sim.mode !== 'PLAYING') return;
    if (this.isPinching && e.targetTouches.length >= 2) {
      e.preventDefault();
      const p1 = this.getTouchCanvasPoint(e.targetTouches[0]);
      const p2 = this.getTouchCanvasPoint(e.targetTouches[1]);
      const newDist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const newMid = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2,
      };

      const cam = this.cameras.main;
      const before = cam.getWorldPoint(
        this.lastPinchMid.x,
        this.lastPinchMid.y
      );
      const factor = newDist / this.lastPinchDist;
      const newZoom = Phaser.Math.Clamp(cam.zoom * factor, 0.16, 2.2);
      cam.setZoom(newZoom);
      const after = cam.getWorldPoint(newMid.x, newMid.y);
      cam.scrollX += before.x - after.x;
      cam.scrollY += before.y - after.y;

      this.lastPinchDist = newDist;
      this.lastPinchMid = newMid;
    }
  };

  private handleTouchEnd = (e: TouchEvent) => {
    if (this.isPinching && (e.touches.length < 2 || e.targetTouches.length < 2)) {
      this.isPinching = false;
      this.isPanning = false;
      this.isDraggingBox = false;
      this.panSource = null;
      this.activePointerId = null;
      this.pinchCooldownUntil = performance.now() + 180;
    }
  };

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return;
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }
    const key = e.key.toLowerCase();
    this.heldKeys.add(key);

    if (this.sim.mode === 'PLAYING' || this.sim.mode === 'PAUSED') {
      if (key === ' ' || key === 'p') {
        e.preventDefault();
        this.sim.mode = this.sim.mode === 'PLAYING' ? 'PAUSED' : 'PLAYING';
        this.onHudUpdate(this.sim.getHudSnapshot());
      } else if (key === 'escape') {
        if (this.sim.selectedShipIds.size > 0) {
          this.sim.clearShipSelection();
        } else {
          this.sim.mode = this.sim.mode === 'PLAYING' ? 'PAUSED' : 'PLAYING';
        }
        this.onHudUpdate(this.sim.getHudSnapshot());
      } else if (key === 'v') {
        this.sim.dragToolMode = 'SELECT';
        this.onHudUpdate(this.sim.getHudSnapshot());
      } else if (key === 'm') {
        this.sim.dragToolMode = 'PAN';
        this.onHudUpdate(this.sim.getHudSnapshot());
      } else if (key === 'tab') {
        e.preventDefault();
        this.sim.dragToolMode =
          this.sim.dragToolMode === 'SELECT' ? 'PAN' : 'SELECT';
        this.onHudUpdate(this.sim.getHudSnapshot());
      } else if (key === 'h') {
        const home = this.sim.planets.find((p) => p.ownerId === 'PLAYER');
        if (home) {
          this.focusPlanet(home.id);
        } else {
          const firstShip = this.sim.spaceShips.find(
            (s) => s.ownerId === 'PLAYER'
          );
          if (firstShip) {
            this.cameras.main.pan(
              firstShip.x,
              firstShip.y,
              260,
              'Cubic.easeOut'
            );
          }
        }
      } else if (key === '0') {
        this.resetCameraToOverview();
      } else if (key >= '1' && key <= '6') {
        const idx = parseInt(key, 10) - 1;
        const planet = this.sim.planets[idx];
        if (planet) {
          this.sim.selectedPlanetId = planet.id;
          this.focusPlanet(planet.id);
          this.onHudUpdate(this.sim.getHudSnapshot());
        }
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.key.toLowerCase());
  };

  private handleWindowBlur = () => {
    this.heldKeys.clear();
    this.isDraggingBox = false;
    this.isPanning = false;
    this.isPinching = false;
    this.panSource = null;
    this.activePointerId = null;
    this.game.canvas.style.cursor = 'default';
  };

  private handleWindowPointerCancel = () => {
    this.isDraggingBox = false;
    this.isPanning = false;
    this.isPinching = false;
    this.panSource = null;
    this.activePointerId = null;
    this.game.canvas.style.cursor = 'default';
  };

  private handleWindowPointerUp = (e: PointerEvent) => {
    if (e.target === this.game.canvas) return;
    if (this.isDraggingBox) {
      const minX = Math.min(this.boxStartWorld.x, this.boxCurrentWorld.x);
      const maxX = Math.max(this.boxStartWorld.x, this.boxCurrentWorld.x);
      const minY = Math.min(this.boxStartWorld.y, this.boxCurrentWorld.y);
      const maxY = Math.max(this.boxStartWorld.y, this.boxCurrentWorld.y);
      this.sim.selectShipsInWorldRect(minX, minY, maxX, maxY, e.shiftKey);
      this.onHudUpdate(this.sim.getHudSnapshot());
    }
    this.isDraggingBox = false;
    this.isPanning = false;
    this.isPinching = false;
    this.panSource = null;
    this.activePointerId = null;
    this.game.canvas.style.cursor = 'default';
  };

  public resetCameraToOverview() {
    const cam = this.cameras.main;
    cam.centerOn(0, 0);
    const minDim = Math.min(this.scale.width || 1280, this.scale.height || 800);
    const targetSpan =
      2 *
      (FIRST_ORBIT_RADIUS +
        Math.max(1, this.sim.planets.length - 1) * ORBIT_STEP +
        180);
    const zoom = Phaser.Math.Clamp(minDim / targetSpan, 0.14, 0.72);
    cam.setZoom(zoom);
  }

  public focusPlanet(planetId: string) {
    const p = this.sim.planets.find((pl) => pl.id === planetId);
    if (!p) return;
    const cam = this.cameras.main;
    cam.pan(p.x, p.y, 260, 'Cubic.easeOut');
    if (cam.zoom < 0.75) {
      cam.zoomTo(0.92, 260, 'Cubic.easeOut');
    }
  }

  public adjustZoom(delta: number) {
    const cam = this.cameras.main;
    cam.setZoom(Phaser.Math.Clamp(cam.zoom + delta, 0.16, 2.2));
  }

  private handleWheel = (
    pointer: Phaser.Input.Pointer,
    _gameObjects: unknown[],
    _deltaX: number,
    deltaY: number
  ) => {
    if (this.sim.mode === 'TITLE_MENU') return;
    const cam = this.cameras.main;
    const before = cam.getWorldPoint(pointer.x, pointer.y);
    const factor = deltaY > 0 ? 0.9 : 1.11;
    const newZoom = Phaser.Math.Clamp(cam.zoom * factor, 0.16, 2.2);
    cam.setZoom(newZoom);
    const after = cam.getWorldPoint(pointer.x, pointer.y);
    cam.scrollX += before.x - after.x;
    cam.scrollY += before.y - after.y;
  };

  private panSource: 'left' | 'other' | null = null;
  private panTotalDist = 0;
  private activePointerId: number | null = null;

  private handlePointerCancel = (pointer: Phaser.Input.Pointer) => {
    if (this.activePointerId === null || pointer.id === this.activePointerId) {
      this.isDraggingBox = false;
      this.isPanning = false;
      this.panSource = null;
      this.activePointerId = null;
    }
    this.isPinching = false;
    this.game.canvas.style.cursor = 'default';
  };

  private handlePointerDown = (pointer: Phaser.Input.Pointer) => {
    if (this.sim.mode !== 'PLAYING') return;

    // Self-heal if pinch state lingered after an interrupted touch/DOM change
    if (this.isPinching) {
      const ev = pointer.event as TouchEvent | MouseEvent | undefined;
      const touchCount =
        ev && 'touches' in ev ? ev.touches.length : 0;
      if (!pointer.wasTouch || touchCount < 2) {
        this.isPinching = false;
        this.pinchCooldownUntil = 0;
      } else {
        return;
      }
    }
    if (performance.now() < this.pinchCooldownUntil) return;

    if (!pointer.wasTouch && (pointer.rightButtonDown() || pointer.middleButtonDown())) {
      this.isPanning = true;
      this.panSource = 'other';
      this.panMoved = false;
      this.panTotalDist = 0;
      this.activePointerId = pointer.id;
      this.panLastScreen = { x: pointer.x, y: pointer.y };
      this.game.canvas.style.cursor = 'grabbing';
      return;
    }

    if (pointer.wasTouch || pointer.leftButtonDown()) {
      const shift = Boolean(pointer.event?.shiftKey);
      const altOrCtrl = Boolean(
        pointer.event?.altKey || pointer.event?.ctrlKey
      );
      const effectiveMode = shift
        ? 'SELECT'
        : altOrCtrl
        ? 'PAN'
        : this.sim.dragToolMode;

      this.activePointerId = pointer.id;
      if (effectiveMode === 'SELECT') {
        const w = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.isDraggingBox = true;
        this.isPanning = false;
        this.panSource = null;
        this.boxStartScreen = { x: pointer.x, y: pointer.y };
        this.boxStartWorld = { x: w.x, y: w.y };
        this.boxCurrentWorld = { x: w.x, y: w.y };
        this.game.canvas.style.cursor = 'crosshair';
      } else {
        this.isPanning = true;
        this.isDraggingBox = false;
        this.panSource = 'left';
        this.panMoved = false;
        this.panTotalDist = 0;
        this.panLastScreen = { x: pointer.x, y: pointer.y };
        this.game.canvas.style.cursor = 'grabbing';
      }
    }
  };

  private handlePointerMove = (pointer: Phaser.Input.Pointer) => {
    if (this.isPinching || performance.now() < this.pinchCooldownUntil) return;
    if (
      this.activePointerId !== null &&
      pointer.id !== this.activePointerId &&
      (this.isPanning || this.isDraggingBox)
    ) {
      return;
    }
    if (this.isPanning) {
      const dx = pointer.x - this.panLastScreen.x;
      const dy = pointer.y - this.panLastScreen.y;
      this.panTotalDist += Math.hypot(dx, dy);
      if (this.panTotalDist > (pointer.wasTouch ? 10 : 5)) this.panMoved = true;
      const cam = this.cameras.main;
      cam.scrollX -= dx / cam.zoom;
      cam.scrollY -= dy / cam.zoom;
      this.panLastScreen = { x: pointer.x, y: pointer.y };
      return;
    }

    if (this.isDraggingBox) {
      const w = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.boxCurrentWorld = { x: w.x, y: w.y };
      return;
    }

    if (this.sim.mode === 'PLAYING') {
      if (this.sim.dragToolMode === 'PAN') {
        this.game.canvas.style.cursor = 'grab';
      } else {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const canTargetEnemy =
          this.sim.selectedShipIds.size > 0 &&
          this.findVisibleEnemyShipAt(worldPt.x, worldPt.y) !== null;
        this.game.canvas.style.cursor =
          this.findPlanetAt(worldPt.x, worldPt.y) || canTargetEnemy
            ? 'pointer'
            : 'crosshair';
      }
    } else {
      this.game.canvas.style.cursor = 'default';
    }
  };

  private handlePointerUp = (pointer: Phaser.Input.Pointer) => {
    this.game.canvas.style.cursor = 'default';
    if (
      this.activePointerId !== null &&
      pointer.id !== this.activePointerId
    ) {
      return;
    }
    this.activePointerId = null;

    if (this.isPinching || performance.now() < this.pinchCooldownUntil) {
      this.isDraggingBox = false;
      this.isPanning = false;
      this.panSource = null;
      return;
    }

    if (this.sim.mode !== 'PLAYING') {
      this.isDraggingBox = false;
      this.isPanning = false;
      this.panSource = null;
      return;
    }

    const cam = this.cameras.main;

    if (this.isPanning && this.panSource === 'other') {
      const moved = this.panMoved;
      this.isPanning = false;
      this.panSource = null;
      if (!moved && pointer.rightButtonReleased() && this.sim.selectedShipIds.size > 0) {
        const worldPt = cam.getWorldPoint(pointer.x, pointer.y);
        const hitPlanet = this.findPlanetAt(worldPt.x, worldPt.y);
        if (hitPlanet) {
          this.sim.commandSelectedShipsToPlanet(hitPlanet.id);
          this.onHudUpdate(this.sim.getHudSnapshot());
        } else {
          const hitEnemy = this.findVisibleEnemyShipAt(worldPt.x, worldPt.y);
          if (hitEnemy) {
            this.sim.commandSelectedShipsToShip(hitEnemy.id);
            this.onHudUpdate(this.sim.getHudSnapshot());
          }
        }
      }
      return;
    }

    if (this.isPanning && this.panSource === 'left') {
      const moved = this.panMoved;
      this.isPanning = false;
      this.panSource = null;
      if (moved) {
        // Finished panning by dragging on empty area
        return;
      }
      // Was a simple click without dragging -> fall through to standard left-click
      const worldPt = cam.getWorldPoint(pointer.x, pointer.y);
      this.handleStandardLeftClick(worldPt);
      return;
    }

    if (!this.isDraggingBox) return;
    this.isDraggingBox = false;

    const dragDist = Math.hypot(
      pointer.x - this.boxStartScreen.x,
      pointer.y - this.boxStartScreen.y
    );
    const dragThreshold = pointer.wasTouch ? 14 : 7;

    if (dragDist > dragThreshold) {
      // Box Selection in world space
      const w1 = this.boxStartWorld;
      const w2 = cam.getWorldPoint(pointer.x, pointer.y);
      const minX = Math.min(w1.x, w2.x);
      const maxX = Math.max(w1.x, w2.x);
      const minY = Math.min(w1.y, w2.y);
      const maxY = Math.max(w1.y, w2.y);
      const additive = Boolean(pointer.event?.shiftKey);
      this.sim.selectShipsInWorldRect(minX, minY, maxX, maxY, additive);
      this.onHudUpdate(this.sim.getHudSnapshot());
      return;
    }

    const worldPt = cam.getWorldPoint(pointer.x, pointer.y);
    this.handleStandardLeftClick(worldPt);
  };

  private handleStandardLeftClick(worldPt: Phaser.Math.Vector2) {
    const now = performance.now();

    // 1. Check Hangar Double-Click (for Player planets)
    for (const planet of this.sim.planets) {
      if (planet.ownerId !== 'PLAYER') continue;
      for (const hangar of planet.hangars) {
        const hx = planet.x + hangar.localX;
        const hy = planet.y + hangar.localY;
        if (Math.hypot(worldPt.x - hx, worldPt.y - hy) <= 18) {
          if (
            this.lastHangarClick.id === hangar.id &&
            now - this.lastHangarClick.time < 420
          ) {
            this.sim.deployHangarToOrbit(planet.id, hangar.id);
            this.lastHangarClick = { id: '', time: 0 };
            this.onHudUpdate(this.sim.getHudSnapshot());
            return;
          }
          this.lastHangarClick = { id: hangar.id, time: now };
          this.sim.selectedPlanetId = planet.id;
          this.onHudUpdate(this.sim.getHudSnapshot());
          return;
        }
      }
    }

    // 2. Check Player Death Star Double-Click (manual 30s charge trigger)
    for (const ship of this.sim.spaceShips) {
      if (ship.ownerId !== 'PLAYER' || !ship.isDeathStar) continue;
      if (Math.hypot(worldPt.x - ship.x, worldPt.y - ship.y) <= 26) {
        if (
          this.lastDeathStarClick.id === ship.id &&
          now - this.lastDeathStarClick.time < 450
        ) {
          this.sim.triggerDeathStarCharge(ship.id);
          this.lastDeathStarClick = { id: '', time: 0 };
          this.onHudUpdate(this.sim.getHudSnapshot());
          return;
        }
        this.lastDeathStarClick = { id: ship.id, time: now };
        // If ships are currently selected and user clicked an enemy planet instead, don't block
        if (this.sim.selectedShipIds.size === 0) {
          this.sim.selectedShipIds.add(ship.id);
          this.onHudUpdate(this.sim.getHudSnapshot());
          return;
        }
      }
    }

    // 3. Check Planet Click
    const hitPlanet = this.findPlanetAt(worldPt.x, worldPt.y);
    if (hitPlanet) {
      if (this.sim.selectedShipIds.size > 0) {
        const didSend = this.sim.commandSelectedShipsToPlanet(hitPlanet.id);
        if (!didSend) {
          this.sim.selectedPlanetId = hitPlanet.id;
        }
      } else {
        this.sim.selectedPlanetId = hitPlanet.id;
      }
      this.onHudUpdate(this.sim.getHudSnapshot());
      return;
    }

    // 3b. Check Enemy Ship Click in open space (e.g., lone survivors or orbital factories)
    if (this.sim.selectedShipIds.size > 0) {
      const hitEnemy = this.findVisibleEnemyShipAt(worldPt.x, worldPt.y);
      if (hitEnemy) {
        this.sim.commandSelectedShipsToShip(hitEnemy.id);
        this.onHudUpdate(this.sim.getHudSnapshot());
        return;
      }
    }

    // 4. Clicked empty space -> deselect ships
    if (this.sim.selectedShipIds.size > 0) {
      this.sim.clearShipSelection();
      this.onHudUpdate(this.sim.getHudSnapshot());
    }
  }

  private findPlanetAt(wx: number, wy: number): Planet | null {
    for (const p of this.sim.planets) {
      if (Math.hypot(wx - p.x, wy - p.y) <= p.orbitZoneRadius + 10) {
        return p;
      }
    }
    return null;
  }

  private findVisibleEnemyShipAt(wx: number, wy: number) {
    let bestShip = null;
    let bestDist = Infinity;
    for (const s of this.sim.spaceShips) {
      if (s.ownerId === 'PLAYER') continue;
      if (!this.sim.isShipVisibleToFaction(s, 'PLAYER')) continue;
      const hitRadius = s.isDestroyer ? 26 : 18;
      const d = Math.hypot(wx - s.x, wy - s.y);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        bestShip = s;
      }
    }
    return bestShip;
  }

  public update(time: number, rawDeltaMs: number) {
    const dtSec = Math.min(rawDeltaMs / 1000, 0.05);

    // Keyboard camera pan (WASD + ZQSD + Arrows)
    if (this.sim.mode === 'PLAYING' || this.sim.mode === 'PAUSED') {
      const cam = this.cameras.main;
      const panSpeed = (560 / cam.zoom) * dtSec;
      if (
        this.heldKeys.has('a') ||
        this.heldKeys.has('q') ||
        this.heldKeys.has('arrowleft')
      ) {
        cam.scrollX -= panSpeed;
      }
      if (this.heldKeys.has('d') || this.heldKeys.has('arrowright')) {
        cam.scrollX += panSpeed;
      }
      if (
        this.heldKeys.has('w') ||
        this.heldKeys.has('z') ||
        this.heldKeys.has('arrowup')
      ) {
        cam.scrollY -= panSpeed;
      }
      if (this.heldKeys.has('s') || this.heldKeys.has('arrowdown')) {
        cam.scrollY += panSpeed;
      }
    }

    this.sim.update(dtSec);
    this.renderScene(time / 1000);

    this.hudEmitTimer += dtSec;
    if (this.hudEmitTimer >= 0.1) {
      this.hudEmitTimer = 0;
      this.onHudUpdate(this.sim.getHudSnapshot());
    }
  }

  private renderScene(tSec: number) {
    this.bgGraphics.clear();
    this.worldGraphics.clear();
    this.fxGraphics.clear();

    // 1. Stars & Orbital Rings
    for (const st of this.stars) {
      const twinkle = st.alpha * (0.75 + 0.25 * Math.sin(tSec * 1.8 + st.phase));
      this.bgGraphics.fillStyle(0xe2e8f0, twinkle);
      this.bgGraphics.fillCircle(st.x, st.y, st.r);
    }

    // Orbital tracks
    for (const planet of this.sim.planets) {
      this.bgGraphics.lineStyle(1, 0x334155, 0.35);
      this.bgGraphics.strokeCircle(0, 0, planet.orbitRadius);
    }

    // 2. Central Star
    const starPulse = 1 + 0.03 * Math.sin(tSec * 2.2);
    this.bgGraphics.fillStyle(0xf59e0b, 0.08);
    this.bgGraphics.fillCircle(0, 0, STAR_RADIUS * 2.1 * starPulse);
    this.bgGraphics.fillStyle(0xfbbf24, 0.18);
    this.bgGraphics.fillCircle(0, 0, STAR_RADIUS * 1.45 * starPulse);
    this.bgGraphics.fillStyle(0xfde68a, 0.95);
    this.bgGraphics.fillCircle(0, 0, STAR_RADIUS);
    this.bgGraphics.fillStyle(0xffffff, 0.7);
    this.bgGraphics.fillCircle(-14, -14, STAR_RADIUS * 0.45);

    // 2b. Asteroids (orbiting safely between planetary bands)
    for (const ast of this.sim.asteroids) {
      const pts: Phaser.Math.Vector2[] = [];
      const sides = ast.vertices.length;
      for (let v = 0; v < sides; v++) {
        const a = (v / sides) * Math.PI * 2 + ast.orbitAngle * 0.5;
        const r = ast.radius * ast.vertices[v];
        pts.push(
          new Phaser.Math.Vector2(
            ast.x + Math.cos(a) * r,
            ast.y + Math.sin(a) * r
          )
        );
      }
      this.worldGraphics.fillStyle(0x64748b, 0.95);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(1.3, 0x94a3b8, 0.85);
      this.worldGraphics.strokePoints(pts, true);
      this.worldGraphics.fillStyle(0x334155, 0.7);
      this.worldGraphics.fillCircle(ast.x - ast.radius * 0.2, ast.y - ast.radius * 0.15, ast.radius * 0.28);
    }

    // 3. Planets & Ground Buildings
    let bLabelIdx = 0;
    const activePlanetIds = new Set<string>();
    for (const planet of this.sim.planets) {
      activePlanetIds.add(planet.id);
      const faction = FACTIONS[planet.ownerId];
      const isSelectedPlanet = this.sim.selectedPlanetId === planet.id;

      // Orbital zone boundary
      this.worldGraphics.lineStyle(
        isSelectedPlanet ? 2 : 1,
        faction.colorHex,
        planet.underAttackTimer > 0
          ? 0.55 + 0.35 * Math.sin(tSec * 12)
          : isSelectedPlanet
          ? 0.65
          : 0.24
      );
      this.worldGraphics.strokeCircle(
        planet.x,
        planet.y,
        planet.orbitZoneRadius
      );

      // Subtle atmospheric glow
      this.worldGraphics.fillStyle(faction.colorHex, 0.08);
      this.worldGraphics.fillCircle(
        planet.x,
        planet.y,
        planet.radius + 8
      );

      // Planet surface disc
      this.worldGraphics.fillStyle(planet.surfaceTint, 1);
      this.worldGraphics.fillCircle(planet.x, planet.y, planet.radius);

      // Planet shadow crescent for 3D depth relative to star at (0, 0)
      const angleToStar = Math.atan2(-planet.y, -planet.x);
      this.worldGraphics.fillStyle(0x020617, 0.36);
      this.worldGraphics.slice(
        planet.x,
        planet.y,
        planet.radius,
        angleToStar + Math.PI / 2,
        angleToStar - Math.PI / 2,
        false
      );
      this.worldGraphics.fillPath();

      // Faction territory rim
      this.worldGraphics.lineStyle(2.5, faction.colorHex, 0.9);
      this.worldGraphics.strokeCircle(planet.x, planet.y, planet.radius);

      // Planetary Cannons distributed around the planet surface
      if (planet.cannons.length > 0) {
        const cCount = planet.cannons.length;
        for (let ci = 0; ci < cCount; ci++) {
          const ang = (ci / cCount) * Math.PI * 2 + planet.orbitAngle * 0.5;
          const bx = planet.x + Math.cos(ang) * (planet.radius - 1);
          const by = planet.y + Math.sin(ang) * (planet.radius - 1);
          const tx = planet.x + Math.cos(ang) * (planet.radius + 5);
          const ty = planet.y + Math.sin(ang) * (planet.radius + 5);
          this.worldGraphics.lineStyle(2.4, 0xe2e8f0, 0.95);
          this.worldGraphics.lineBetween(bx, by, tx, ty);
          this.worldGraphics.fillStyle(faction.colorHex, 1);
          this.worldGraphics.fillCircle(bx, by, 2.2);
        }
      }

      // Planetary Shield Dome
      if (planet.hasShield && planet.shieldHp > 0) {
        const sRatio = Math.max(0, planet.shieldHp / Math.max(1, planet.maxShieldHp));
        this.worldGraphics.fillStyle(0x38bdf8, 0.08 + 0.08 * sRatio);
        this.worldGraphics.fillCircle(planet.x, planet.y, planet.radius + 14);
        this.worldGraphics.lineStyle(2.4, 0x38bdf8, 0.65 + 0.3 * sRatio);
        this.worldGraphics.strokeCircle(planet.x, planet.y, planet.radius + 14);
        // Shield HP bar above planet
        const bw = 54;
        this.worldGraphics.fillStyle(0x0f172a, 0.85);
        this.worldGraphics.fillRect(planet.x - bw / 2, planet.y - planet.radius - 24, bw, 4);
        this.worldGraphics.fillStyle(0x38bdf8, 0.95);
        this.worldGraphics.fillRect(
          planet.x - bw / 2,
          planet.y - planet.radius - 24,
          bw * sRatio,
          4
        );
      }

      // Factories (simplified industrial hall: sawtooth roof + twin smokestacks)
      for (const fac of planet.factories) {
        const fx = planet.x + fac.localX;
        const fy = planet.y + fac.localY;
        const bodyW = 20;
        const bodyH = 12;
        const left = fx - bodyW / 2;
        const top = fy - 4;
        const bottom = top + bodyH;
        const wallFill = fac.onStrike ? 0x451a03 : 0x0f172a;
        const roofFill = fac.onStrike ? 0x78350f : 0x1e293b;
        const borderCol = fac.onStrike ? 0xf59e0b : faction.colorHex;

        // Subtle ground shadow
        this.worldGraphics.fillStyle(0x020617, 0.45);
        this.worldGraphics.fillRect(left + 1.5, top + 2, bodyW, bodyH);

        // Twin smokestacks on the right side
        const stack1X = fx + 3.5;
        const stack2X = fx + 7.2;
        this.worldGraphics.fillStyle(fac.onStrike ? 0x573015 : 0x334155, 0.95);
        this.worldGraphics.fillRect(stack1X - 1.5, top - 9, 3, 9);
        this.worldGraphics.fillRect(stack2X - 1.3, top - 7, 2.6, 7);
        this.worldGraphics.lineStyle(1, borderCol, 0.75);
        this.worldGraphics.strokeRect(stack1X - 1.5, top - 9, 3, 9);
        this.worldGraphics.strokeRect(stack2X - 1.3, top - 7, 2.6, 7);
        // Chimney rim caps
        this.worldGraphics.fillStyle(borderCol, 0.9);
        this.worldGraphics.fillRect(stack1X - 2, top - 9.8, 4, 1.4);
        this.worldGraphics.fillRect(stack2X - 1.8, top - 7.8, 3.6, 1.3);

        // Subtle drifting smoke puffs when active
        if (!fac.onStrike) {
          for (let sp = 0; sp < 2; sp++) {
            const phase = (tSec * 0.75 + sp * 0.5 + fac.localX * 0.03) % 1;
            const px = stack1X + phase * 4.5 + Math.sin(tSec * 2 + sp * 3) * 0.8;
            const py = top - 11 - phase * 6.5;
            const r = 1.2 + phase * 1.9;
            this.worldGraphics.fillStyle(0xcbd5e1, (1 - phase) * 0.36);
            this.worldGraphics.fillCircle(px, py, r);
          }
        }

        // Sawtooth industrial roof (2 angled bays on the left/center)
        const roofPts = [
          new Phaser.Math.Vector2(left, top),
          new Phaser.Math.Vector2(left, top - 4.5),
          new Phaser.Math.Vector2(left + 5.8, top - 0.8),
          new Phaser.Math.Vector2(left + 5.8, top - 4.5),
          new Phaser.Math.Vector2(left + 11.6, top - 0.8),
          new Phaser.Math.Vector2(left + 11.6, top),
        ];
        this.worldGraphics.fillStyle(roofFill, 0.98);
        this.worldGraphics.fillPoints(roofPts, true);
        this.worldGraphics.lineStyle(1.2, borderCol, 0.9);
        this.worldGraphics.strokePoints(roofPts, true);

        // Main factory hall
        this.worldGraphics.fillStyle(wallFill, 0.96);
        this.worldGraphics.fillRect(left, top, bodyW, bodyH);
        this.worldGraphics.lineStyle(1.4, borderCol, 0.95);
        this.worldGraphics.strokeRect(left, top, bodyW, bodyH);

        // Subtle metallic header strip separating roof & counter
        this.worldGraphics.lineStyle(1, borderCol, 0.35);
        this.worldGraphics.lineBetween(left + 1, top + 1.5, left + bodyW - 1, top + 1.5);

        // Production cycle progress bar along the foundation
        const pct = Math.min(1, fac.cycleTimer / FACTORY_CYCLE_DURATION);
        this.worldGraphics.fillStyle(0x020617, 0.85);
        this.worldGraphics.fillRect(left + 1.5, bottom - 2.8, bodyW - 3, 2);
        this.worldGraphics.fillStyle(
          fac.onStrike ? 0xf59e0b : 0x38bdf8,
          0.95
        );
        this.worldGraphics.fillRect(
          left + 1.5,
          bottom - 2.8,
          (bodyW - 3) * pct,
          2
        );

        const txt = this.getBuildingLabel(bLabelIdx++);
        if (fac.onStrike) {
          txt
            .setText(getTranslations(this.sim.language).canvasStrike)
            .setColor('#F59E0B');
        } else if (fac.destroyerLevel >= 0) {
          const dColors = [
            '#94A3B8',
            '#FB923C',
            '#E2E8F0',
            '#FACC15',
            '#FDE047',
            '#A5F3FC',
            '#E2E8F0',
            '#FACC15',
          ];
          const label =
            fac.destroyerLevel === 7
              ? 'EM'
              : fac.destroyerLevel === 6
              ? 'UD'
              : `D${fac.destroyerLevel}`;
          txt.setText(label).setColor(dColors[fac.destroyerLevel] ?? '#F8FAFC');
        } else {
          txt.setText(`${fac.storedShips}`).setColor('#F8FAFC');
        }
        txt.setPosition(fx, top + 5.2).setVisible(true);
      }

      // Hangars (simplified aerospace dome bay: arched hull + wide shutter door + apron)
      for (const han of planet.hangars) {
        const hx = planet.x + han.localX;
        const hy = planet.y + han.localY;
        const hw = 12.5; // half width
        const baseY = hy + 8;
        const wallTopY = hy + 0.5;
        const archH = 10;
        const shellFill = han.onStrike ? 0x451a03 : 0x1e293b;
        const shellDark = han.onStrike ? 0x2b1102 : 0x0b1220;
        const trimCol = han.onStrike ? 0xf59e0b : 0x94a3b8;
        const accentCol = han.onStrike ? 0xf59e0b : faction.colorHex;

        // Subtle landing apron extending slightly below the bay door
        this.worldGraphics.fillStyle(0x020617, 0.5);
        this.worldGraphics.fillRect(hx - hw + 2.5, baseY, (hw - 2.5) * 2, 3.2);
        this.worldGraphics.lineStyle(1, accentCol, 0.45);
        this.worldGraphics.lineBetween(hx - hw + 3, baseY + 2.8, hx + hw - 3, baseY + 2.8);

        // Ground shadow under hull
        this.worldGraphics.fillStyle(0x020617, 0.4);
        this.worldGraphics.fillRect(hx - hw + 1.5, wallTopY + 1, hw * 2, baseY - wallTopY);

        // Arched hangar shell polygon (flat bottom, vertical side skirts, curved top vault)
        const shellPts: Phaser.Math.Vector2[] = [
          new Phaser.Math.Vector2(hx - hw, baseY),
          new Phaser.Math.Vector2(hx - hw, wallTopY),
        ];
        const segs = 10;
        for (let s = 0; s <= segs; s++) {
          const a = Math.PI + (s / segs) * Math.PI;
          shellPts.push(
            new Phaser.Math.Vector2(
              hx + Math.cos(a) * hw,
              wallTopY + Math.sin(a) * archH
            )
          );
        }
        shellPts.push(new Phaser.Math.Vector2(hx + hw, baseY));

        this.worldGraphics.fillStyle(shellFill, 0.96);
        this.worldGraphics.fillPoints(shellPts, true);
        this.worldGraphics.lineStyle(1.4, trimCol, 0.95);
        this.worldGraphics.strokePoints(shellPts, true);

        // Subtle vertical structural ribs along the arched vault
        this.worldGraphics.lineStyle(1, trimCol, 0.28);
        for (const rxOff of [-6.5, 6.5]) {
          const ratio = Math.max(0, 1 - (rxOff / hw) ** 2);
          const ribTopY = wallTopY - Math.sqrt(ratio) * archH + 1;
          this.worldGraphics.lineBetween(hx + rxOff, ribTopY, hx + rxOff, baseY - 1);
        }

        // Recessed wide hangar bay door at the bottom center
        const doorW = 15;
        const doorH = 4.6;
        const doorY = baseY - doorH;
        this.worldGraphics.fillStyle(shellDark, 0.98);
        this.worldGraphics.fillRect(hx - doorW / 2, doorY, doorW, doorH);
        this.worldGraphics.lineStyle(1, accentCol, 0.7);
        this.worldGraphics.strokeRect(hx - doorW / 2, doorY, doorW, doorH);

        // Horizontal shutter slat line when on strike, or glowing deck dots for player
        if (han.onStrike) {
          this.worldGraphics.lineStyle(1, 0xf59e0b, 0.55);
          this.worldGraphics.lineBetween(hx - doorW / 2 + 1, doorY + 2.3, hx + doorW / 2 - 1, doorY + 2.3);
        } else if (planet.ownerId === 'PLAYER') {
          const visualDots = Math.min(6, Math.ceil(han.ships.length / 15));
          for (let d = 0; d < visualDots; d++) {
            this.worldGraphics.fillStyle(0x38bdf8, 0.9);
            this.worldGraphics.fillCircle(hx - 5.5 + d * 2.2, doorY + 2.3, 0.95);
          }
        } else {
          // Faint enemy bay divider slats
          this.worldGraphics.lineStyle(1, 0x475569, 0.6);
          this.worldGraphics.lineBetween(hx - doorW / 2 + 1, doorY + 2.3, hx + doorW / 2 - 1, doorY + 2.3);
        }

        // Small pulsing beacon dot at the apex of the arch
        const beaconAlpha = 0.55 + 0.4 * Math.sin(tSec * 3.2 + han.localY);
        this.worldGraphics.fillStyle(
          han.onStrike ? 0xf59e0b : accentCol,
          beaconAlpha
        );
        this.worldGraphics.fillCircle(hx, wallTopY - archH - 0.3, 1.3);

        // Corner runway guide ticks on apron
        this.worldGraphics.fillStyle(han.onStrike ? 0xf59e0b : 0x38bdf8, 0.65);
        this.worldGraphics.fillRect(hx - doorW / 2 - 0.5, baseY + 0.8, 1.4, 1.4);
        this.worldGraphics.fillRect(hx + doorW / 2 - 0.9, baseY + 0.8, 1.4, 1.4);

        const txt = this.getBuildingLabel(bLabelIdx++);
        if (planet.ownerId === 'PLAYER') {
          txt
            .setText(
              han.onStrike
                ? getTranslations(this.sim.language).canvasStrike
                : `${han.ships.length}`
            )
            .setColor(han.onStrike ? '#F59E0B' : '#BAE6FD');
        } else {
          txt.setText('?').setColor('#64748B');
        }
        txt.setPosition(hx, hy - 2).setVisible(true);
      }

      // Missile Factories (simplified silo pad + upright warhead + cycle bar)
      for (const mf of planet.missileFactories) {
        const mx = planet.x + mf.localX;
        const my = planet.y + mf.localY;
        const borderCol = mf.onStrike ? 0xf59e0b : 0xf97316;
        const fillCol = mf.onStrike ? 0x451a03 : 0x1e293b;

        // Shadow & concrete pad
        this.worldGraphics.fillStyle(0x020617, 0.45);
        this.worldGraphics.fillRect(mx - 8.5, my - 5, 19, 13);
        this.worldGraphics.fillStyle(fillCol, 0.96);
        this.worldGraphics.fillRect(mx - 9.5, my - 6, 19, 12);
        this.worldGraphics.lineStyle(1.3, borderCol, 0.95);
        this.worldGraphics.strokeRect(mx - 9.5, my - 6, 19, 12);

        // Upright miniature missile nose sticking out top-left
        this.worldGraphics.fillStyle(mf.onStrike ? 0xf59e0b : 0xfef08a, 0.95);
        const nose = [
          new Phaser.Math.Vector2(mx - 6, my - 11.5),
          new Phaser.Math.Vector2(mx - 8.2, my - 6),
          new Phaser.Math.Vector2(mx - 3.8, my - 6),
        ];
        this.worldGraphics.fillPoints(nose, true);
        this.worldGraphics.fillStyle(0x64748b, 0.9);
        this.worldGraphics.fillRect(mx + 3.5, my - 10, 2, 4);

        // Cycle progress bar
        const pct = Math.min(1, mf.cycleTimer / MISSILE_FACTORY_CYCLE_DURATION);
        this.worldGraphics.fillStyle(0x020617, 0.85);
        this.worldGraphics.fillRect(mx - 8, my + 3.2, 16, 2);
        this.worldGraphics.fillStyle(mf.onStrike ? 0xf59e0b : 0xf97316, 0.95);
        this.worldGraphics.fillRect(mx - 8, my + 3.2, 16 * pct, 2);

        const txt = this.getBuildingLabel(bLabelIdx++);
        if (mf.onStrike) {
          txt.setText(getTranslations(this.sim.language).canvasStrike).setColor('#F59E0B');
        } else if (mf.storedCount > 0) {
          const tCode = MISSILE_TYPES_BY_TIER[mf.tier];
          const short =
            tCode === 'MB'
              ? `${mf.storedCount}`
              : tCode === 'MA'
              ? `A${mf.storedCount}`
              : tCode === 'SM'
              ? `S${mf.storedCount}`
              : tCode === 'MN'
              ? `N${mf.storedCount}`
              : `H${mf.storedCount}`;
          const col =
            tCode === 'MH'
              ? '#67E8F9'
              : tCode === 'MN'
              ? '#FDE047'
              : tCode === 'SM'
              ? '#A7F3D0'
              : tCode === 'MA'
              ? '#FB923C'
              : '#F8FAFC';
          txt.setText(short).setColor(col);
        } else {
          txt.setText('M').setColor('#FDBA74');
        }
        txt.setPosition(mx, my - 1.2).setVisible(true);
      }

      // Missile Launchers (angled twin launch rail pad)
      for (const ml of planet.missileLaunchers) {
        const lx = planet.x + ml.localX;
        const ly = planet.y + ml.localY;
        const borderCol = ml.onStrike ? 0xf59e0b : faction.colorHex;
        const fillCol = ml.onStrike ? 0x451a03 : 0x0f172a;

        // Shadow & circular/octagonal launch pad
        this.worldGraphics.fillStyle(0x020617, 0.45);
        this.worldGraphics.fillCircle(lx + 1, ly + 1.5, 9.5);
        this.worldGraphics.fillStyle(fillCol, 0.96);
        this.worldGraphics.fillCircle(lx, ly, 9.2);
        this.worldGraphics.lineStyle(1.4, borderCol, 0.95);
        this.worldGraphics.strokeCircle(lx, ly, 9.2);

        // Angled twin launch rails protruding upward-right
        this.worldGraphics.lineStyle(2, ml.onStrike ? 0xf59e0b : 0xe2e8f0, 0.92);
        this.worldGraphics.lineBetween(lx - 4, ly - 5, lx + 4, ly - 10.5);
        this.worldGraphics.lineBetween(lx - 1.5, ly - 3, lx + 6.5, ly - 8.5);
        this.worldGraphics.fillStyle(ml.onStrike ? 0xf59e0b : 0xf43f5e, 0.95);
        this.worldGraphics.fillCircle(lx + 4.5, ly - 10.8, 1.5);

        const txt = this.getBuildingLabel(bLabelIdx++);
        if (planet.ownerId === 'PLAYER') {
          txt
            .setText(
              ml.onStrike
                ? getTranslations(this.sim.language).canvasStrike
                : `${ml.missiles.length}`
            )
            .setColor(ml.onStrike ? '#F59E0B' : '#FCA5A5');
        } else {
          txt.setText('?').setColor('#64748B');
        }
        txt.setPosition(lx, ly + 0.5).setVisible(true);
      }

      // Planet Name & Orbital Count Label
      let pLabel = this.planetLabelMap.get(planet.id);
      if (!pLabel) {
        pLabel = this.add
          .text(0, 0, '', {
            fontFamily: 'Outfit, sans-serif',
            fontSize: '13px',
            fontStyle: '600',
            color: '#F8FAFC',
            align: 'center',
            stroke: '#050814',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0);
        this.planetLabelMap.set(planet.id, pLabel);
      }
      const orbUsed = this.sim.getOrbitalUsed(planet.id);
      pLabel
        .setText(`${planet.name}  ·  ${orbUsed}/200`)
        .setColor(faction.colorCss)
        .setPosition(planet.x, planet.y + planet.orbitZoneRadius + 8)
        .setVisible(true);
    }

    // Hide labels of destroyed planets
    for (const [pid, label] of this.planetLabelMap.entries()) {
      if (!activePlanetIds.has(pid)) {
        label.setVisible(false);
      }
    }

    // Hide unused pooled building labels
    for (let i = bLabelIdx; i < this.buildingLabelPool.length; i++) {
      this.buildingLabelPool[i].setVisible(false);
    }

    // 4. Ships (Standard, Destroyers Lv 0-6, Destroyer Factory Lv 7, Death Star Lv 8)
    for (const ship of this.sim.spaceShips) {
      if (!this.sim.isShipVisibleToFaction(ship, 'PLAYER')) continue;
      this.drawShip(ship, tSec);
    }

    // 4b. Comets
    for (const comet of this.sim.comets) {
      // Glowing tail opposite direction of travel
      for (let t = 5; t >= 1; t--) {
        const tx = comet.x - comet.dirX * t * 11;
        const ty = comet.y - comet.dirY * t * 11;
        const r = comet.radius * (1 - t * 0.14);
        this.worldGraphics.fillStyle(0x38bdf8, (6 - t) * 0.09);
        this.worldGraphics.fillCircle(tx, ty, r);
      }
      this.worldGraphics.fillStyle(0xbae6fd, 0.45);
      this.worldGraphics.fillCircle(comet.x, comet.y, comet.radius + 4);
      this.worldGraphics.fillStyle(0xe0f2fe, 1);
      this.worldGraphics.fillCircle(comet.x, comet.y, comet.radius);
      this.worldGraphics.fillStyle(0xffffff, 0.9);
      this.worldGraphics.fillCircle(comet.x - 2, comet.y - 2, comet.radius * 0.45);
    }

    // 4c. Active Missiles
    for (const m of this.sim.activeMissiles) {
      this.drawMissile(m, tSec);
    }

    // 5. Lasers, Shockwaves, Nuclear Effects, Particles, Floating Text
    for (const l of this.sim.lasers) {
      const alpha = Math.max(0, l.ttl / l.maxTtl);
      this.fxGraphics.lineStyle(l.width, l.color, alpha);
      this.fxGraphics.lineBetween(l.x1, l.y1, l.x2, l.y2);
    }

    for (const sw of this.sim.shockwaves) {
      const progress = 1 - Math.max(0, sw.ttl / sw.maxTtl);
      const r = Math.max(4, sw.maxRadius * progress);
      const alpha = Math.max(0, sw.ttl / sw.maxTtl);
      this.fxGraphics.lineStyle(sw.lineWidth, sw.color, alpha);
      this.fxGraphics.strokeCircle(sw.x, sw.y, r);
    }

    for (const ne of this.sim.nuclearEffects) {
      this.drawNuclearEffect(ne);
    }

    for (const p of this.sim.particles) {
      const alpha = Math.max(0, p.ttl / p.maxTtl);
      this.fxGraphics.fillStyle(p.color, alpha);
      this.fxGraphics.fillCircle(p.x, p.y, p.size * alpha);
    }

    this.renderFloatingLabels();

    // 6. Box Selection Rectangle in World Space
    if (this.isDraggingBox) {
      const w1 = this.boxStartWorld;
      const w2 = this.boxCurrentWorld;
      const x = Math.min(w1.x, w2.x);
      const y = Math.min(w1.y, w2.y);
      const w = Math.abs(w2.x - w1.x);
      const h = Math.abs(w2.y - w1.y);
      const camZoom = this.cameras.main.zoom;
      if (w * camZoom > 4 || h * camZoom > 4) {
        this.fxGraphics.fillStyle(0x38bdf8, 0.14);
        this.fxGraphics.fillRect(x, y, w, h);
        this.fxGraphics.lineStyle(1.5 / camZoom, 0x38bdf8, 0.95);
        this.fxGraphics.strokeRect(x, y, w, h);
      }
    }
  }

  private drawMissile(m: ActiveMissile, tSec: number) {
    const cos = Math.cos(m.angle);
    const sin = Math.sin(m.angle);
    const faction = FACTIONS[m.ownerId];
    const flash = m.hitFlash > 0;

    // Exhaust plume behind missile
    const tailColor =
      m.type === 'MH'
        ? 0x67e8f9
        : m.type === 'MN'
        ? 0xfacc15
        : m.type === 'MA'
        ? 0xfb923c
        : 0xe2e8f0;
    const tailLen = m.type === 'MH' ? 14 : m.type === 'MN' ? 11 : m.type === 'MA' ? 10 : 7;
    this.worldGraphics.lineStyle(
      m.type === 'MH' ? 3 : m.type === 'MN' ? 2.4 : 1.5,
      tailColor,
      0.55 + 0.25 * Math.sin(tSec * 28)
    );
    this.worldGraphics.lineBetween(
      m.x - cos * 3,
      m.y - sin * 3,
      m.x - cos * tailLen,
      m.y - sin * tailLen
    );

    if (m.type === 'SM') {
      // Split-Missile bus carrier with tiny payload pips
      const bodyCol = flash
        ? 0xffffff
        : m.smState === 'RETURNING' || m.smState === 'RELOADING'
        ? 0x6ee7b7
        : faction.colorHex;
      const pts = [
        { lx: 8, ly: 0 },
        { lx: 3, ly: 4.5 },
        { lx: -7, ly: 4.5 },
        { lx: -7, ly: -4.5 },
        { lx: 3, ly: -4.5 },
      ].map(
        (p) =>
          new Phaser.Math.Vector2(
            m.x + p.lx * cos - p.ly * sin,
            m.y + p.lx * sin + p.ly * cos
          )
      );
      this.worldGraphics.fillStyle(bodyCol, 0.96);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(1.3, 0x0f172a, 0.9);
      this.worldGraphics.strokePoints(pts, true);
      // Payload dots (0..5 MBs remaining)
      for (let i = 0; i < m.smPayload; i++) {
        const lx = -4 + i * 2;
        this.worldGraphics.fillStyle(0xfef08a, 1);
        this.worldGraphics.fillCircle(m.x + lx * cos, m.y + lx * sin, 0.95);
      }
      return;
    }

    if (m.type === 'MN') {
      // Nuclear missile: chunky yellow/black warhead with pulsing amber aura
      this.worldGraphics.fillStyle(0xfacc15, 0.16 + 0.1 * Math.sin(tSec * 10));
      this.worldGraphics.fillCircle(m.x, m.y, 11);
      const pts = [
        { lx: 9.5, ly: 0 },
        { lx: 2, ly: 4.2 },
        { lx: -7.5, ly: 3.5 },
        { lx: -7.5, ly: -3.5 },
        { lx: 2, ly: -4.2 },
      ].map(
        (p) =>
          new Phaser.Math.Vector2(
            m.x + p.lx * cos - p.ly * sin,
            m.y + p.lx * sin + p.ly * cos
          )
      );
      this.worldGraphics.fillStyle(flash ? 0xffffff : 0xfacc15, 1);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(1.4, 0x090d16, 0.95);
      this.worldGraphics.strokePoints(pts, true);
      this.worldGraphics.fillStyle(0x090d16, 0.95);
      this.worldGraphics.fillCircle(m.x, m.y, 1.8);
      return;
    }

    if (m.type === 'MH') {
      // Hydrogen missile: heavy glowing cyan-white thermonuclear warhead
      this.worldGraphics.fillStyle(0x38bdf8, 0.22 + 0.12 * Math.sin(tSec * 12));
      this.worldGraphics.fillCircle(m.x, m.y, 15);
      const pts = [
        { lx: 12, ly: 0 },
        { lx: 3, ly: 5.5 },
        { lx: -9, ly: 4.6 },
        { lx: -9, ly: -4.6 },
        { lx: 3, ly: -5.5 },
      ].map(
        (p) =>
          new Phaser.Math.Vector2(
            m.x + p.lx * cos - p.ly * sin,
            m.y + p.lx * sin + p.ly * cos
          )
      );
      this.worldGraphics.fillStyle(flash ? 0xffffff : 0xe0f2fe, 1);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(1.8, 0x0ea5e9, 1);
      this.worldGraphics.strokePoints(pts, true);
      this.worldGraphics.fillStyle(0xfacc15, 1);
      this.worldGraphics.fillCircle(m.x + cos * 1.5, m.y + sin * 1.5, 2.2);
      return;
    }

    // MB / MA sleek dart missile
    const scale = m.type === 'MA' ? 1.3 : 1.0;
    const fillCol = flash
      ? 0xffffff
      : m.type === 'MA'
      ? 0xfb923c
      : faction.colorHex;
    const pts = [
      { lx: 5.5 * scale, ly: 0 },
      { lx: -3.5 * scale, ly: 2.6 * scale },
      { lx: -2.0 * scale, ly: 0 },
      { lx: -3.5 * scale, ly: -2.6 * scale },
    ].map(
      (p) =>
        new Phaser.Math.Vector2(
          m.x + p.lx * cos - p.ly * sin,
          m.y + p.lx * sin + p.ly * cos
        )
    );
    this.worldGraphics.fillStyle(fillCol, 0.98);
    this.worldGraphics.fillPoints(pts, true);
  }

  private drawNuclearEffect(ne: NuclearEffect) {
    const t = 1 - Math.max(0, ne.ttl / ne.maxTtl); // 0 -> 1
    const alpha = Math.max(0, 1 - t * 0.95);
    const isH = ne.kind === 'MH_PLANET' || ne.kind === 'MH_SPACE';

    if (ne.kind === 'MN_SPACE' || ne.kind === 'MH_SPACE') {
      const r = Math.max(6, ne.maxRadius * Math.min(1, t * 1.35));
      this.fxGraphics.fillStyle(
        isH ? 0x38bdf8 : 0xfacc15,
        Math.max(0, (1 - t) * (isH ? 0.28 : 0.22))
      );
      this.fxGraphics.fillCircle(ne.x, ne.y, r);
      this.fxGraphics.lineStyle(isH ? 4.5 : 3, isH ? 0xe0f2fe : 0xfde047, alpha);
      this.fxGraphics.strokeCircle(ne.x, ne.y, r);
      if (isH) {
        this.fxGraphics.lineStyle(2.5, 0xf97316, alpha * 0.85);
        this.fxGraphics.strokeCircle(ne.x, ne.y, r * 0.65);
      }
      // Bright initial core flash
      if (t < 0.25) {
        this.fxGraphics.fillStyle(0xffffff, (1 - t / 0.25) * 0.9);
        this.fxGraphics.fillCircle(ne.x, ne.y, ne.maxRadius * 0.35 * (1 - t));
      }
      return;
    }

    // Planet Mushroom Cloud (MN_PLANET / MH_PLANET)
    const grow = Math.min(1, t * 2.2);
    const scale = ne.maxRadius / 62;
    const stemH = 26 * scale * grow;
    const stemW = 10 * scale * (0.7 + 0.3 * grow);
    const capR = 26 * scale * grow;

    // Outer blast shock ring
    this.fxGraphics.lineStyle(isH ? 3.5 : 2.5, isH ? 0x67e8f9 : 0xf97316, alpha * 0.75);
    this.fxGraphics.strokeCircle(ne.x, ne.y, ne.maxRadius * Math.min(1, t * 1.4));

    // Stem
    this.fxGraphics.fillStyle(isH ? 0xe0f2fe : 0xf97316, alpha * 0.78);
    this.fxGraphics.fillRect(ne.x - stemW / 2, ne.y - stemH, stemW, stemH + 4);

    // Base collar ring
    this.fxGraphics.fillStyle(isH ? 0x38bdf8 : 0xfacc15, alpha * 0.6);
    this.fxGraphics.fillEllipse(ne.x, ne.y, 34 * scale * grow, 10 * scale * grow);

    // Billowing Mushroom Cap
    const capY = ne.y - stemH;
    this.fxGraphics.fillStyle(isH ? 0x0ea5e9 : 0xea580c, alpha * 0.85);
    this.fxGraphics.fillEllipse(ne.x, capY, capR * 2.1, capR * 1.15);
    this.fxGraphics.fillStyle(isH ? 0xe0f2fe : 0xfde047, alpha * 0.9);
    this.fxGraphics.fillEllipse(ne.x, capY - 2 * scale, capR * 1.45, capR * 0.72);

    // Distinct hazard symbol centered in the mushroom cap!
    if (!isH) {
      // Radiation trefoil (☢) in dark slate/black
      const symR = 11 * scale * grow;
      this.fxGraphics.fillStyle(0x090d16, alpha * 0.95);
      for (let b = 0; b < 3; b++) {
        const a0 = -Math.PI / 2 + (b * Math.PI * 2) / 3 - 0.52;
        const a1 = a0 + 1.04;
        this.fxGraphics.slice(ne.x, capY - 1, symR, a0, a1, false);
        this.fxGraphics.fillPath();
      }
      this.fxGraphics.fillStyle(0xfde047, alpha);
      this.fxGraphics.fillCircle(ne.x, capY - 1, 3.3 * scale * grow);
      this.fxGraphics.fillStyle(0x090d16, alpha);
      this.fxGraphics.fillCircle(ne.x, capY - 1, 1.8 * scale * grow);
    } else {
      // Atom symbol: central glowing nucleus + 3 rotated electron orbits + electrons
      const orbitRx = 14 * scale * grow;
      const orbitRy = 5.2 * scale * grow;
      const cy = capY - 2;
      this.fxGraphics.lineStyle(1.6, 0x0f172a, alpha * 0.92);
      for (let o = 0; o < 3; o++) {
        const rot = (o * Math.PI) / 3;
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);
        const pts: Phaser.Math.Vector2[] = [];
        for (let s = 0; s <= 18; s++) {
          const a = (s / 18) * Math.PI * 2;
          const lx = Math.cos(a) * orbitRx;
          const ly = Math.sin(a) * orbitRy;
          pts.push(
            new Phaser.Math.Vector2(
              ne.x + lx * cosR - ly * sinR,
              cy + lx * sinR + ly * cosR
            )
          );
        }
        this.fxGraphics.strokePoints(pts, true);
        // Electron dot
        const ea = t * 8 + o * 2.1;
        const ex = Math.cos(ea) * orbitRx;
        const ey = Math.sin(ea) * orbitRy;
        this.fxGraphics.fillStyle(0xfacc15, alpha);
        this.fxGraphics.fillCircle(
          ne.x + ex * cosR - ey * sinR,
          cy + ex * sinR + ey * cosR,
          2.1 * scale * grow
        );
      }
      // Nucleus
      this.fxGraphics.fillStyle(0x0f172a, alpha);
      this.fxGraphics.fillCircle(ne.x, cy, 4.2 * scale * grow);
      this.fxGraphics.fillStyle(0x38bdf8, alpha);
      this.fxGraphics.fillCircle(ne.x, cy, 2.5 * scale * grow);
    }
  }

  private drawShip(ship: Ship, tSec: number) {
    const faction = FACTIONS[ship.ownerId];
    const isSelected = this.sim.selectedShipIds.has(ship.id);
    const cos = Math.cos(ship.angle);
    const sin = Math.sin(ship.angle);
    const isCloakedPlayer =
      ship.isDestroyer &&
      ship.destroyerLevel === 5 &&
      ship.ownerId === 'PLAYER';
    const baseAlpha = isCloakedPlayer ? 0.44 : 1;

    if (isSelected) {
      this.worldGraphics.lineStyle(1.5, 0xffffff, 0.92);
      this.worldGraphics.strokeCircle(
        ship.x,
        ship.y,
        ship.isDeathStar ? 24 : ship.isDestroyer ? 19 : 10
      );
    }

    if (ship.isDeathStar) {
      // Lv 8: Étoile de la mort — ronde et dorée
      const bodyColor = ship.hitFlash > 0 ? 0xffffff : 0xfacc15;
      this.worldGraphics.fillStyle(0xfef08a, 0.14);
      this.worldGraphics.fillCircle(ship.x, ship.y, 21);

      this.worldGraphics.fillStyle(bodyColor, 1);
      this.worldGraphics.fillCircle(ship.x, ship.y, 17);
      this.worldGraphics.lineStyle(2.4, 0xffffff, 0.9);
      this.worldGraphics.strokeCircle(ship.x, ship.y, 17);

      // Iconic equatorial trench & superlaser dish
      this.worldGraphics.lineStyle(2, 0x713f12, 0.9);
      this.worldGraphics.lineBetween(ship.x - 16, ship.y, ship.x + 16, ship.y);
      this.worldGraphics.fillStyle(0x854d0e, 0.95);
      this.worldGraphics.fillCircle(ship.x + 5, ship.y - 6, 4.5);
      this.worldGraphics.fillStyle(faction.colorHex, 1);
      this.worldGraphics.fillCircle(ship.x - 6, ship.y + 5, 3);

      // 10s Charge progress ring or Ready glow
      if (ship.deathStarCharging) {
        const pct =
          1 -
          Math.max(0, ship.deathStarChargeTimer / DEATH_STAR_CHARGE_DURATION);
        this.worldGraphics.lineStyle(3, 0xef4444, 0.95);
        this.worldGraphics.beginPath();
        this.worldGraphics.arc(
          ship.x,
          ship.y,
          23,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * pct,
          false
        );
        this.worldGraphics.strokePath();
      } else if (ship.deathStarReady) {
        this.worldGraphics.lineStyle(
          2.5,
          0xef4444,
          0.55 + 0.45 * Math.sin(tSec * 10)
        );
        this.worldGraphics.strokeCircle(ship.x, ship.y, 23);
      }

      // Integrated Death Star Hangar occupancy indicator dots (for player)
      if (ship.ownerId === 'PLAYER' && ship.hangarShips.length > 0) {
        const dots = Math.min(6, Math.ceil(ship.hangarShips.length / 17));
        for (let d = 0; d < dots; d++) {
          this.worldGraphics.fillStyle(0x38bdf8, 0.9);
          this.worldGraphics.fillCircle(
            ship.x - ((dots - 1) * 3.5) / 2 + d * 3.5,
            ship.y + 12,
            1.4
          );
        }
      }

      // Shield bubble when shield > 0 (Death Star Lv 7)
      if (ship.shield > 0) {
        const sRatio = ship.shield / Math.max(1, ship.maxShield);
        this.worldGraphics.lineStyle(1.8, 0x38bdf8, 0.35 + 0.35 * sRatio);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 20);
      }

      if (ship.hp < ship.maxHp || (ship.maxShield > 0 && ship.shield < ship.maxShield)) {
        const bw = 28;
        if (ship.maxShield > 0 && ship.shield > 0) {
          this.worldGraphics.fillStyle(0x0f172a, 0.85);
          this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 29, bw, 2.5);
          this.worldGraphics.fillStyle(0x38bdf8, 1);
          this.worldGraphics.fillRect(
            ship.x - bw / 2,
            ship.y - 29,
            bw * Math.max(0, ship.shield / ship.maxShield),
            2.5
          );
        }
        this.worldGraphics.fillStyle(0x0f172a, 0.85);
        this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 24, bw, 3.5);
        this.worldGraphics.fillStyle(0x22c55e, 1);
        this.worldGraphics.fillRect(
          ship.x - bw / 2,
          ship.y - 24,
          bw * Math.max(0, ship.hp / ship.maxHp),
          3.5
        );
      }
    } else if (ship.isDestroyerFactory) {
      // Lv 6: Usine à destroyer en orbite — ronde et argentée
      if (ship.shield > 0) {
        const shieldAlpha = 0.14 + 0.16 * (ship.shield / Math.max(1, ship.maxShield));
        this.worldGraphics.fillStyle(0x38bdf8, shieldAlpha);
        this.worldGraphics.fillCircle(ship.x, ship.y, 17);
      }
      const bodyColor = ship.hitFlash > 0 ? 0xffffff : 0xe2e8f0;
      this.worldGraphics.fillStyle(bodyColor, 1);
      this.worldGraphics.fillCircle(ship.x, ship.y, 14);
      this.worldGraphics.lineStyle(2.2, faction.colorHex, 0.95);
      this.worldGraphics.strokeCircle(ship.x, ship.y, 14);
      this.worldGraphics.lineStyle(1.4, 0x475569, 0.9);
      this.worldGraphics.strokeCircle(ship.x, ship.y, 8);
      this.worldGraphics.fillStyle(faction.colorHex, 0.95);
      this.worldGraphics.fillCircle(ship.x, ship.y, 3.5);

      if (ship.hp < ship.maxHp || (ship.maxShield > 0 && ship.shield < ship.maxShield)) {
        const bw = 24;
        if (ship.maxShield > 0 && ship.shield > 0) {
          this.worldGraphics.fillStyle(0x0f172a, 0.85);
          this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 24, bw, 2.5);
          this.worldGraphics.fillStyle(0x38bdf8, 1);
          this.worldGraphics.fillRect(
            ship.x - bw / 2,
            ship.y - 24,
            bw * Math.max(0, ship.shield / ship.maxShield),
            2.5
          );
        }
        this.worldGraphics.fillStyle(0x0f172a, 0.85);
        this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 20, bw, 3);
        this.worldGraphics.fillStyle(0x22c55e, 1);
        this.worldGraphics.fillRect(
          ship.x - bw / 2,
          ship.y - 20,
          bw * Math.max(0, ship.hp / ship.maxHp),
          3
        );
      }
    } else if (ship.isDestroyer) {
      // Destroyers Lv 0..5
      let bodyColor = faction.colorHex;
      let strokeColor = 0x050814;
      let strokeWidth = 1.6;

      if (ship.destroyerLevel === 1) {
        bodyColor = 0xfb923c; // Orangé
        strokeColor = 0x7c2d12;
      } else if (ship.destroyerLevel === 2) {
        bodyColor = 0xe2e8f0; // Argenté
        strokeColor = 0x475569;
        strokeWidth = 2.0;
      } else if (ship.destroyerLevel >= 3) {
        bodyColor = 0xfacc15; // Doré (Lv 3, 4, 5)
        strokeColor = 0xffffff;
        strokeWidth = 2.4;
      }

      if (ship.hitFlash > 0) bodyColor = 0xffffff;

      // Golden circles: Lv 3 has 1 golden circle, Lv 4 & 5 have 3 visible golden circles
      if (ship.destroyerLevel === 3) {
        this.worldGraphics.lineStyle(1.8, 0xfacc15, 0.9 * baseAlpha);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 17);
      } else if (ship.destroyerLevel >= 4) {
        this.worldGraphics.lineStyle(1.5, 0xfacc15, 0.92 * baseAlpha);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 15.5);
        this.worldGraphics.lineStyle(1.5, 0xfde047, 0.78 * baseAlpha);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 19);
        this.worldGraphics.lineStyle(1.4, 0xfef08a, 0.65 * baseAlpha);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 22.5);
      }

      // Shield bubble when shield > 0
      if (ship.shield > 0) {
        const shieldAlpha =
          (0.2 + 0.2 * (ship.shield / Math.max(1, ship.maxShield))) * baseAlpha;
        this.worldGraphics.fillStyle(0xfef08a, shieldAlpha);
        this.worldGraphics.fillCircle(ship.x, ship.y, 16);
      }

      // Cloaked player indicator ring for Lv 5
      if (isCloakedPlayer) {
        this.worldGraphics.lineStyle(1.3, 0x38bdf8, 0.55);
        this.worldGraphics.strokeCircle(ship.x, ship.y, 13);
      }

      const pts = [
        { lx: 14, ly: 0 },
        { lx: 3, ly: 7 },
        { lx: -11, ly: 8 },
        { lx: -8, ly: 0 },
        { lx: -11, ly: -8 },
        { lx: 3, ly: -7 },
      ].map(
        (p) =>
          new Phaser.Math.Vector2(
            ship.x + p.lx * cos - p.ly * sin,
            ship.y + p.lx * sin + p.ly * cos
          )
      );

      this.worldGraphics.fillStyle(bodyColor, baseAlpha);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(strokeWidth, strokeColor, baseAlpha);
      this.worldGraphics.strokePoints(pts, true);

      this.worldGraphics.fillStyle(faction.colorHex, 0.95 * baseAlpha);
      this.worldGraphics.fillCircle(ship.x, ship.y, 3.2);

      if (ship.hp < ship.maxHp) {
        const bw = 22;
        this.worldGraphics.fillStyle(0x0f172a, 0.85);
        this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 17, bw, 3);
        this.worldGraphics.fillStyle(0x22c55e, 1);
        this.worldGraphics.fillRect(
          ship.x - bw / 2,
          ship.y - 17,
          bw * Math.max(0, ship.hp / ship.maxHp),
          3
        );
      }
    } else {
      // Standard fighter dart
      const fillCol = ship.hitFlash > 0 ? 0xffffff : faction.colorHex;
      const pts = [
        { lx: 6.8, ly: 0 },
        { lx: -4.8, ly: 4.4 },
        { lx: -2.4, ly: 0 },
        { lx: -4.8, ly: -4.4 },
      ].map(
        (p) =>
          new Phaser.Math.Vector2(
            ship.x + p.lx * cos - p.ly * sin,
            ship.y + p.lx * sin + p.ly * cos
          )
      );

      this.worldGraphics.fillStyle(fillCol, 1);
      this.worldGraphics.fillPoints(pts, true);
      this.worldGraphics.lineStyle(1, 0x050814, 0.9);
      this.worldGraphics.strokePoints(pts, true);

      if (ship.hp < ship.maxHp) {
        const bw = 11;
        this.worldGraphics.fillStyle(0x0f172a, 0.85);
        this.worldGraphics.fillRect(ship.x - bw / 2, ship.y - 10, bw, 2);
        this.worldGraphics.fillStyle(0x22c55e, 1);
        this.worldGraphics.fillRect(
          ship.x - bw / 2,
          ship.y - 10,
          bw * Math.max(0, ship.hp / ship.maxHp),
          2
        );
      }
    }

    // Weak-point killer badge: 1 small golden star instead of chevrons!
    if (ship.hasStar) {
      const off = ship.isDestroyer ? -16 : -9;
      const sx = ship.x + off * cos;
      const sy = ship.y + off * sin;
      const starPts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 4.6 : 2.1;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        starPts.push(
          new Phaser.Math.Vector2(sx + Math.cos(a) * r, sy + Math.sin(a) * r)
        );
      }
      this.worldGraphics.fillStyle(0xfde047, 1);
      this.worldGraphics.fillPoints(starPts, true);
      this.worldGraphics.lineStyle(0.9, 0x713f12, 1);
      this.worldGraphics.strokePoints(starPts, true);
    } else if (ship.chevrons > 0) {
      // Yellow Chevrons (200% = 1, 300% = 2, 400% = 3)
      const baseOffset = ship.isDestroyer ? -13 : -8;
      this.worldGraphics.lineStyle(1.6, 0xfacc15, 1);
      for (let c = 0; c < ship.chevrons; c++) {
        const off = baseOffset - c * 3.4;
        const cx = ship.x + off * cos;
        const cy = ship.y + off * sin;
        const wing = 3.2;
        const back = 2.2;
        const x1 = cx - back * cos - wing * sin;
        const y1 = cy - back * sin + wing * cos;
        const x2 = cx - back * cos + wing * sin;
        const y2 = cy - back * sin - wing * cos;
        this.worldGraphics.lineBetween(x1, y1, cx, cy);
        this.worldGraphics.lineBetween(cx, cy, x2, y2);
      }
    }
  }

  private getBuildingLabel(idx: number): Phaser.GameObjects.Text {
    while (this.buildingLabelPool.length <= idx) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '9px',
          fontStyle: '700',
          color: '#FFFFFF',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);
      this.buildingLabelPool.push(t);
    }
    return this.buildingLabelPool[idx];
  }

  private renderFloatingLabels() {
    const labels = this.sim.floatingLabels;
    for (let i = 0; i < labels.length; i++) {
      const fl = labels[i];
      while (this.labelPool.length <= i) {
        const t = this.add
          .text(0, 0, '', {
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
            fontStyle: '700',
            color: '#FACC15',
            stroke: '#050814',
            strokeThickness: 3,
          })
          .setOrigin(0.5, 0.5);
        this.labelPool.push(t);
      }
      const txt = this.labelPool[i];
      txt
        .setText(fl.text)
        .setColor(fl.colorCss)
        .setAlpha(Math.max(0, fl.ttl / fl.maxTtl))
        .setPosition(fl.x, fl.y)
        .setVisible(true);
    }
    for (let i = labels.length; i < this.labelPool.length; i++) {
      this.labelPool[i].setVisible(false);
    }
  }
}
