import type { PropertyFilters } from "@/types/PropertyFilters";

const numericParams = {
    minPrice: "precoMin",
    maxPrice: "precoMax",
    minDiscount: "descontoMin",
} satisfies Partial<Record<keyof PropertyFilters, string>>;

const listParams = {
    state: "uf",
    city: "cidade",
    neighborhood: "bairro",
    type: "tipo",
    sellingType: "venda",
    geocodePrecision: "precisao",
    createdAtDate: "data",
} satisfies Partial<Record<keyof PropertyFilters, string>>;

export const emptyFilters: PropertyFilters = {
    minPrice: 0,
    maxPrice: 0,
    minDiscount: 0,
    state: [],
    city: [],
    neighborhood: [],
    type: [],
    sellingType: [],
    geocodePrecision: [],
    createdAtDate: [],
};

export const precisionLabels: Record<string, string> = {
    address: "Endereço",
    street: "Rua",
    neighborhood: "Bairro",
    city: "Cidade",
};

export function readFilters(params: Pick<URLSearchParams, "get" | "getAll">): PropertyFilters {
    const filters = { ...emptyFilters };
    for (const key of Object.keys(numericParams) as (keyof typeof numericParams)[]) {
        const value = Number(params.get(numericParams[key]));
        if (Number.isFinite(value) && value > 0) {
            filters[key] = key === "minDiscount" ? Math.min(value, 100) : value;
        }
    }
    for (const key of Object.keys(listParams) as (keyof typeof listParams)[]) {
        filters[key] = [
            ...new Set(
                params
                    .getAll(listParams[key])
                    .map((value) => value.trim())
                    .filter(Boolean),
            ),
        ];
    }
    return filters;
}

export function writeFilters(filters: PropertyFilters) {
    const params = new URLSearchParams();
    for (const key of Object.keys(numericParams) as (keyof typeof numericParams)[]) {
        if (filters[key] > 0) params.set(numericParams[key], String(filters[key]));
    }
    for (const key of Object.keys(listParams) as (keyof typeof listParams)[]) {
        for (const value of filters[key]) params.append(listParams[key], value);
    }
    return params.toString();
}

export function getLocationKey({ state, city, neighborhood }: PropertyFilters) {
    return JSON.stringify([state, city, neighborhood].map((values) => [...values].sort()));
}
