
import type { CharacterId } from "./characters";
import { CHARACTER_CARDS, type Card } from "./cards";
export type Stats = {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
};

export const BASE_STATS: Record<CharacterId, Stats> = {
  cat: { hp: 110, attack: 30, defense: 25, speed: 35 },
  dragon: { hp: 100, attack: 40, defense: 20, speed: 25 },
  tiger: { hp: 100, attack: 30, defense: 25, speed: 15 },
  boar: { hp: 95, attack: 26, defense: 18, speed: 16 },
  horse: { hp: 85, attack: 28, defense: 14, speed: 28 },
  ox: { hp: 115, attack: 20, defense: 20, speed: 10 },
  rooster: { hp: 80, attack: 22, defense: 14, speed: 24 },
  dog: { hp: 95, attack: 18, defense: 20, speed: 7 },
  monkey: { hp: 80, attack: 20, defense: 15, speed: 25 },
  snake: { hp: 85, attack: 22, defense: 15, speed: 18 },
  rat: { hp: 70, attack: 18, defense: 10, speed: 27 },
  rabbit: { hp: 80, attack: 18, defense: 12, speed: 15 },
  sheep: { hp: 100, attack: 10, defense: 10, speed: 5 },
};

export type BattleFighter = {
  characterId: CharacterId;
  name: string;
  stats: Stats;
};

export type BattleAction = {
  turn: number;
  actor: string;
  target: string;
  card: string;
  damage: number;
  note: string;
  actorHp: number;
  targetHp: number;
};

export type BattleResult = {
  winner: string;
  loser: string;
  turns: number;
  myFinalHp: number;
  opponentFinalHp: number;
  log: BattleAction[];
};

export function runAutoBattle(
  first: BattleFighter,
  second: BattleFighter,
  rng: () => number = Math.random,
): BattleResult {
  const a = {
    ...first,
    hp: first.stats.hp,
    maxHp: first.stats.hp,
    defenseDown: 0,
    guard: false,
    poison: 0,
  };
  const b = {
    ...second,
    hp: second.stats.hp,
    maxHp: second.stats.hp,
    defenseDown: 0,
    guard: false,
    poison: 0,
  };

  const log: BattleAction[] = [];
  const order = first.stats.speed >= second.stats.speed ? [a, b] : [b, a];

  for (let turn = 1; turn <= 20 && a.hp > 0 && b.hp > 0; turn++) {
    for (const actor of order) {
      const target = actor === a ? b : a;
      if (actor.hp <= 0 || target.hp <= 0) continue;

      if (target.poison > 0) {
        const poisonDamage = Math.min(target.hp, target.poison);
        target.hp -= poisonDamage;
        log.push({
          turn,
          actor: actor.name,
          target: target.name,
          card: "毒の継続ダメージ",
          damage: poisonDamage,
          note: "毒ダメージ",
          actorHp: actor.hp,
          targetHp: target.hp,
        });
        if (target.hp <= 0) break;
      }

      const cards = CHARACTER_CARDS[actor.characterId];
      const card: Card = cards[Math.floor(rng() * cards.length)];

      let attack = actor.stats.attack;
      if (actor.characterId === "boar") {
        attack *= 1 + (1 - actor.hp / actor.maxHp) * 0.45;
      }
      if (actor.characterId === "rat" && target.characterId === "cat") {
        attack *= 1.35;
      }
      if (actor.characterId === "tiger") attack *= 1.08;

      const coefficient = card.coefficient;
      if (
        actor.characterId === "dragon" &&
        card.effect === "none" &&
        coefficient >= 1.45
      ) {
        actor.hp = Math.max(1, actor.hp - 4);
      }

      let damage = Math.max(
        1,
        Math.floor(
          attack * coefficient -
            (target.stats.defense - target.defenseDown),
        ),
      );

      if (target.guard) {
        damage = Math.max(1, Math.floor(damage * 0.55));
        target.guard = false;
      }

      if (
        (target.characterId === "rooster" ||
          target.characterId === "monkey") &&
        rng() < 0.15
      ) {
        damage = 0;
      }

      damage = Math.min(target.hp, damage);
      target.hp -= damage;

      let note = damage === 0 ? "攻撃を回避した" : "攻撃が命中";

      if (card.effect === "guard") {
        actor.guard = true;
        note += "。次の攻撃を軽減";
      }

      if (card.effect === "weaken") {
        target.defenseDown = Math.max(target.defenseDown, 4);
        note += "。相手の防御力を低下";
      }

      if (actor.characterId === "snake" && rng() < 0.35) {
        target.poison = Math.max(target.poison, 5);
        note += "。毒を付与";
      }

      if (actor.characterId === "dog" && card.effect === "guard") {
        const counter = Math.min(
          target.hp,
          Math.max(1, Math.floor(actor.stats.defense * 0.35)),
        );
        target.hp -= counter;
        note += `。反撃で${counter}ダメージ`;
      }

      if (actor.characterId === "rabbit" && rng() < 0.2 && target.hp > 0) {
        const extra = Math.min(
          target.hp,
          Math.max(1, Math.floor(actor.stats.attack * 0.35)),
        );
        target.hp -= extra;
        damage += extra;
        note += `。追加攻撃${extra}ダメージ`;
      }

      log.push({
        turn,
        actor: actor.name,
        target: target.name,
        card: card.name,
        damage,
        note,
        actorHp: actor.hp,
        targetHp: target.hp,
      });
    }
  }

  const ratioA = a.hp / a.maxHp;
  const ratioB = b.hp / b.maxHp;

  const winner =
    a.hp <= 0
      ? b
      : b.hp <= 0
        ? a
        : ratioA >= ratioB
          ? a
          : b;

  const loser = winner === a ? b : a;

  return {
    winner: winner.name,
    loser: loser.name,
    turns: Math.max(1, Math.max(...log.map((x) => x.turn), 0)),
    myFinalHp: a.hp,
    opponentFinalHp: b.hp,
    log,
  };
}
