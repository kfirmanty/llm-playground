import Link from "next/link";

const TOOLS = [
  {
    name: "Design Generator",
    description: "Describe a UI design and get a complete HTML/CSS page rendered on a pan/zoom canvas.",
    href: "/design",
    available: true,
  },
  {
    name: "Dungeon Master",
    description: "Play a tabletop RPG session with AI as your dungeon master and party members.",
    href: "/dungeon-master",
    available: true,
  },
  {
    name: "Pitch Deck Builder",
    description: "Describe your presentation topic and get a complete slide deck you can iterate on.",
    href: "/pitch-deck",
    available: true,
  },
];

export default function Home() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-zinc-100 mb-2">AI Toolkit</h1>
        <p className="text-zinc-500 mb-8">Choose a tool to get started.</p>
        <div className="grid gap-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.available ? tool.href : "#"}
              className={`block rounded-xl border p-6 transition-colors ${
                tool.available
                  ? "border-zinc-800 hover:border-indigo-600 hover:bg-zinc-900/50"
                  : "border-zinc-800/50 opacity-50 pointer-events-none"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-zinc-100">{tool.name}</h2>
                {!tool.available && (
                  <span className="text-xs text-zinc-600 border border-zinc-700 rounded px-2 py-0.5">
                    Coming soon
                  </span>
                )}
              </div>
              <p className="text-sm text-zinc-400 mt-1">{tool.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
