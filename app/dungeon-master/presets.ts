import { Character, Scene } from "./types";
import { createCharacter } from "./rules/engine";

type QuickStartTemplate = {
  name: string;
  race: string;
  characterClass: string;
  personality: string;
};

const COMPANION_TEMPLATES: QuickStartTemplate[] = [
  { name: "Thorin", race: "dwarf", characterClass: "fighter", personality: "Gruff but loyal. Speaks bluntly and values honor above all." },
  { name: "Lyra", race: "elf", characterClass: "wizard", personality: "Curious and cautious. Fascinated by ancient lore and quick to analyze." },
  { name: "Brynn", race: "halfling", characterClass: "rogue", personality: "Cheerful and mischievous. Always looking for treasure and shortcuts." },
  { name: "Kael", race: "half_orc", characterClass: "barbarian", personality: "Quiet and thoughtful despite his size. Protective of friends." },
  { name: "Sera", race: "human", characterClass: "cleric", personality: "Compassionate healer with a firm sense of justice. Dislikes deception." },
  { name: "Finn", race: "gnome", characterClass: "bard", personality: "Witty storyteller who lightens the mood. Loves a good song." },
];

export function createCompanions(
  excludeClass?: string,
  count = 2
): Character[] {
  // Pick companions that complement the player's class
  const available = COMPANION_TEMPLATES.filter(
    (t) => t.characterClass !== excludeClass
  );
  const shuffled = available.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((t) => {
    const char = createCharacter(t.race, t.characterClass, t.name);
    char.personality = t.personality;
    return char;
  });
}

export const STARTING_SCENE: Scene = {
  type: "exploration",
  description:
    "The Rusty Tankard tavern is alive with the clink of mugs and murmur of travelers. A crackling fire throws dancing shadows across rough-hewn walls. A hooded figure in the far corner has been watching your group since you entered. The barkeep, a stout woman with a scar across her cheek, polishes a glass and eyes you expectantly.",
  location: "The Rusty Tankard, Thornwall",
  npcsPresent: ["Marta the Barkeep", "Hooded Figure"],
  enemies: [],
};

export const RACES = [
  "human", "elf", "dwarf", "halfling", "half_orc", "tiefling", "dragonborn", "gnome", "half_elf",
] as const;

export const CLASSES = [
  "fighter", "wizard", "rogue", "cleric", "ranger", "bard", "paladin", "barbarian", "druid", "monk", "sorcerer", "warlock",
] as const;
