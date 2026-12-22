import { FighterPhoto } from "@/components/ui/fighter-photo";
import type { PastFighter } from "@/lib/data";
import { cn } from "@/lib/utils";

// A fighter's photo in a small square, like the photos on the fight rows. The model's pick gets a yellow frame.
export function Avatar({ fighter, picked = false, className }: { fighter: PastFighter; picked?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "relative block flex-none overflow-hidden border-2 bg-card2",
        picked ? "border-eye" : "border-line",
        className,
      )}
    >
      <FighterPhoto fighter={fighter} />
    </span>
  );
}
