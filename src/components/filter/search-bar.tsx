"use client";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DropdownMenuCheckboxes } from "@/components/ui/dropdown-menu-checkboxes";
import MoneyInput from "@/components/ui/money-input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { FilterOptions, PropertyFilters } from "@/types/PropertyFilters";
import { formatCurrency } from "@/utils/property-display";
import { ChevronDown, MapPin, Wallet, X } from "lucide-react";
import { useMemo, useState } from "react";
import Filter from ".";
import { emptyFilters, precisionLabels } from "./search-state";

type Props = {
    options: FilterOptions | null;
    filters: PropertyFilters;
    onChange: (filters: PropertyFilters) => void;
};

type Place = { state: string; city: string; neighborhood?: string };

const normalize = (value: string) =>
    value
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();

function placeTitle(place: Place) {
    return place.neighborhood ?? place.city;
}

function LocationSearch({ options, filters, onChange }: Props) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const choices = useMemo(() => {
        const cities: Place[] = options?.cities ?? [];
        const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
        const places = terms.length ? [...cities, ...(options?.neighborhoods ?? [])] : cities;
        return places
            .filter((place) => {
                const label = normalize([place.neighborhood, place.city, place.state].join(" "));
                return terms.every((term) => label.includes(term));
            })
            .slice(0, 30);
    }, [options, query]);

    const place = filters.neighborhood[0] ?? filters.city[0] ?? filters.state[0];

    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) setQuery("");
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    disabled={!options}
                    aria-label={place ? "Cidade ou bairro: " + place : "Cidade ou bairro"}
                    className="h-11 w-full justify-start rounded-xl px-3"
                >
                    <MapPin aria-hidden className="text-primary" />
                    <span className="min-w-0 flex-1 truncate text-left">{place ?? "Cidade ou bairro"}</span>
                    <ChevronDown aria-hidden className="text-muted-foreground" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl p-0">
                <Command shouldFilter={false} loop>
                    <CommandInput
                        aria-label="Buscar cidade ou bairro"
                        placeholder="Buscar cidade ou bairro"
                        value={query}
                        onValueChange={setQuery}
                    />
                    <CommandList>
                        <CommandEmpty>Nenhuma cidade ou bairro encontrado.</CommandEmpty>
                        {choices.map((choice) => (
                            <CommandItem
                                key={JSON.stringify([choice.state, choice.city, choice.neighborhood])}
                                value={JSON.stringify([choice.state, choice.city, choice.neighborhood])}
                                className="mx-1 my-0.5 cursor-pointer px-3 py-2"
                                onSelect={() => {
                                    onChange({
                                        ...filters,
                                        state: [choice.state],
                                        city: [choice.city],
                                        neighborhood: choice.neighborhood ? [choice.neighborhood] : [],
                                    });
                                    setOpen(false);
                                    setQuery("");
                                }}
                            >
                                <MapPin aria-hidden className="text-muted-foreground" />
                                <div className="min-w-0">
                                    <p className="truncate font-medium">{placeTitle(choice)}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {choice.neighborhood ? choice.city + " · " : ""}
                                        {choice.state}
                                    </p>
                                </div>
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

function BudgetFilter({ filters, onChange }: Pick<Props, "filters" | "onChange">) {
    const [open, setOpen] = useState(false);
    const [price, setPrice] = useState(filters.maxPrice);
    const invalid = price > 0 && price < filters.minPrice;

    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                if (next) setPrice(filters.maxPrice);
                setOpen(next);
            }}
        >
            <PopoverTrigger asChild>
                <Button variant="outline" className="h-11 w-full justify-start rounded-xl px-3">
                    <Wallet aria-hidden className="text-muted-foreground" />
                    <span className="truncate">
                        {filters.maxPrice ? "Até " + formatCurrency(filters.maxPrice) : "Preço máximo"}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="rounded-xl">
                <form
                    className="grid gap-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (invalid) return;
                        onChange({ ...filters, maxPrice: price });
                        setOpen(false);
                    }}
                >
                    <MoneyInput
                        id="search-max-price"
                        label="Preço máximo"
                        value={price}
                        onChange={setPrice}
                        placeholder="Sem limite"
                    />
                    {invalid && (
                        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                            O preço máximo deve ser igual ou superior ao mínimo.
                        </p>
                    )}
                    <Button type="submit" disabled={invalid}>
                        Aplicar preço
                    </Button>
                </form>
            </PopoverContent>
        </Popover>
    );
}

