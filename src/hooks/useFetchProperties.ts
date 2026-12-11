"use client";

import { getLocationKey } from "@/components/filter/search-state";
import type { PropertyMarker, PropertySummary } from "@/types/Property";
import type { PropertyFilters } from "@/types/PropertyFilters";
import { useEffect, useState } from "react";

export type SearchView = "map" | "table";

type Results = { locationKey: string } & (
    | { view: "map"; properties: PropertyMarker[] }
    | { view: "table"; properties: PropertySummary[] }
);

export default function useFetchProperties(filters: PropertyFilters, view: SearchView) {
    const [results, setResults] = useState<Results | null>(null);
    const [outcome, setOutcome] = useState<{ key: string; error: boolean } | null>(null);
    const [attempt, setAttempt] = useState(0);
    const body = JSON.stringify(filters);
    const locationKey = getLocationKey(filters);
    const key = JSON.stringify([view, attempt, body]);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await fetch("/api/properties?view=" + view, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body,
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error("Falha ao carregar imóveis.");
                const properties = await response.json();
                if (!Array.isArray(properties)) throw new Error("Resposta inválida.");
                if (controller.signal.aborted) return;
                setResults({ view, properties, locationKey });
                setOutcome({ key, error: false });
            } catch {
                if (!controller.signal.aborted) setOutcome({ key, error: true });
            }
        }

        load();
        return () => controller.abort();
    }, [body, key, locationKey, view]);

    return {
        results: results?.view === view ? results : null,
        loading: outcome?.key !== key,
        error: outcome?.key === key && outcome.error,
        retry: () => setAttempt((previous) => previous + 1),
    };
}
