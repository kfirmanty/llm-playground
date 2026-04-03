export const ABILITIES = [
  "strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma",
] as const;

export const SKILL_ABILITIES: Record<string, string> = {
  athletics: "strength",
  acrobatics: "dexterity",
  sleight_of_hand: "dexterity",
  stealth: "dexterity",
  arcana: "intelligence",
  history: "intelligence",
  investigation: "intelligence",
  nature: "intelligence",
  religion: "intelligence",
  animal_handling: "wisdom",
  insight: "wisdom",
  medicine: "wisdom",
  perception: "wisdom",
  survival: "wisdom",
  deception: "charisma",
  intimidation: "charisma",
  performance: "charisma",
  persuasion: "charisma",
};

export const PROFICIENCY_BY_LEVEL = [
  2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6,
];

export const CLASS_HIT_DICE: Record<string, number> = {
  barbarian: 12, bard: 8, cleric: 8, druid: 8, fighter: 10, monk: 8,
  paladin: 10, ranger: 10, rogue: 8, sorcerer: 6, warlock: 8, wizard: 6,
};

export const CLASS_SAVE_PROFICIENCIES: Record<string, string[]> = {
  barbarian: ["strength", "constitution"],
  bard: ["dexterity", "charisma"],
  cleric: ["wisdom", "charisma"],
  druid: ["intelligence", "wisdom"],
  fighter: ["strength", "constitution"],
  monk: ["strength", "dexterity"],
  paladin: ["wisdom", "charisma"],
  ranger: ["strength", "dexterity"],
  rogue: ["dexterity", "intelligence"],
  sorcerer: ["constitution", "charisma"],
  warlock: ["wisdom", "charisma"],
  wizard: ["intelligence", "wisdom"],
};

export const RACE_ABILITY_BONUSES: Record<string, Record<string, number>> = {
  human: { strength: 1, dexterity: 1, constitution: 1, intelligence: 1, wisdom: 1, charisma: 1 },
  elf: { dexterity: 2, intelligence: 1 },
  dwarf: { constitution: 2, wisdom: 1 },
  halfling: { dexterity: 2, charisma: 1 },
  half_orc: { strength: 2, constitution: 1 },
  tiefling: { intelligence: 1, charisma: 2 },
  dragonborn: { strength: 2, charisma: 1 },
  gnome: { intelligence: 2, constitution: 1 },
  half_elf: { charisma: 2, dexterity: 1, wisdom: 1 },
};

export const CLASS_SKILL_OPTIONS: Record<string, string[]> = {
  barbarian: ["animal_handling", "athletics", "intimidation", "nature", "perception", "survival"],
  bard: Object.keys(SKILL_ABILITIES),
  cleric: ["history", "insight", "medicine", "persuasion", "religion"],
  druid: ["arcana", "animal_handling", "insight", "medicine", "nature", "perception", "religion", "survival"],
  fighter: ["acrobatics", "animal_handling", "athletics", "history", "insight", "intimidation", "perception", "survival"],
  monk: ["acrobatics", "athletics", "history", "insight", "religion", "stealth"],
  paladin: ["athletics", "insight", "intimidation", "medicine", "persuasion", "religion"],
  ranger: ["animal_handling", "athletics", "insight", "investigation", "nature", "perception", "stealth", "survival"],
  rogue: ["acrobatics", "athletics", "deception", "insight", "intimidation", "investigation", "perception", "performance", "persuasion", "sleight_of_hand", "stealth"],
  sorcerer: ["arcana", "deception", "insight", "intimidation", "persuasion", "religion"],
  warlock: ["arcana", "deception", "history", "intimidation", "investigation", "nature", "religion"],
  wizard: ["arcana", "history", "insight", "investigation", "medicine", "religion"],
};

export const CLASS_SKILL_COUNT: Record<string, number> = {
  barbarian: 2, bard: 3, cleric: 2, druid: 2, fighter: 2, monk: 2,
  paladin: 2, ranger: 3, rogue: 4, sorcerer: 2, warlock: 2, wizard: 2,
};

export const CLASS_STARTING_EQUIPMENT: Record<string, { name: string; properties: Record<string, string> }[]> = {
  fighter: [
    { name: "Longsword", properties: { damage: "1d8", type: "slashing" } },
    { name: "Shield", properties: { ac_bonus: "2" } },
    { name: "Chain Mail", properties: { ac: "16", type: "heavy" } },
  ],
  wizard: [
    { name: "Quarterstaff", properties: { damage: "1d6", type: "bludgeoning" } },
    { name: "Spellbook", properties: {} },
    { name: "Robes", properties: { ac: "11", type: "none" } },
  ],
  rogue: [
    { name: "Shortsword", properties: { damage: "1d6", type: "piercing", finesse: "true" } },
    { name: "Shortbow", properties: { damage: "1d6", type: "piercing" } },
    { name: "Leather Armor", properties: { ac: "11", type: "light" } },
  ],
  cleric: [
    { name: "Mace", properties: { damage: "1d6", type: "bludgeoning" } },
    { name: "Shield", properties: { ac_bonus: "2" } },
    { name: "Scale Mail", properties: { ac: "14", type: "medium" } },
  ],
  ranger: [
    { name: "Longbow", properties: { damage: "1d8", type: "piercing" } },
    { name: "Shortsword", properties: { damage: "1d6", type: "piercing", finesse: "true" } },
    { name: "Leather Armor", properties: { ac: "11", type: "light" } },
  ],
  bard: [
    { name: "Rapier", properties: { damage: "1d8", type: "piercing", finesse: "true" } },
    { name: "Leather Armor", properties: { ac: "11", type: "light" } },
  ],
  paladin: [
    { name: "Longsword", properties: { damage: "1d8", type: "slashing" } },
    { name: "Shield", properties: { ac_bonus: "2" } },
    { name: "Chain Mail", properties: { ac: "16", type: "heavy" } },
  ],
  barbarian: [
    { name: "Greataxe", properties: { damage: "1d12", type: "slashing" } },
    { name: "Hide Armor", properties: { ac: "12", type: "medium" } },
  ],
  druid: [
    { name: "Scimitar", properties: { damage: "1d6", type: "slashing", finesse: "true" } },
    { name: "Wooden Shield", properties: { ac_bonus: "2" } },
    { name: "Leather Armor", properties: { ac: "11", type: "light" } },
  ],
  monk: [
    { name: "Shortsword", properties: { damage: "1d6", type: "piercing", finesse: "true" } },
  ],
  sorcerer: [
    { name: "Dagger", properties: { damage: "1d4", type: "piercing", finesse: "true" } },
  ],
  warlock: [
    { name: "Light Crossbow", properties: { damage: "1d8", type: "piercing" } },
    { name: "Leather Armor", properties: { ac: "11", type: "light" } },
  ],
};

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function proficiencyBonus(level: number): number {
  return PROFICIENCY_BY_LEVEL[Math.min(level, 20) - 1] ?? 2;
}