export function AppliedFilters({ filters, onChange }: Pick<Props, "filters" | "onChange">) {
    const chips: { key: string; label: string; remove: () => void }[] = [];

    const pairedPlace = filters.state.length === 1 && filters.city.length === 1 && filters.neighborhood.length <= 1;
    if (pairedPlace) {
        chips.push({
            key: "location",
            label: [...filters.neighborhood, ...filters.city, ...filters.state].join(" · "),
            remove: () => onChange({ ...filters, state: [], city: [], neighborhood: [] }),
        });
    }

    const fields = [
        "state",
        "city",
        "neighborhood",
        "type",
        "sellingType",
        "geocodePrecision",
        "createdAtDate",
    ] as const;
    for (const field of fields) {
        if (pairedPlace && (field === "state" || field === "city" || field === "neighborhood")) continue;
        for (const value of filters[field]) {
            chips.push({
                key: field + ":" + value,
                label: field === "geocodePrecision" ? "Precisão: " + (precisionLabels[value] ?? value) : value,
                remove: () => onChange({ ...filters, [field]: filters[field].filter((item) => item !== value) }),
            });
        }
    }

    if (filters.minPrice) {
        chips.push({
            key: "minPrice",
            label: "A partir de " + formatCurrency(filters.minPrice),
            remove: () => onChange({ ...filters, minPrice: 0 }),
        });
    }
    if (filters.maxPrice) {
        chips.push({
            key: "maxPrice",
            label: "Até " + formatCurrency(filters.maxPrice),
            remove: () => onChange({ ...filters, maxPrice: 0 }),
        });
    }
    if (filters.minDiscount) {
        chips.push({
            key: "minDiscount",
            label: "Desconto ≥ " + filters.minDiscount.toLocaleString("pt-BR") + "%",
            remove: () => onChange({ ...filters, minDiscount: 0 }),
        });
    }

    if (!chips.length) return null;

    return (
        <div className="flex items-center gap-2 overflow-x-auto px-0.5 py-1" aria-label="Filtros aplicados">
            {chips.map(({ key, label, remove }) => (
                <button
                    key={key}
                    type="button"
                    aria-label={"Remover filtro " + label}
                    onClick={remove}
                    className="inline-flex min-h-8 shrink-0 items-center gap-2 rounded-full bg-secondary px-3 text-xs font-medium text-secondary-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {label}
                    <X aria-hidden className="size-3.5" />
                </button>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(emptyFilters)}>
                Limpar filtros
            </Button>
        </div>
    );
}

export default function SearchBar(props: Props) {
    const { options, filters, onChange } = props;
    const types = options?.types ?? [];

    return (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(15rem,2fr)_minmax(10rem,1fr)_minmax(10rem,1fr)_auto]">
            <LocationSearch {...props} />
            <BudgetFilter filters={filters} onChange={onChange} />
            {options ? (
                <DropdownMenuCheckboxes
                    title="Tipo de imóvel"
                    availableOptions={types.map((type) => ({ label: type, checked: filters.type.includes(type) }))}
                    clearSelection={() => onChange({ ...filters, type: [] })}
                    onCheckedChange={(type, checked) =>
                        onChange({
                            ...filters,
                            type:
                                checked === true
                                    ? [...filters.type, type]
                                    : filters.type.filter((value) => value !== type),
                        })
                    }
                />
            ) : (
                <Button variant="outline" className="h-11 justify-start rounded-xl" disabled>
                    Tipo de imóvel
                </Button>
            )}
            <Filter {...props} />
        </div>
    );
}
