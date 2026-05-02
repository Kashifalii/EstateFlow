"use client";

import { useActionState, useEffect, useOptimistic } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  toggleFavoriteAction,
  type FavoriteActionState
} from "@/features/users/favorites";

export function FavoriteButton({
  propertyId,
  initialFavorited
}: {
  propertyId: string;
  initialFavorited: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(initialFavorited);
  const [state, formAction] = useActionState<FavoriteActionState | null, FormData>(
    toggleFavoriteAction,
    null
  );

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.favorited ? "Saved." : "Removed.");
    else toast.error(state.message);
  }, [state]);

  return (
    <form
      action={async (fd) => {
        setOptimistic(!optimistic);
        return formAction(fd);
      }}
    >
      <input type="hidden" name="propertyId" value={propertyId} />
      <button
        type="submit"
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
          optimistic ? "bg-primary text-primary-foreground" : "bg-card"
        )}
      >
        <Heart className={cn("h-4 w-4", optimistic ? "fill-current" : "")} />
        {optimistic ? "Saved" : "Save"}
      </button>
    </form>
  );
}

