"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tour } from "@/types";

interface UseTourReturn {
  tour: Tour | null;
  loading: boolean;
  error: string | null;
}

/**
 * Subscribes to a single tour by id and listens for realtime updates
 * (status changes, processing progress).
 */
export function useTour(tourId: string | null | undefined): UseTourReturn {
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tourId) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    let mounted = true;

    async function load() {
      const { data, error } = await supabase
        .from("tours")
        .select("*")
        .eq("id", tourId)
        .single();

      if (!mounted) return;
      if (error) setError(error.message);
      else setTour(data as Tour);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel(`tour-${tourId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "tours",
          filter: `id=eq.${tourId}`,
        },
        (payload) => {
          setTour(payload.new as Tour);
        },
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [tourId]);

  return { tour, loading, error };
}
