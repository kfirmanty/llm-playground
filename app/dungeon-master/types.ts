export type DiceResult = {
  expression: string;
  rolls: number[];
  modifier: number;
  total: number;
  naturalMax: boolean;
  naturalMin: boolean;
};

export type CheckResult = {
  diceResult: DiceResult;
  success: boolean;
  targetNumber: number;
  checkType: string;
  detail: string;
  actor: string;
  description: string;
};

export type AttackResult = {
  attackRoll: DiceResult;
  hit: boolean;
  critical: boolean;
  damageRoll: DiceResult | null;
  totalDamage: number;
  attacker: string;
  defender: string;
  description: string;
};

export type Character = {
  name: string;
  race: string;
  characterClass: string;
  level: number;
  abilities: Record<string, number>;
  proficiencies: {
    skills: string[];
    savingThrows: string[];
    armor: string[];
    weapons: string[];
  };
  expertise: string[];
  ac: number;
  hp: { current: number; max: number };
  inventory: { name: string; equipped: boolean; properties: Record<string, string> }[];
  conditions: string[];
  features: string[];
  personality?: string;
};

export type Scene = {
  type: "exploration" | "combat" | "social" | "rest";
  description: string;
  location: string;
  npcsPresent: string[];
  enemies: Character[];
};

export type NarrativeEntry = {
  id: string;
  actor: string;
  content: string;
  actionType: "narration" | "player_action" | "dice_roll" | "system";
  diceResults: DiceResult[];
  checkResults: CheckResult[];
};

export type GameAction = {
  actionType: string;
  detail: string;
  targetValue: number;
  actor: string;
  rawTag: string;
};

export type ActionResult = {
  action: GameAction;
  checkResult?: CheckResult;
  attackResult?: AttackResult;
  description: string;
};

export type TurnResponse = {
  phase1Narrative: string;
  diceResults: ActionResult[];
  phase2Narrative: string;
};

export type TurnRequest = {
  systemPrompt: string;
  messages: { role: "user" | "assistant"; content: string }[];
  model?: string;
};
