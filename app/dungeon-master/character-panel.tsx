"use client";

import { Character } from "./types";
import { abilityModifier } from "./rules/data";

export function CharacterPanel({
  player,
  companions,
}: {
  player: Character | null;
  companions: Character[];
}) {
  if (!player) return null;

  return (
    <div className="h-full overflow-y-auto bg-zinc-900 border-l border-zinc-800 p-4 space-y-4">
      <CharacterSheet character={player} isPlayer />
      {companions.map((c) => (
        <CompanionCard key={c.name} character={c} />
      ))}
    </div>
  );
}

function CharacterSheet({ character, isPlayer }: { character: Character; isPlayer: boolean }) {
  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-zinc-100">{character.name}</h2>
          <p className="text-xs text-zinc-500">
            {character.race} {character.characterClass} · Level {character.level}
            {isPlayer && " · You"}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-zinc-500">AC</div>
          <div className="text-xl font-bold text-amber-500">{character.ac}</div>
        </div>
      </div>

      {/* HP Bar */}
      <div>
        <div className="flex justify-between text-xs text-zinc-400 mb-1">
          <span>HP</span>
          <span>{character.hp.current} / {character.hp.max}</span>
        </div>
        <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all"
            style={{ width: `${(character.hp.current / character.hp.max) * 100}%` }}
          />
        </div>
      </div>

      {/* Abilities */}
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(character.abilities).map(([ability, score]) => {
          const mod = abilityModifier(score);
          return (
            <div key={ability} className="text-center bg-zinc-800 rounded-lg py-1.5">
              <div className="text-[10px] text-zinc-500 uppercase">{ability.slice(0, 3)}</div>
              <div className="text-sm font-bold text-zinc-200">{score}</div>
              <div className="text-xs text-zinc-400">
                {mod >= 0 ? `+${mod}` : mod}
              </div>
            </div>
          );
        })}
      </div>

      {/* Skills */}
      {character.proficiencies.skills.length > 0 && (
        <div>
          <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Proficient Skills</div>
          <div className="flex flex-wrap gap-1">
            {character.proficiencies.skills.map((s) => (
              <span key={s} className="text-xs bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded">
                {s.replace(/_/g, " ")}
                {character.expertise.includes(s) && <span className="text-amber-400"> (E)</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Inventory */}
      <div>
        <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Equipment</div>
        <div className="space-y-0.5">
          {character.inventory.filter((i) => i.equipped).map((item) => (
            <div key={item.name} className="text-xs text-zinc-400">
              {item.name}
              {item.properties.damage && (
                <span className="text-zinc-500"> ({item.properties.damage})</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompanionCard({ character }: { character: Character }) {
  return (
    <div className="rounded-xl border border-zinc-700/50 bg-zinc-800/30 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-200">{character.name}</h3>
          <p className="text-[11px] text-zinc-500">
            {character.race} {character.characterClass}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span>AC {character.ac}</span>
          <span>{character.hp.current}/{character.hp.max} HP</span>
        </div>
      </div>
      {character.personality && (
        <p className="text-[11px] text-zinc-500 italic">{character.personality}</p>
      )}
    </div>
  );
}
