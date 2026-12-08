import { Vector2D } from '../../math/Vector2D';
import { BiomeType } from '../../world/Biome';
import { Animal } from '../Animal';
import { Plant } from '../Plant';
import { Grass } from '../plants/Grass';
import { Bush } from '../plants/Bush';
import { WanderState } from '../../ai/states/WanderState';
import { EatPlantState } from '../../ai/states/EatPlantState';
import { FleeState } from '../../ai/states/FleeState';
import { RestState } from '../../ai/states/RestState';
import { MateState } from '../../ai/states/MateState';

export class Frog extends Animal {
  public readonly speciesName: string = 'Rana';
  public wanderState: WanderState;
  public eatState: EatPlantState;
  public fleeState: FleeState;
  public restState: RestState;
  public mateState: MateState;

  private static sprite: HTMLImageElement | null = null;

  constructor(position: Vector2D) {
    // Radio: 5, Velocidad: 35, Salud: 35, Bioma: Solo Pantano
    super(position, 5, 35, 35, [BiomeType.WETLAND], false, 100);

    this.minReproductionAge = 45;
    this.reproductionEnergyThreshold = 75;
    this.reproductionEnergyCost = 40;
    this.reproductionCooldown = 35 + Math.random() * 20;
    this.maxAge = 260;

    this.energy = 45 + Math.random() * 25;

    this.wanderState = new WanderState();
    this.eatState = new EatPlantState();
    this.fleeState = new FleeState(90);
    this.restState = new RestState();
    this.mateState = new MateState();

    this.changeState(this.wanderState);

    if (!Frog.sprite) {
      Frog.sprite = new Image();
      Frog.sprite.src = '/sprites/Rana.png';
    }
  }

  // La rana consume hierba y brotes de arbustos del pantano
  public canEat(plant: Plant): boolean {
    return plant.growth >= 0.35 && (plant instanceof Grass || plant instanceof Bush);
  }

  public birthOffspring(): Frog {
    const offset = new Vector2D((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
    const baby = new Frog(this.position.add(offset));
    baby.age = 0;
    baby.energy = 50;
    return baby;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const spriteSize = 16;
    if (Frog.sprite && Frog.sprite.complete && Frog.sprite.naturalWidth > 0) {
      ctx.drawImage(
        Frog.sprite,
        this.position.x - spriteSize / 2,
        this.position.y - spriteSize / 2,
        spriteSize,
        spriteSize
      );
    } else {
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.currentState === this.eatState && this.eatState.eatingTimer > 0) {
      const progress = 1 - this.eatState.eatingTimer / this.eatState.requiredDuration;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(this.position.x - 6, this.position.y - 10, 12, 2.5);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(this.position.x - 6, this.position.y - 10, 12 * progress, 2.5);
    }

    if (this.currentState === this.restState) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('zZ', this.position.x + 4, this.position.y - 6);
    }

    if (this.currentState === this.fleeState) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('!', this.position.x - 3, this.position.y - 8);
    }

    if (this.currentState === this.mateState) {
      ctx.font = '10px sans-serif';
      ctx.fillText('❤️', this.position.x - 5, this.position.y - 8);
    }

    ctx.restore();
  }
}