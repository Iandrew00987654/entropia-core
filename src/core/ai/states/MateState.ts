import type { State } from '../State';
import { Animal } from '../../entities/Animal';
import { Environment } from '../../world/Environment';
import { Entity } from '../../entities/Entity';
import { Vector2D } from '../../math/Vector2D';

export class MateState implements State<Animal> {
  public readonly name = 'MATING';
  private readonly contactDistance: number = 16;

  public enter(agent: Animal): void {
    // Aumentar ligeramente la velocidad para encontrarse con la pareja
    agent.speed *= 1.1;
  }

  public exit(agent: Animal): void {
    agent.speed /= 1.1;
    agent.mateTarget = null;
  }

  public update(agent: Animal, deltaTime: number, environment: Environment, entities: Entity[]): void {
    // 1. Prioridad absoluta: Si es presa y viene un depredador, abortar el cortejo para huir
    if (!agent.isPredator && this.hasNearbyThreat(agent, entities)) {
      if ((agent as any).fleeState) {
        agent.changeState((agent as any).fleeState);
      }
      return;
    }

    // 2. Validar que la pareja siga existiendo y conserve el apetito reproductivo
    const partner = agent.mateTarget;
    if (!partner || !partner.isAlive || !partner.isReadyToMate()) {
      this.abortMating(agent);
      return;
    }

    const dist = agent.distanceTo(partner);

    // 3. Contacto físico: ¡Apareamiento exitoso!
    if (dist <= agent.radius + partner.radius + 4) {
      this.reproduce(agent, partner, environment);
      return;
    }

    // 4. Desplazarse hacia la pareja
    const dir = partner.position.subtract(agent.position);
    const mag = Math.hypot(dir.x, dir.y);
    if (mag > 0) {
      agent.velocity = new Vector2D(dir.x / mag, dir.y / mag);
    }

    agent.keepInBoundsAndBiome(environment, deltaTime);
  }

  private reproduce(parentA: Animal, parentB: Animal, environment: Environment): void {
    // 1. Deducir energía y asignar cooldown reproductivo a ambos progenitores
    parentA.energy = Math.max(15, parentA.energy - parentA.reproductionEnergyCost);
    parentB.energy = Math.max(15, parentB.energy - parentB.reproductionEnergyCost);

    // Los conejos esperan ~18s, los zorros ~30s
    const cooldown = parentA.isPredator ? 32 : 18;
    parentA.reproductionCooldown = cooldown;
    parentB.reproductionCooldown = cooldown;

    // 2. Instanciar la cría mediante el método factory de la especie
    const baby = parentA.birthOffspring();

    // 3. Asegurar que la cría nazca dentro de un bioma legal
    const cell = environment.getCellFromWorldPos(baby.position);
    if (!cell || !baby.isBiomeAllowed(cell.biome.type)) {
      baby.position = parentA.position.clone();
    }

    // 4. Encolar la cría para que el SimulationEngine la incorpore
    parentA.offspringQueue.push(baby);

    // 5. Los padres vuelven a descansar o a vagar
    this.abortMating(parentA);
    this.abortMating(parentB);
  }

  private abortMating(agent: Animal): void {
    if (agent.energy < 25 && (agent as any).restState) {
      agent.changeState((agent as any).restState);
    } else if ((agent as any).wanderState) {
      agent.changeState((agent as any).wanderState);
    }
  }

  private hasNearbyThreat(agent: Animal, entities: Entity[]): boolean {
    for (const entity of entities) {
      if (entity !== agent && entity instanceof Animal && entity.isPredator && entity.isAlive) {
        if (agent.distanceTo(entity) < 100) return true;
      }
    }
    return false;
  }
}