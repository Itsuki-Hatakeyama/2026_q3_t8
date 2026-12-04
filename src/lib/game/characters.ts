/**
 * キャラとティア（要件 3.3 表3-1）
 */

/** ティア（レアリティ）。G が最高 */
export const TIERS = ["G", "S", "A", "B", "C", "D"] as const;
export type Tier = (typeof TIERS)[number];

export const CHARACTERS = [
  { id: "cat", name: "猫", tier: "G" }, // シークレット。7日達成時のみ排出
  { id: "dragon", name: "竜", tier: "S" },
  { id: "tiger", name: "トラ", tier: "A" },
  { id: "boar", name: "いのしし", tier: "B" },
  { id: "horse", name: "うま", tier: "B" },
  { id: "ox", name: "うし", tier: "B" },
  { id: "rooster", name: "とり", tier: "C" },
  { id: "dog", name: "いぬ", tier: "C" },
  { id: "monkey", name: "さる", tier: "C" },
  { id: "snake", name: "へび", tier: "C" },
  { id: "rat", name: "ねずみ", tier: "D" },
  { id: "rabbit", name: "うさぎ", tier: "D" },
  { id: "sheep", name: "ひつじ", tier: "D" },
] as const satisfies readonly { id: string; name: string; tier: Tier }[];

export type Character = (typeof CHARACTERS)[number];
export type CharacterId = Character["id"];

export function getCharacter(id: CharacterId): Character {
  const character = CHARACTERS.find((c) => c.id === id);
  if (!character) throw new Error(`Unknown character: ${id}`);
  return character;
}

export function getCharactersByTier(tier: Tier): Character[] {
  return CHARACTERS.filter((c) => c.tier === tier);
}
