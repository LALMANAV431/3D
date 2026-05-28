"use client";

import { Map } from "lucide-react";
import { cn } from "@/lib/utils";

interface Room {
  id: string;
  name: string;
  x: number; // 0-100 normalized
  y: number; // 0-100 normalized
}

interface MinimapProps {
  rooms: Room[];
  activeRoomId?: string;
  onSelect?: (roomId: string) => void;
  className?: string;
}

export function Minimap({
  rooms,
  activeRoomId,
  onSelect,
  className,
}: MinimapProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-black/60 p-3 backdrop-blur",
        className,
      )}
    >
      <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/60">
        <Map className="h-3 w-3" />
        Floor plan
      </div>
      <div className="relative aspect-[4/3] w-44 overflow-hidden rounded-lg bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.4),transparent_50%),radial-gradient(circle_at_70%_70%,rgba(139,92,246,0.4),transparent_50%)]">
        {rooms.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-label={`Go to ${r.name}`}
            onClick={() => onSelect?.(r.id)}
            className={cn(
              "absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white/40 transition-all",
              r.id === activeRoomId
                ? "bg-amber-400 ring-amber-400 scale-125"
                : "bg-brand-violet hover:scale-110",
            )}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          />
        ))}
      </div>
    </div>
  );
}
