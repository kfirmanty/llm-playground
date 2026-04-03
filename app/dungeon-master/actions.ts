import { GameAction, ActionResult, Character, CheckResult, AttackResult } from "./types";
import { rollCheck, resolveAttack } from "./rules/engine";

// Strict 4-field: [ROLL:check_type:detail:DC_or_AC_value:actor_name]
const ROLL_TAG_4 = /\[ROLL\s*:\s*(\w+)\s*:\s*(\w+)\s*:\s*(?:DC|AC)?\s*(\d+)\s*:\s*([^\]]+?)\s*\]/gi;

// Loose 3-field fallback: [ROLL:detail:DC value:actor]
const ROLL_TAG_3 = /\[ROLL\s*:\s*(\w+)\s*:\s*(?:DC|AC)\s*(\d+)\s*:\s*([^\]]+?)\s*\]/gi;

const SKILL_TO_CHECK_TYPE: Record<string, string> = {
  perception: "skill_check", stealth: "skill_check", athletics: "skill_check",
  acrobatics: "skill_check", arcana: "skill_check", history: "skill_check",
  investigation: "skill_check", nature: "skill_check", religion: "skill_check",
  animal_handling: "skill_check", insight: "skill_check", medicine: "skill_check",
  survival: "skill_check", deception: "skill_check", intimidation: "skill_check",
  performance: "skill_check", persuasion: "skill_check", sleight_of_hand: "skill_check",
  strength: "saving_throw", dexterity: "saving_throw", constitution: "saving_throw",
  intelligence: "saving_throw", wisdom: "saving_throw", charisma: "saving_throw",
};

export function parseActions(text: string): { narrative: string; actions: GameAction[] } {
  const actions: GameAction[] = [];
  const matchedSpans: [number, number][] = [];

  // Try strict 4-field first
  let match: RegExpExecArray | null;
  ROLL_TAG_4.lastIndex = 0;
  while ((match = ROLL_TAG_4.exec(text)) !== null) {
    actions.push({
      actionType: match[1].toLowerCase().replace(/ /g, "_"),
      detail: match[2].toLowerCase().replace(/ /g, "_"),
      targetValue: parseInt(match[3]),
      actor: match[4].trim(),
      rawTag: match[0],
    });
    matchedSpans.push([match.index, match.index + match[0].length]);
  }

  // Try loose 3-field for any remaining
  ROLL_TAG_3.lastIndex = 0;
  while ((match = ROLL_TAG_3.exec(text)) !== null) {
    if (matchedSpans.some(([s, e]) => match!.index >= s && match!.index < e)) continue;
    const detail = match[1].toLowerCase().replace(/ /g, "_");
    actions.push({
      actionType: SKILL_TO_CHECK_TYPE[detail] ?? "skill_check",
      detail,
      targetValue: parseInt(match[2]),
      actor: match[3].trim(),
      rawTag: match[0],
    });
  }

  // Strip all ROLL tags from narrative
  let narrative = text.replace(/\[ROLL[^\]]*\]/gi, "").trim();
  narrative = narrative.replace(/\n{3,}/g, "\n\n");

  return { narrative, actions };
}

export function executeAction(
  action: GameAction,
  characters: Record<string, Character>
): ActionResult {
  const actor = characters[action.actor];
  if (!actor) {
    return {
      action,
      description: `Unknown character '${action.actor}' — skipping roll.`,
    };
  }

  if (action.actionType === "attack") {
    const defender = { name: "target", ac: action.targetValue };
    const weapon = actor.inventory.find(
      (i) => i.equipped && action.detail.includes(i.name.toLowerCase().replace(/ /g, "_"))
    );
    const result = resolveAttack(
      actor,
      defender,
      weapon ? { name: weapon.name, properties: weapon.properties } : undefined
    );
    return { action, attackResult: result, description: result.description };
  }

  const result = rollCheck(actor, action.actionType, action.detail, action.targetValue);
  return { action, checkResult: result, description: result.description };
}

export function formatResultForLlm(result: ActionResult): string {
  if (result.attackResult) {
    const ar = result.attackResult;
    if (ar.critical) return `Attack by ${ar.attacker}: CRITICAL HIT! ${ar.totalDamage} damage`;
    if (ar.hit) return `Attack by ${ar.attacker}: Hit (${ar.attackRoll.total} vs AC ${result.action.targetValue}), ${ar.totalDamage} damage`;
    return `Attack by ${ar.attacker}: Miss (${ar.attackRoll.total} vs AC ${result.action.targetValue})`;
  }
  if (result.checkResult) {
    const cr = result.checkResult;
    return `${cr.checkType.replace(/_/g, " ")} (${cr.detail}) by ${cr.actor}: ${cr.diceResult.total} vs DC ${cr.targetNumber} — ${cr.success ? "SUCCESS" : "FAILURE"}`;
  }
  return result.description;
}
