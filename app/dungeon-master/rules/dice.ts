import { DiceResult } from "../types";

const DICE_RE = /^(\d+)?d(\d+)([+-]\d+)?$/i;

export function roll(expression: string): DiceResult {
  const cleaned = expression.trim().replace(/\s/g, "");
  const match = cleaned.match(DICE_RE);
  if (!match) throw new Error(`Invalid dice expression: '${expression}'`);

  const count = match[1] ? parseInt(match[1]) : 1;
  const sides = parseInt(match[2]);
  const modifier = match[3] ? parseInt(match[3]) : 0;

  const rolls = Array.from({ length: count }, () =>
    Math.floor(Math.random() * sides) + 1
  );
  const total = rolls.reduce((a, b) => a + b, 0) + modifier;

  return {
    expression: cleaned,
    rolls,
    modifier,
    total,
    naturalMax: count === 1 && rolls[0] === sides,
    naturalMin: count === 1 && rolls[0] === 1,
  };
}

export function rollD20(
  modifier = 0,
  advantage = false,
  disadvantage = false
): DiceResult {
  // Advantage and disadvantage cancel each other
  if (advantage && disadvantage) {
    advantage = false;
    disadvantage = false;
  }

  const roll1 = Math.floor(Math.random() * 20) + 1;

  if (!advantage && !disadvantage) {
    const total = roll1 + modifier;
    return {
      expression: modifier >= 0 ? `1d20+${modifier}` : `1d20${modifier}`,
      rolls: [roll1],
      modifier,
      total,
      naturalMax: roll1 === 20,
      naturalMin: roll1 === 1,
    };
  }

  const roll2 = Math.floor(Math.random() * 20) + 1;
  const chosen = advantage
    ? Math.max(roll1, roll2)
    : Math.min(roll1, roll2);
  const total = chosen + modifier;

  return {
    expression: modifier >= 0 ? `1d20+${modifier}` : `1d20${modifier}`,
    rolls: [roll1, roll2],
    modifier,
    total,
    naturalMax: chosen === 20,
    naturalMin: chosen === 1,
  };
}
