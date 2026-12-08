import { Vector2D } from '../../math/Vector2D';
import { BiomeType } from '../../world/Biome';
import { Animal } from '../Animal';
import { WanderState } from '../../ai/states/WanderState';
import { EatPlantState } from '../../ai/states/EatPlantState';
import { FleeState } from '../../ai/states/FleeState';
import { RestState } from '../../ai/states/RestState';
import { MateState } from '../../ai/states/MateState';
import { Plant } from '../Plant';
import { Grass } from '../plants/Grass';
import { Bush } from '../plants/Bush';

export class Rabbit extends Animal {
  public readonly speciesName: string = 'Conejo';

  public wanderState: WanderState;
  public eatState: EatPlantState;
  public fleeState: FleeState;
  public restState: RestState;
  public mateState: MateState;

  private static sprite: HTMLImageElement | null = null;

  constructor(position: Vector2D) {
    super(position, 6, 22, 50, [BiomeType.GRASSLAND, BiomeType.FOREST, BiomeType.WETLAND, BiomeType.TUNDRA], false, 100);

     // --- EQUILIBRIO DEMOGRÁFICO AJUSTADO ---
    this.minReproductionAge = 60;          // Tarda medio día en ser adulto fértil
    this.reproductionEnergyThreshold = 80; // Debe tener la panza casi llena (>80%)
    this.reproductionEnergyCost = 50;      // El parto cuesta el 50% de su energía
    this.reproductionCooldown = 45 + Math.random() * 15; // 45 a 60 segundos entre partos
    this.maxAge = 300;                     // Esperanza de vida máxima: 2.5 días

    // Nace con energía moderada (debe comer antes de pensar en procrear)
    this.energy = 40 + Math.random() * 20;

    this.wanderState = new WanderState();
    this.eatState = new EatPlantState();
    this.fleeState = new FleeState(110);
    this.restState = new RestState();
    this.mateState = new MateState();

    this.changeState(this.wanderState);

    if (!Rabbit.sprite) {
      Rabbit.sprite = new Image();
      Rabbit.sprite.src = '/sprites/conejo.png';
    }
  }
  public canEat(plant: Plant): boolean {
  return plant.growth >= 0.4 && (plant instanceof Grass || plant instanceof Bush);
}

  public birthOffspring(): Rabbit {
    // Generar la cría con un leve offset espacial (±12px)
    const offset = new Vector2D((Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24);
    const baby = new Rabbit(this.position.add(offset));
    baby.age = 0;
    baby.energy = 50;
    return baby;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // 1. Sprite o Fallback
    if (Rabbit.sprite && Rabbit.sprite.complete && Rabbit.sprite.naturalWidth > 0) {
      const spriteSize = 16;
      ctx.drawImage(
        Rabbit.sprite,
        this.position.x - spriteSize / 2,
        this.position.y - spriteSize / 2,
        spriteSize,
        spriteSize
      );
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Feedback de Estados
    if (this.currentState === this.eatState && this.eatState.eatingTimer > 0) {
      const progress = 1 - (this.eatState.eatingTimer / this.eatState.requiredDuration);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(this.position.x - 7, this.position.y - 12, 14, 3);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(this.position.x - 7, this.position.y - 12, 14 * progress, 3);
    }

    if (this.currentState === this.restState) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('zZ', this.position.x + 4, this.position.y - 6);
    }

    if (this.currentState === this.fleeState) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('!', this.position.x - 3, this.position.y - 10);
    }

    // ❤️ Cortejo y Apareamiento
    if (this.currentState === this.mateState) {
      ctx.font = '11px sans-serif';
      ctx.fillText('❤️', this.position.x - 5, this.position.y - 10);
    }

    ctx.restore();
  }
}