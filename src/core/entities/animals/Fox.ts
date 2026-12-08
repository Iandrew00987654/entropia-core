import { Vector2D } from '../../math/Vector2D';
import { BiomeType } from '../../world/Biome';
import { Animal } from '../Animal';
import { WanderState } from '../../ai/states/WanderState';
import { ChaseState } from '../../ai/states/ChaseState';
import { RestState } from '../../ai/states/RestState';
import { MateState } from '../../ai/states/MateState';

export class Fox extends Animal {
  public readonly speciesName: string = 'Zorro';

  public wanderState: WanderState;
  public chaseState: ChaseState;
  public restState: RestState;
  public mateState: MateState;

  private static sprite: HTMLImageElement | null = null;

  constructor(position: Vector2D) {
    super(position, 9, 18, 80, [BiomeType.FOREST, BiomeType.GRASSLAND, BiomeType.DESERT, BiomeType.WETLAND], true, 100);

    
    this.minReproductionAge = 80;          // Adulto a partir de ~1.5 días
    this.reproductionEnergyThreshold = 85; // Requiere estar repleto (cacería reciente exitosa)
    this.reproductionEnergyCost = 55;
    this.reproductionCooldown = 50 + Math.random() * 20; // ~1 camada cada 1 o 2 días
    this.maxAge = 400;                     // Vive hasta ~3.3 días simulados

    this.energyDrainRate = 1.5;
    this.energy = 50 + Math.random() * 30;

    this.wanderState = new WanderState();
    this.chaseState = new ChaseState();
    this.restState = new RestState();
    this.mateState = new MateState();

    this.changeState(this.wanderState);

    if (!Fox.sprite) {
      Fox.sprite = new Image();
      Fox.sprite.src = '/sprites/zorro.png';
    }
  }
  public canHunt(prey: Animal): boolean {
  // El zorro no puede derribar a un ciervo adulto
    return !prey.isPredator && prey.speciesName !== 'Ciervo';
  }

  public birthOffspring(): Fox {
    const offset = new Vector2D((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
    const baby = new Fox(this.position.add(offset));
    baby.age = 0;
    baby.energy = 55;
    return baby;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (Fox.sprite && Fox.sprite.complete && Fox.sprite.naturalWidth > 0) {
      const spriteSize = 20;
      ctx.drawImage(
        Fox.sprite,
        this.position.x - spriteSize / 2,
        this.position.y - spriteSize / 2,
        spriteSize,
        spriteSize
      );
    } else {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (this.currentState === this.chaseState) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('⚡', this.position.x - 4, this.position.y - 12);
    }

    if (this.currentState === this.restState) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('zZ', this.position.x + 6, this.position.y - 8);
    }

    // ❤️ Cortejo del Zorro
    if (this.currentState === this.mateState) {
      ctx.font = '12px sans-serif';
      ctx.fillText('❤️', this.position.x - 5, this.position.y - 12);
    }

    ctx.restore();
  }
}