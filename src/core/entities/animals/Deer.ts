import { Vector2D } from '../../math/Vector2D';
import { BiomeType } from '../../world/Biome';
import { Animal } from '../Animal';
import { Plant } from '../Plant';
import { Tree } from '../plants/Tree';
import { Bush } from '../plants/Bush';
import { Grass } from '../plants/Grass';
import { WanderState } from '../../ai/states/WanderState';
import { EatPlantState } from '../../ai/states/EatPlantState';
import { FleeState } from '../../ai/states/FleeState';
import { RestState } from '../../ai/states/RestState';
import { MateState } from '../../ai/states/MateState';

export class Deer extends Animal {
  public readonly speciesName: string = 'Ciervo';
  public wanderState: WanderState;
  public eatState: EatPlantState;
  public fleeState: FleeState;
  public restState: RestState;
  public mateState: MateState;

  private static sprite: HTMLImageElement | null = null;

  constructor(position: Vector2D) {
    // Radio: 12, Velocidad: 42, Salud: 120, Biomas: Bosque, Pradera, Montaña
    super(position, 12, 42, 120, [BiomeType.FOREST, BiomeType.GRASSLAND, BiomeType.MOUNTAIN], false, 100);

    this.minReproductionAge = 80;
    this.reproductionEnergyThreshold = 80;
    this.reproductionEnergyCost = 50;
    this.reproductionCooldown = 60 + Math.random() * 20;
    this.maxAge = 420;

    this.energy = 50 + Math.random() * 30;

    this.wanderState = new WanderState();
    this.eatState = new EatPlantState();
    this.fleeState = new FleeState(130);
    this.restState = new RestState();
    this.mateState = new MateState();

    this.changeState(this.wanderState);

    if (!Deer.sprite) {
      Deer.sprite = new Image();
      Deer.sprite.src = '/sprites/Ciervo.png';
    }
  }

  // El ciervo ramonea árboles, arbustos y pasto
  public canEat(plant: Plant): boolean {
    return (
      plant.growth >= 0.4 &&
      (plant instanceof Tree || plant instanceof Bush || plant instanceof Grass)
    );
  }

  public birthOffspring(): Deer {
    const offset = new Vector2D((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
    const baby = new Deer(this.position.add(offset));
    baby.age = 0;
    baby.energy = 50;
    return baby;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const spriteSize = 30;
    if (Deer.sprite && Deer.sprite.complete && Deer.sprite.naturalWidth > 0) {
      ctx.drawImage(
        Deer.sprite,
        this.position.x - spriteSize / 2,
        this.position.y - spriteSize / 2,
        spriteSize,
        spriteSize
      );
    } else {
      ctx.fillStyle = '#a16207';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.currentState === this.eatState && this.eatState.eatingTimer > 0) {
      const progress = 1 - this.eatState.eatingTimer / this.eatState.requiredDuration;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(this.position.x - 8, this.position.y - 16, 16, 3);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(this.position.x - 8, this.position.y - 16, 16 * progress, 3);
    }

    if (this.currentState === this.restState) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('zZ', this.position.x + 8, this.position.y - 10);
    }

    if (this.currentState === this.fleeState) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('!', this.position.x - 3, this.position.y - 14);
    }

    if (this.currentState === this.mateState) {
      ctx.font = '12px sans-serif';
      ctx.fillText('❤️', this.position.x - 6, this.position.y - 14);
    }

    ctx.restore();
  }
}