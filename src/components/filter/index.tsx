"use client";

import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { DropdownMenuCheckboxes } from "@/components/ui/dropdown-menu-checkboxes";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MoneyInput from "@/components/ui/money-input";
import useMediaQuery from "@/hooks/useMediaQuery";
import { PropertyType } from "@/types/Property";
import type { FilterOptions, PropertyFilters } from "@/types/PropertyFilters";
import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { emptyFilters, precisionLabels } from "./search-state";

type Props = {
    options: FilterOptions | null;
    filters: PropertyFilters;
    onChange: (filters: PropertyFilters) => void;
};

type ListFilter = {
    [Key in keyof PropertyFilters]: PropertyFilters[Key] extends string[] ? Key : never;
}[keyof PropertyFilters];

const commercialTypes = new Set<string>([
    PropertyType.Store,
    PropertyType.Warehouse,
    PropertyType.Building,
    PropertyType.Office,
    PropertyType.Comercial,
]);

export default function Filter({ options, filters, onChange }: Props) {
    const desktop = useMediaQuery("(min-width: 768px)");
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(filters);
    const invalidPrice = draft.maxPrice > 0 && draft.minPrice > draft.maxPrice;

    const cities = (options?.cities ?? []).filter((city) => !draft.state.length || draft.state.includes(city.state));
    const neighborhoods = (options?.neighborhoods ?? []).filter(
        (place) =>
            (!draft.state.length || draft.state.includes(place.state)) &&
            (!draft.city.length || draft.city.includes(place.city)),
    );

    function updateList(key: ListFilter, values: string[]) {
        setDraft((previous) => {
            const next = { ...previous, [key]: values };
            if (key === "state") {
                next.city = next.city.filter((name) =>
                    options?.cities.some(
                        (city) => name === city.city && (!values.length || values.includes(city.state)),
                    ),
                );
            }
            if (key === "state" || key === "city") {
                next.neighborhood = next.neighborhood.filter((name) =>
                    options?.neighborhoods.some(
                        (place) =>
                            name === place.neighborhood &&
                            (!next.state.length || next.state.includes(place.state)) &&
                            (!next.city.length || next.city.includes(place.city)),
                    ),
                );
            }
            return next;
        });
    }

    function menu(key: ListFilter, title: string, values: string[], labels?: Record<string, string>) {
        const choices = [...new Set(values)];
        return (
            <DropdownMenuCheckboxes
                title={title}
                availableOptions={choices.map((label) => ({
                    label,
                    display: labels?.[label],
                    checked: draft[key].includes(label),
                }))}
                onCheckedChange={(label, checked) =>
                    updateList(
                        key,
                        checked === true ? [...draft[key], label] : draft[key].filter((value) => value !== label),
                    )
                }
                clearSelection={() => updateList(key, [])}
            />
        );
    }

    const typeGroups = [
        { label: "Residencial e outros", values: options?.types.filter((type) => !commercialTypes.has(type)) ?? [] },
        { label: "Comercial", values: options?.types.filter((type) => commercialTypes.has(type)) ?? [] },
    ].filter((group) => group.values.length > 0);

    return (
        <Drawer
            direction={desktop ? "right" : "bottom"}
            shouldScaleBackground={false}
            open={open}
            onOpenChange={(next) => {
                if (next) setDraft(filters);
                setOpen(next);
            }}
        >
            <DrawerTrigger asChild>
                <Button variant="outline" disabled={!options} className="h-11 w-full rounded-xl px-3 md:w-auto">
                    <SlidersHorizontal aria-hidden />
                    Mais filtros
                </Button>
            </DrawerTrigger>
            <DrawerContent
                className={
                    desktop
                        ? "inset-y-0 left-auto right-0 mt-0 h-dvh w-[440px] rounded-none [&>div:first-child]:hidden"
                        : "max-h-[90dvh] rounded-t-2xl"
                }
            >
                <DrawerHeader className="flex items-start justify-between gap-4 border-b px-5 text-left">
                    <div className="space-y-2 pt-1">
                        <DrawerTitle>Filtros de imóveis</DrawerTitle>
                        <DrawerDescription>Ajuste os critérios da sua busca.</DrawerDescription>
                    </div>
                    <DrawerClose asChild>
                        <Button variant="ghost" size="icon" aria-label="Fechar filtros">
                            <X aria-hidden />
                        </Button>
                    </DrawerClose>
                </DrawerHeader>
                <form
                    id="property-filters"
                    className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (invalidPrice) return;
                        onChange(draft);
                        setOpen(false);
                    }}
                >
                    <fieldset className="space-y-3">
                        <legend className="text-sm font-semibold">Localização</legend>
                        <div className="grid grid-cols-2 gap-2">
                            {menu("state", "Estado", options?.states ?? [])}
                            {menu(
                                "city",
                                "Cidade",
                                cities.map(({ city }) => city),
                            )}
                            {menu(
                                "neighborhood",
                                "Bairro",
                                neighborhoods.map(({ neighborhood }) => neighborhood),
                            )}
                        </div>
                    </fieldset>
                    <fieldset className="space-y-3 border-t pt-4">
                        <legend className="text-sm font-semibold">Preço e desconto</legend>
                        <div className="grid grid-cols-2 gap-3">
                            <MoneyInput
                                id="filter-min-price"
                                label="Preço mínimo"
                                value={draft.minPrice}
                                placeholder="Sem mínimo"
                                onChange={(minPrice) => setDraft({ ...draft, minPrice })}
                            />
                            <MoneyInput
                                id="filter-max-price"
                                label="Preço máximo"
                                value={draft.maxPrice}
                                placeholder="Sem limite"
                                onChange={(maxPrice) => setDraft({ ...draft, maxPrice })}
                            />
                        </div>
                        {invalidPrice && (
                            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                                O preço máximo deve ser igual ou superior ao mínimo.
                            </p>
                        )}
                        <div className="space-y-1.5">
                            <Label htmlFor="filter-min-discount">Desconto mínimo (%)</Label>
                            <Input
                                id="filter-min-discount"
                                type="number"
                                min={0}
                                max={100}
                                step="any"
                                placeholder="Sem mínimo"
                                value={draft.minDiscount || ""}
                                onChange={(event) => setDraft({ ...draft, minDiscount: Number(event.target.value) })}
                            />
                        </div>
                    </fieldset>
                    <fieldset className="space-y-3 border-t pt-4">
                        <legend className="text-sm font-semibold">Imóvel e anúncio</legend>
                        <div className="grid grid-cols-2 gap-2">
                            <DropdownMenuCheckboxes
                                title="Tipo de imóvel"
                                groups={typeGroups.map(({ label, values }) => ({
                                    label,
                                    options: values.map((value) => ({
                                        label: value,
                                        checked: draft.type.includes(value),
                                    })),
                                    toggleAll: () => {
                                        const selected = draft.type.filter((value) => !values.includes(value));
                                        updateList(
                                            "type",
                                            values.every((value) => draft.type.includes(value))
                                                ? selected
                                                : [...selected, ...values],
                                        );
                                    },
                                }))}
                                onCheckedChange={(label, checked) =>
                                    updateList(
                                        "type",
                                        checked === true
                                            ? [...draft.type, label]
                                            : draft.type.filter((value) => value !== label),
                                    )
                                }
                                clearSelection={() => updateList("type", [])}
                            />
                            {menu("sellingType", "Tipo de venda", options?.sellingTypes ?? [])}
                            {menu(
                                "geocodePrecision",
                                "Precisão no mapa",
                                options?.geocodePrecisions ?? [],
                                precisionLabels,
                            )}
                            {menu("createdAtDate", "Publicado em", options?.createdAtDates ?? [])}
                        </div>
                    </fieldset>
                </form>
                <DrawerFooter className="grid grid-cols-2 border-t px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <Button type="button" variant="outline" className="h-11" onClick={() => setDraft(emptyFilters)}>
                        Limpar filtros
                    </Button>
                    <Button type="submit" form="property-filters" className="h-11" disabled={invalidPrice}>
                        Aplicar filtros
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
