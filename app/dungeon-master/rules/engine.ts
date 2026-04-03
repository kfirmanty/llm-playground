import { Character, CheckResult, AttackResult } from "../types";
import { roll, rollD20 } from "./dice";
import {
  SKILL_ABILITIES, ABILITIES, CLASS_HIT_DICE, CLASS_SAVE_PROFICIENCIES,
  CLASS_SKILL_OPTIONS, CLASS_SKILL_COUNT, CLASS_STARTING_EQUIPMENT,
  RACE_ABILITY_BONUSES, abilityModifier, proficiencyBonus,
} from "./data";

// Standard array for stat assignment
const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// Class → priority ability order for stat assignment
const CLASS_ABILITY_PRIORITY: Record<string, string[]> = {
  fighter: ["strength", "constitution", "dexterity", "wisdom", "charisma", "intelligence"],
  wizard: ["intelligence", "dexterity", "constitution", "wisdom", "charisma", "strength"],
  rogue: ["dexterity", "intelligence", "constitution", "wisdom", "charisma", "strength"],
  cleric: ["wisdom", "constitution", "strength", "charisma", "dexterity", "intelligence"],
  ranger: ["dexterity", "wisdom", "constitution", "strength", "intelligence", "charisma"],
  bard: ["charisma", "dexterity", "constitution", "wisdom", "intelligence", "strength"],
  paladin: ["strength", "charisma", "constitution", "wisdom", "dexterity", "intelligence"],
  barbarian: ["strength", "constitution", "dexterity", "wisdom", "charisma", "intelligence"],
  druid: ["wisdom", "constitution", "dexterity", "intelligence", "charisma", "strength"],
  monk: ["dexterity", "wisdom", "constitution", "strength", "charisma", "intelligence"],
  sorcerer: ["charisma", "constitution", "dexterity", "wisdom", "intelligence", "strength"],
  warlock: ["charisma", "constitution", "dexterity", "wisdom", "intelligence", "strength"],
};

export function createCharacter(
  race: string,
  characterClass: string,
  name: string
): Character {
  // Assign standard array based on class priority
  const priority = CLASS_ABILITY_PRIORITY[characterClass] ?? ABILITIES.slice();
  const abilities: Record<string, number> = {};
  priority.forEach((ability, i) => {
    abilities[ability] = STANDARD_ARRAY[i];
  });

  // Apply racial bonuses
  const raceBonuses = RACE_ABILITY_BONUSES[race] ?? {};
  for (const [ability, bonus] of Object.entries(raceBonuses)) {
    abilities[ability] = (abilities[ability] ?? 10) + bonus;
  }

  // Pick skill proficiencies
  const skillOptions = CLASS_SKILL_OPTIONS[characterClass] ?? [];
  const skillCount = CLASS_SKILL_COUNT[characterClass] ?? 2;
  const skills = skillOptions.slice(0, skillCount);

  // Calculate AC from equipment
  const equipment = (CLASS_STARTING_EQUIPMENT[characterClass] ?? []).map((item) => ({
    name: item.name,
    equipped: true,
    properties: item.properties,
  }));

  let ac = 10 + abilityModifier(abilities.dexterity ?? 10);
  for (const item of equipment) {
    if (item.properties.ac) {
      const armorAc = parseInt(item.properties.ac);
      if (item.properties.type === "heavy") {
        ac = armorAc;
      } else if (item.properties.type === "medium") {
        ac = armorAc + Math.min(abilityModifier(abilities.dexterity ?? 10), 2);
      } else if (item.properties.type === "light") {
        ac = armorAc + abilityModifier(abilities.dexterity ?? 10);
      }
    }
    if (item.properties.ac_bonus) {
      ac += parseInt(item.properties.ac_bonus);
    }
  }

  const hitDie = CLASS_HIT_DICE[characterClass] ?? 8;
  const conMod = abilityModifier(abilities.constitution ?? 10);
  const maxHp = hitDie + conMod;

  return {
    name,
    race,
    characterClass,
    level: 1,
    abilities,
    proficiencies: {
      skills,
      savingThrows: CLASS_SAVE_PROFICIENCIES[characterClass] ?? [],
      armor: [],
      weapons: [],
    },
    expertise: characterClass === "rogue" ? [skills[0], skills[1]].filter(Boolean) : [],
    ac,
    hp: { current: maxHp, max: maxHp },
    inventory: equipment,
    conditions: [],
    features: [],
  };
}

