// En core/entities/Animal.ts
import { Vector2D } from '../math/Vector2D';
import { Environment } from '../world/Environment';
import { BiomeType } from '../world/Biome';
import { Entity } from './Entity';
import type { State } from '../ai/State';
import { Plant } from './Plant';

export abstract class Animal extends Entity {
  public velocity: Vector2D;
  public speed: number;
  public health: number;
  public maxHealth: number;

  public energy: number;
  public maxEnergy: number;
  public energyDrainRate: number = 4;

  public isPredator: boolean = false;
  public allowedBiomes: BiomeType[] = [];

  // Reproducción y ciclo de vida
  public reproductionCooldown: number = 0;
  public minReproductionAge: number = 20;
  public reproductionEnergyCost: number = 40;
  public reproductionEnergyThreshold: number = 70;
  public mateTarget: Animal | null = null;
  public offspringQueue: Animal[] = [];
  public maxAge: number = 300;

  public currentState: State<any> | null = null;

  constructor(
    position: Vector2D,
    radius: number,
    speed: number,
    maxHealth: number,
    allowedBiomes: BiomeType[] = [],
    isPredator: boolean = false,
    maxEnergy: number = 100
  ) {
    super(position, radius);
    this.velocity = new Vector2D(0, 0);
    this.speed = speed;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    this.maxEnergy = maxEnergy;
    this.energy = maxEnergy;
    this.allowedBiomes = allowedBiomes;
    this.isPredator = isPredator;
  }

  public changeState(newState: State<any>): void {
    if (this.currentState?.exit) {
      this.currentState.exit(this);
    }
    this.currentState = newState;
    if (this.currentState?.enter) {
      this.currentState.enter(this);
    }
  }

  public isReadyToMate(): boolean {
    return (
      this.isAlive &&
      this.age >= this.minReproductionAge &&
      this.energy >= this.reproductionEnergyThreshold &&
      this.reproductionCooldown <= 0
    );
  }

  // --- POLIMORFISMO DE DIETA Y CAZA ---
  /**
   * Determina si este animal puede alimentarse de esta planta.
   */
  public canEat(_plant: Plant): boolean {
    return false; // Por defecto los carnívoros no comen plantas
  }

  /**
   * Determina si este depredador puede dar caza a esta presa.
   */
  public canHunt(prey: Animal): boolean {
    return this.isPredator && !prey.isPredator;
  }

  /**
   * Evalúa si otro animal representa una amenaza letal directa.
   */
  public isThreat(other: Animal): boolean {
    return other.isPredator && other.canHunt(this);
  }

  public update(deltaTime: number, environment: Environment, entities: Entity[]): void {
    if (!this.isAlive) return;

    this.age += deltaTime;

    if (this.age >= this.maxAge) {
      this.die();
      return;
    }

    if (this.energy <= 0) {
      this.takeDamage(6 * deltaTime);
    }

    if (this.health <= 0) {
      this.die();
      return;
    }

    if (this.reproductionCooldown > 0) {
      this.reproductionCooldown -= deltaTime;
    }

    if (this.currentState) {
      this.currentState.update(this, deltaTime, environment, entities);
    }

    this.move(deltaTime);
  }

  protected move(deltaTime: number): void {
    const directionMagnitude = this.velocity.multiply(this.speed * deltaTime);
    this.position = this.position.add(directionMagnitude);

    if (this.velocity.x !== 0 || this.velocity.y !== 0) {
      this.energy = Math.max(0, this.energy - this.energyDrainRate * deltaTime);
    }
  }

  public takeDamage(amount: number): void {
    this.health -= amount;
    if (this.health <= 0) {
      this.health = 0;
      this.die();
    }
  }

  public isBiomeAllowed(biomeType: BiomeType): boolean {
    if (this.allowedBiomes.length === 0) return true;
    return this.allowedBiomes.includes(biomeType);
  }

  public keepInBoundsAndBiome(environment: Environment, deltaTime: number): boolean {
    let bounced = false;

    const stepX = this.velocity.x * this.speed * deltaTime;
    const stepY = this.velocity.y * this.speed * deltaTime;

    const marginX = this.velocity.x !== 0 ? Math.sign(this.velocity.x) * this.radius : 0;
    const marginY = this.velocity.y !== 0 ? Math.sign(this.velocity.y) * this.radius : 0;

    const nextX = this.position.x + stepX + marginX;
    const cellX = environment.getCellFromWorldPos(new Vector2D(nextX, this.position.y));
    const outX = nextX <= this.radius || nextX >= environment.width - this.radius;
    const invalidBiomeX = !cellX || !this.isBiomeAllowed(cellX.biome.type);

    if (outX || invalidBiomeX) {
      this.velocity = new Vector2D(-this.velocity.x, this.velocity.y);
      bounced = true;
    }

    const nextY = this.position.y + stepY + marginY;
    const cellY = environment.getCellFromWorldPos(new Vector2D(this.position.x, nextY));
    const outY = nextY <= this.radius || nextY >= environment.height - this.radius;
    const invalidBiomeY = !cellY || !this.isBiomeAllowed(cellY.biome.type);

    if (outY || invalidBiomeY) {
      this.velocity = new Vector2D(this.velocity.x, -this.velocity.y);
      bounced = true;
    }

    return bounced;
  }

  public abstract birthOffspring(): Animal;
  public abstract draw(ctx: CanvasRenderingContext2D): void;
}