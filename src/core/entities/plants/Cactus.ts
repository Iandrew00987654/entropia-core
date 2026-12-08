import { Vector2D } from '../../math/Vector2D';
import { Plant } from '../Plant';

export class Cactus extends Plant {
  public readonly speciesName: string = 'Cactus';
  private static sprite: HTMLImageElement | null = null;
  private readonly maxSpriteSize: number = 26;

  constructor(position: Vector2D) {
    // Radio máx: 10px | Crecimiento: 0.04/s (árido)
    super(position, 10, 0.04);

    if (!Cactus.sprite) {
      Cactus.sprite = new Image();
      Cactus.sprite.src = '/sprites/cactus.png';
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const scale = 0.2 + this.growth * 0.8;
    const currentSize = this.maxSpriteSize * scale;

    if (Cactus.sprite && Cactus.sprite.complete && Cactus.sprite.naturalWidth > 0) {
      ctx.drawImage(
        Cactus.sprite,
        this.position.x - currentSize / 2,
        this.position.y - currentSize / 2,
        currentSize,
        currentSize
      );
    } else {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }
}