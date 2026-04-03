"use client";

export function DeviceFrame({
  children,
  width,
  height,
}: {
  children: React.ReactNode;
  width: number;
  height: number;
}) {
  return (
    <div
      className="rounded-xl overflow-hidden shadow-2xl shadow-black/50 bg-zinc-900 border border-zinc-700"
      style={{ width, height: height + 36 }}
    >
      {/* Browser chrome */}
      <div className="h-9 bg-zinc-800 flex items-center px-3 gap-2 border-b border-zinc-700">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
        </div>
        <div className="flex-1 mx-2 h-5 rounded-md bg-zinc-700/50 flex items-center justify-center">
          <span className="text-[10px] text-zinc-500">preview</span>
        </div>
      </div>
      {/* Content */}
      <div style={{ width, height }} className="overflow-hidden bg-white">
        {children}
      </div>
    </div>
  );
}
