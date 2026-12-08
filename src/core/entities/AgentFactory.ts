import { Vector2D } from '../math/Vector2D';
import { Entity } from '../entities/Entity';
import { Environment } from '../world/Environment';
import { BiomeType } from '../world/Biome';
import { Animal } from '../entities/Animal';
import { Plant } from '../entities/Plant';

// Plantas
import { Grass } from '../entities/plants/Grass';
import { Tree } from '../entities/plants/Tree';
import { Bush } from '../entities/plants/Bush';
import { Cactus } from '../entities/plants/Cactus';

// Animales
import { Rabbit } from '../entities/animals/Rabbit';
import { Fox } from '../entities/animals/Fox';
import { Deer } from '../entities/animals/Deer';
import { Wolf } from '../entities/animals/Wolf';
import { Lizard } from '../entities/animals/Lizard';
import { Frog } from '../entities/animals/Frog';

export class AgentFactory {
  // --- FACTORY METHODS ---
  public static createGrass(pos: Vector2D): Grass { return new Grass(pos); }
  public static createTree(pos: Vector2D): Tree { return new Tree(pos); }
  public static createBush(pos: Vector2D): Bush { return new Bush(pos); }
  public static createCactus(pos: Vector2D): Cactus { return new Cactus(pos); }

  public static createRabbit(pos: Vector2D): Rabbit { return new Rabbit(pos); }
  public static createFox(pos: Vector2D): Fox { return new Fox(pos); }
  public static createDeer(pos: Vector2D): Deer { return new Deer(pos); }
  public static createWolf(pos: Vector2D): Wolf { return new Wolf(pos); }
  public static createLizard(pos: Vector2D): Lizard { return new Lizard(pos); }
  public static createFrog(pos: Vector2D): Frog { return new Frog(pos); }

  // --- GENERACIÓN SEGÚN LA MATRIZ DE BIOMAS ---
  public static createInitialPopulation(environment: Environment): Entity[] {
    const initialEntities: Entity[] = [];

    for (let r = 0; r < environment.rows; r++) {
      for (let c = 0; c < environment.cols; c++) {
        const cell = environment.getCell(c, r);
        if (!cell) continue;

        const position = environment.getCellCenterWorldPos(c, r);
        const randPlant = Math.random();
        const randAnimal = Math.random();

        let newPlant: Entity | null = null;
        let newAnimal: Entity | null = null;

        // 1. GENERACIÓN DE FLORA
        if (cell.canGrowPlant()) {
          switch (cell.biome.type) {
            case BiomeType.FOREST:
              if (randPlant < 0.25) newPlant = this.createTree(position);
              else if (randPlant < 0.45) newPlant = this.createBush(position);
              else if (randPlant < 0.65) newPlant = this.createGrass(position);
              break;

            case BiomeType.GRASSLAND:
              if (randPlant < 0.40) newPlant = this.createGrass(position);
              else if (randPlant < 0.60) newPlant = this.createBush(position);
              else if (randPlant < 0.65) newPlant = this.createTree(position); // Raro
              break;

            case BiomeType.DESERT:
              if (randPlant < 0.15) newPlant = this.createCactus(position);
              else if (randPlant < 0.25) newPlant = this.createBush(position); // Arbusto seco
              break;

            case BiomeType.WETLAND:
              if (randPlant < 0.35) newPlant = this.createGrass(position);
              else if (randPlant < 0.55) newPlant = this.createBush(position);
              break;

            case BiomeType.TUNDRA:
              if (randPlant < 0.10) newPlant = this.createGrass(position); // Escasa
              else if (randPlant < 0.25) newPlant = this.createBush(position);
              break;

            case BiomeType.MOUNTAIN:
              if (randPlant < 0.08) newPlant = this.createTree(position); // Aislado
              else if (randPlant < 0.25) newPlant = this.createGrass(position);
              break;
          }
        }

        // 2. GENERACIÓN DE FAUNA
        switch (cell.biome.type) {
          case BiomeType.FOREST:
            if (randAnimal < 0.04) newAnimal = this.createRabbit(position);
            else if (randAnimal < 0.065) newAnimal = this.createDeer(position);
            else if (randAnimal < 0.08) newAnimal = this.createFox(position);
            else if (randAnimal < 0.09) newAnimal = this.createWolf(position);
            break;

          case BiomeType.GRASSLAND:
            if (randAnimal < 0.05) newAnimal = this.createRabbit(position);
            else if (randAnimal < 0.08) newAnimal = this.createDeer(position);
            else if (randAnimal < 0.095) newAnimal = this.createFox(position);
            else if (randAnimal < 0.105) newAnimal = this.createWolf(position);
            break;

          case BiomeType.DESERT:
            if (randAnimal < 0.04) newAnimal = this.createLizard(position);
            else if (randAnimal < 0.048) newAnimal = this.createFox(position); // Escaso
            break;

          case BiomeType.WETLAND:
            if (randAnimal < 0.05) newAnimal = this.createFrog(position);
            else if (randAnimal < 0.075) newAnimal = this.createRabbit(position);
            else if (randAnimal < 0.085) newAnimal = this.createFox(position); // Escaso
            break;

          case BiomeType.TUNDRA:
            if (randAnimal < 0.04) newAnimal = this.createRabbit(position);
            else if (randAnimal < 0.055) newAnimal = this.createWolf(position);
            break;

          case BiomeType.MOUNTAIN:
            if (randAnimal < 0.035) newAnimal = this.createDeer(position);
            else if (randAnimal < 0.05) newAnimal = this.createWolf(position);
            break;
        }

        if (newPlant) {
          cell.setPlant(newPlant);
          initialEntities.push(newPlant);
        }

        if (newAnimal) {
          initialEntities.push(newAnimal);
        }
      }
    }

    return initialEntities;
  }

  // --- REHIDRATACIÓN COMPLETA PARA MARIADB ---
  public static rehydrateEntity(data: any, environment: Environment): Entity | null {
    const pos = new Vector2D(Number(data.pos_x), Number(data.pos_y));
    let entity: Entity | null = null;

    if (data.entity_type === 'ANIMAL') {
      switch (data.species_name) {
        case 'Conejo': entity = new Rabbit(pos); break;
        case 'Zorro': entity = new Fox(pos); break;
        case 'Ciervo': entity = new Deer(pos); break;
        case 'Lobo': entity = new Wolf(pos); break;
        case 'Lagartija': entity = new Lizard(pos); break;
        case 'Rana': entity = new Frog(pos); break;
      }
      if (entity && entity instanceof Animal) {
        entity.health = Number(data.health);
        entity.energy = Number(data.energy);
        entity.age = Number(data.age);
      }
    } else if (data.entity_type === 'PLANT') {
      switch (data.species_name) {
        case 'Hierba':
        case 'Hierba silvestre': entity = new Grass(pos); break;
        case 'Árbol': entity = new Tree(pos); break;
        case 'Arbusto': entity = new Bush(pos); break;
        case 'Cactus': entity = new Cactus(pos); break;
      }
      if (entity && entity instanceof Plant) {
        entity.growth = Number(data.growth);
        entity.age = Number(data.age);
        entity.radius = entity.maxRadius * (0.2 + entity.growth * 0.8);
        const cell = environment.getCellFromWorldPos(pos);
        cell?.setPlant(entity);
      }
    }

    if (entity && data.id) {
      (entity as any).id = data.id;
    }

    return entity;
  }
}