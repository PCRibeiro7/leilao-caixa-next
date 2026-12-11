"use client";

import type { PropertySummary } from "@/types/Property";
import { getArea, getPropertyLocation, getPropertyPrice } from "@/utils/property-display";
import { ChevronRight } from "lucide-react";
import { columns } from "./columns";
import { DataTable } from "./data-table";

type Props = {
    properties: PropertySummary[];
    selectedId?: string;
    onSelect: (property: PropertySummary, trigger: HTMLElement) => void;
};

export default function PropertiesTable({ properties, selectedId, onSelect }: Props) {
    return (
        <DataTable
            columns={columns}
            data={properties}
            getRowId={(property) => property.caixaId}
            selectedId={selectedId}
            onSelect={onSelect}
            renderCard={(property, selected) => {
                const area = getArea(property);
                return (
                    <button
                        type="button"
                        data-state={selected ? "selected" : undefined}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl border bg-card p-3.5 text-left shadow-sm hover:border-primary/60 focus-visible:outline focus-visible:outline-primary data-[state=selected]:border-primary"
                        onClick={(event) => onSelect(property, event.currentTarget)}
                    >
                        <span className="grid min-w-0 gap-1">
                            <span className="text-base font-semibold text-primary">{getPropertyPrice(property)}</span>
                            <span className="line-clamp-2 text-sm font-medium">
                                {property.address || property.type || "Imóvel " + property.caixaId}
                            </span>
                            <span className="text-xs text-muted-foreground">{getPropertyLocation(property)}</span>
                            <span className="flex flex-wrap gap-x-2.5 gap-y-0.5 pt-1 text-xs text-muted-foreground">
                                {property.type && <span>{property.type}</span>}
                                {area && <span>{area.toLocaleString("pt-BR")} m²</span>}
                                {property.discount !== null && property.discount > 0 && (
                                    <span className="font-semibold text-primary">
                                        {property.discount.toLocaleString("pt-BR")}% de desconto
                                    </span>
                                )}
                            </span>
                        </span>
                        <ChevronRight
                            aria-hidden
                            className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                        />
                    </button>
                );
            }}
        />
    );
}
