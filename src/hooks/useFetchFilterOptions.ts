"use client";

import type { FilterOptions } from "@/types/PropertyFilters";
import { useEffect, useState } from "react";

export default function useFetchFilterOptions() {
    const [options, setOptions] = useState<FilterOptions | null>(null);
    const [failedAttempt, setFailedAttempt] = useState<number | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await fetch("/api/properties/filters", { signal: controller.signal });
                if (!response.ok) throw new Error("Falha ao carregar filtros.");
                const data: FilterOptions = await response.json();
                if (!controller.signal.aborted) setOptions(data);
            } catch {
                if (!controller.signal.aborted) setFailedAttempt(attempt);
            }
        }

        load();
        return () => controller.abort();
    }, [attempt]);

    return { options, error: failedAttempt === attempt, retry: () => setAttempt((previous) => previous + 1) };
}