export function rollCheck(
  character: Character,
  checkType: string,
  detail: string,
  target: number
): CheckResult {
  let mod = 0;
  const level = character.level;
  const profBonus = proficiencyBonus(level);

  if (checkType === "skill_check") {
    const ability = SKILL_ABILITIES[detail];
    if (ability) {
      mod = abilityModifier(character.abilities[ability] ?? 10);
    }
    if (character.proficiencies.skills.includes(detail)) {
      mod += profBonus;
    }
    if (character.expertise.includes(detail)) {
      mod += profBonus; // double proficiency
    }
  } else if (checkType === "saving_throw") {
    mod = abilityModifier(character.abilities[detail] ?? 10);
    if (character.proficiencies.savingThrows.includes(detail)) {
      mod += profBonus;
    }
  } else if (checkType === "ability_check") {
    mod = abilityModifier(character.abilities[detail] ?? 10);
  }

  // Check conditions for disadvantage
  const hasDisadvantage = character.conditions.some((c) =>
    ["poisoned", "frightened", "exhaustion_1", "exhaustion_3"].includes(c)
  );

  const diceResult = rollD20(mod, false, hasDisadvantage);
  const success = diceResult.total >= target;

  const detailLabel = detail.replace(/_/g, " ");
  const typeLabel = checkType.replace(/_/g, " ");
  const description = `${typeLabel} (${detailLabel}) by ${character.name}: ${diceResult.expression} = ${diceResult.total} vs DC ${target} — ${success ? "SUCCESS" : "FAILURE"}`;

  return {
    diceResult,
    success,
    targetNumber: target,
    checkType,
    detail,
    actor: character.name,
    description,
  };
}

export function resolveAttack(
  attacker: Character,
  defender: { name: string; ac: number },
  weapon?: { name: string; properties: Record<string, string> }
): AttackResult {
  // Find equipped weapon if not specified
  if (!weapon) {
    const equipped = attacker.inventory.find(
      (i) => i.equipped && i.properties.damage
    );
    weapon = equipped
      ? { name: equipped.name, properties: equipped.properties }
      : { name: "Unarmed", properties: { damage: "1d4", type: "bludgeoning" } };
  }

  // Calculate attack modifier
  const isFinesse = weapon.properties.finesse === "true";
  const strMod = abilityModifier(attacker.abilities.strength ?? 10);
  const dexMod = abilityModifier(attacker.abilities.dexterity ?? 10);
  const abilityMod = isFinesse ? Math.max(strMod, dexMod) : strMod;
  const profBonus = proficiencyBonus(attacker.level);
  const attackMod = abilityMod + profBonus;

  const attackRoll = rollD20(attackMod);
  const critical = attackRoll.naturalMax;
  const hit = critical || attackRoll.total >= defender.ac;

  if (!hit) {
    return {
      attackRoll,
      hit: false,
      critical: false,
      damageRoll: null,
      totalDamage: 0,
      attacker: attacker.name,
      defender: defender.name,
      description: `${attacker.name} attacks ${defender.name} with ${weapon.name}: ${attackRoll.total} vs AC ${defender.ac} — MISS`,
    };
  }

  const damageExpr = weapon.properties.damage ?? "1d4";
  const damageRoll = roll(damageExpr);
  let totalDamage = damageRoll.total + abilityMod;
  if (critical) {
    const critBonus = roll(damageExpr);
    totalDamage += critBonus.total;
  }
  totalDamage = Math.max(0, totalDamage);

  return {
    attackRoll,
    hit: true,
    critical,
    damageRoll,
    totalDamage,
    attacker: attacker.name,
    defender: defender.name,
    description: `${attacker.name} attacks ${defender.name} with ${weapon.name}: ${attackRoll.total} vs AC ${defender.ac} — ${critical ? "CRITICAL HIT" : "HIT"} for ${totalDamage} damage`,
  };
}

export function getCharacterSummary(character: Character): string {
  const hpStr = `${character.hp.current}/${character.hp.max} HP`;
  const topSkills = character.proficiencies.skills
    .slice(0, 3)
    .map((s) => s.replace(/_/g, " "))
    .join(", ");
  return `${character.name}, ${character.race} ${character.characterClass} level ${character.level} (AC ${character.ac}, ${hpStr}, skills: ${topSkills})`;
}

export function getRulesSummary(): string {
  return `D&D 5e simplified rules:
- d20 + ability modifier + proficiency bonus (if proficient) vs target DC
- Proficiency bonus: +2 at level 1
- Ability modifier = floor((score - 10) / 2)
- Skill checks use the governing ability (e.g., Stealth uses Dexterity)
- Attack rolls: d20 + ability mod + proficiency vs target AC
- Damage: weapon damage die + ability modifier
- Natural 20 on attack = critical hit (double damage dice)
- Natural 1 on attack = automatic miss`;
}

export function getCheckTypes(): string[] {
  return ["skill_check", "saving_throw", "ability_check", "attack"];
}
