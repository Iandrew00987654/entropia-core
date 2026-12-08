import { Vector2D } from '../../math/Vector2D';
import { BiomeType } from '../../world/Biome';
import { Animal } from '../Animal';
import { WanderState } from '../../ai/states/WanderState';
import { ChaseState } from '../../ai/states/ChaseState';
import { RestState } from '../../ai/states/RestState';
import { MateState } from '../../ai/states/MateState';

export class Wolf extends Animal {
  public readonly speciesName: string = 'Lobo';
  public wanderState: WanderState;
  public chaseState: ChaseState;
  public restState: RestState;
  public mateState: MateState;

  private static sprite: HTMLImageElement | null = null;

  constructor(position: Vector2D) {
    // Radio: 11, Velocidad: 18 (sprint 60+), Salud: 110, Biomas: Bosque, Pradera, Tundra, Montaña
    super(
      position,
      11,
      18,
      110,
      [BiomeType.FOREST, BiomeType.GRASSLAND, BiomeType.TUNDRA, BiomeType.MOUNTAIN],
      true,
      100
    );

    this.minReproductionAge = 90;
    this.reproductionEnergyThreshold = 85;
    this.reproductionEnergyCost = 55;
    this.reproductionCooldown = 70 + Math.random() * 20;
    this.maxAge = 450;

    this.energyDrainRate = 1.6;
    this.energy = 60 + Math.random() * 25;

    this.wanderState = new WanderState();
    this.chaseState = new ChaseState();
    this.restState = new RestState();
    this.mateState = new MateState();

    this.changeState(this.wanderState);

    if (!Wolf.sprite) {
      Wolf.sprite = new Image();
      Wolf.sprite.src = '/sprites/lobo.png';
    }
  }

  // El lobo es un cazador formidable: puede abatir ciervos, conejos y otros herbívoros
  public canHunt(prey: Animal): boolean {
    return !prey.isPredator;
  }

  public birthOffspring(): Wolf {
    const offset = new Vector2D((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
    const baby = new Wolf(this.position.add(offset));
    baby.age = 0;
    baby.energy = 55;
    return baby;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const spriteSize = 26;
    if (Wolf.sprite && Wolf.sprite.complete && Wolf.sprite.naturalWidth > 0) {
      ctx.drawImage(
        Wolf.sprite,
        this.position.x - spriteSize / 2,
        this.position.y - spriteSize / 2,
        spriteSize,
        spriteSize
      );
    } else {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.currentState === this.chaseState) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('⚡', this.position.x - 4, this.position.y - 14);
    }

    if (this.currentState === this.restState) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('zZ', this.position.x + 6, this.position.y - 10);
    }

    if (this.currentState === this.mateState) {
      ctx.font = '12px sans-serif';
      ctx.fillText('❤️', this.position.x - 5, this.position.y - 14);
    }

    ctx.restore();
  }
}