import { Vector2D } from '../../math/Vector2D';
import { Plant } from '../Plant';

export class Bush extends Plant {
  public readonly speciesName: string = 'Arbusto';
  private static sprite: HTMLImageElement | null = null;
  private readonly maxSpriteSize: number = 22;

  constructor(position: Vector2D) {
    // Radio máx: 8px | Crecimiento: 0.10/s
    super(position, 8, 0.10);

    if (!Bush.sprite) {
      Bush.sprite = new Image();
      Bush.sprite.src = '/sprites/arbusto.png';
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isAlive) return;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const scale = 0.2 + this.growth * 0.8;
    const currentSize = this.maxSpriteSize * scale;

    if (Bush.sprite && Bush.sprite.complete && Bush.sprite.naturalWidth > 0) {
      ctx.drawImage(
        Bush.sprite,
        this.position.x - currentSize / 2,
        this.position.y - currentSize / 2,
        currentSize,
        currentSize
      );
    } else {
      // Fallback: conjunto redondeado verde oliva
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }
}