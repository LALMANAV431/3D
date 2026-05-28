"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, DoorOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface Room {
  id: string;
  name: string;
  description?: string;
}

interface RoomListProps {
  rooms: Room[];
  activeRoomId?: string;
  onSelect?: (roomId: string) => void;
  className?: string;
}

export function RoomList({
  rooms,
  activeRoomId,
  onSelect,
  className,
}: RoomListProps) {
  const [open, setOpen] = useState(true);

  return (
    <div
      className={cn(
        "pointer-events-auto rounded-xl border border-white/10 bg-black/60 backdrop-blur",
        open ? "w-60" : "w-12",
        "transition-all duration-200",
        className,
      )}
    >
      <button
        type="button"
        aria-label={open ? "Collapse rooms" : "Expand rooms"}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-t-xl px-3 py-2 text-xs font-medium uppercase tracking-wider text-white/70 hover:bg-white/5"
      >
        {open ? (
          <>
            <span className="flex items-center gap-1.5">
              <DoorOpen className="h-3 w-3" /> Rooms
            </span>
            <ChevronLeft className="h-3 w-3" />
          </>
        ) : (
          <ChevronRight className="mx-auto h-3 w-3" />
        )}
      </button>
      {open && (
        <ul className="max-h-64 overflow-y-auto border-t border-white/10 p-1.5">
          {rooms.length === 0 && (
            <li className="px-2 py-1.5 text-xs text-white/50">
              No rooms detected
            </li>
          )}
          {rooms.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onSelect?.(r.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
                  r.id === activeRoomId
                    ? "bg-white/15 text-white"
                    : "text-white/80 hover:bg-white/10",
                )}
              >
                <span className="h-1.5 w-1.5 flex-none rounded-full bg-brand-violet" />
                <span className="truncate">{r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
