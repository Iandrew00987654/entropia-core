// En core/entities/Animal.ts
import { Vector2D } from '../math/Vector2D';
import { Environment } from '../world/Environment';
import { BiomeType } from '../world/Biome';
import { Entity } from './Entity';
import  type  { State } from '../ai/State';

export abstract class Animal extends Entity {
  public velocity: Vector2D;
  public speed: number;
  public health: number;
  public maxHealth: number;
  public maxAge: number = 300;

  // Metabolismo
  public energy: number;
  public maxEnergy: number;
  public energyDrainRate: number = 4;

  // Rol ecológico
  public isPredator: boolean = false;
  public allowedBiomes: BiomeType[] = [];

  // --- 🧬 PARÁMETROS DE REPRODUCCIÓN ---
  public reproductionCooldown: number = 0;        // Temporizador de espera (en segundos)
  public minReproductionAge: number = 20;          // Edad mínima para ser fértil (segundos)
  public reproductionEnergyCost: number = 40;     // Energía que consume parir/aparearse
  public reproductionEnergyThreshold: number = 70;// Energía mínima requerida para cortejar
  public mateTarget: Animal | null = null;        // Pareja actual que está buscando
  public offspringQueue: Animal[] = [];           // Crías listas para ser agregadas al motor

  // Máquina de Estados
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

  /**
   * Comprueba si el animal está en condiciones biológicas óptimas para procrear.
   */
  public isReadyToMate(): boolean {
    return (
      this.isAlive &&
      this.age >= this.minReproductionAge &&
      this.energy >= this.reproductionEnergyThreshold &&
      this.reproductionCooldown <= 0
    );
  }

  public update(deltaTime: number, environment: Environment, entities: Entity[]): void {
    
    if (!this.isAlive) return;

    if (this.health <= 0) {
      this.die();
      return;
    }

    if (this.energy <= 0) {
      this.takeDamage(6 * deltaTime);
    }
    
    this.age += deltaTime;

    // Reducir el tiempo de espera reproductivo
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

  /**
   * Método polimórfico: cada especie concreta (Rabbit, Fox)
   * sabe instanciar una cría de su propia especie cerca de sus coordenadas.
   */
  public abstract birthOffspring(): Animal;

  public abstract draw(ctx: CanvasRenderingContext2D): void;
}