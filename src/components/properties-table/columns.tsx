"use client";

import { Button } from "@/components/ui/button";
import type { PropertySummary } from "@/types/Property";
import { getArea, getPropertyPrice } from "@/utils/property-display";
import { createColumnHelper, type Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

function Header<T>({ label, column }: { label: string; column: Column<PropertySummary, T> }) {
    const direction = column.getIsSorted();
    const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ArrowUpDown;

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 px-2 font-semibold"
            onClick={column.getToggleSortingHandler()}
        >
            {label}
            <Icon aria-hidden className={direction ? "text-primary" : "text-muted-foreground"} />
        </Button>
    );
}

const column = createColumnHelper<PropertySummary>();

export const columns = [
    column.accessor((property) => property.address ?? undefined, {
        id: "address",
        header: ({ column }) => <Header column={column} label="Imóvel" />,
        sortUndefined: "last",
        cell: ({ row }) => (
            <span className="block max-w-[22rem] text-left font-medium text-foreground">
                {row.original.address || row.original.type || "Imóvel " + row.original.caixaId}
            </span>
        ),
    }),
    column.accessor((property) => property.price ?? undefined, {
        id: "price",
        header: ({ column }) => <Header column={column} label="Preço" />,
        sortingFn: "basic",
        sortDescFirst: false,
        sortUndefined: "last",
        cell: ({ row }) => (
            <span className="whitespace-nowrap font-semibold tabular-nums text-primary">
                {getPropertyPrice(row.original)}
            </span>
        ),
    }),
    column.accessor((property) => property.discount ?? undefined, {
        id: "discount",
        header: ({ column }) => <Header column={column} label="Desconto" />,
        sortingFn: "basic",
        sortUndefined: "last",
        cell: ({ getValue }) => {
            const value = getValue();
            return value !== undefined ? <span className="tabular-nums">{value.toLocaleString("pt-BR")}%</span> : "—";
        },
    }),
    column.accessor((property) => property.city ?? undefined, {
        id: "city",
        header: ({ column }) => <Header column={column} label="Cidade" />,
        sortUndefined: "last",
        cell: ({ row }) => [row.original.city, row.original.state].filter(Boolean).join(" – ") || "—",
    }),
    column.accessor((property) => property.neighborhood ?? undefined, {
        id: "neighborhood",
        header: ({ column }) => <Header column={column} label="Bairro" />,
        sortUndefined: "last",
        cell: ({ getValue }) => getValue() || "—",
    }),
    column.accessor(getArea, {
        id: "area",
        header: ({ column }) => <Header column={column} label="Área" />,
        sortingFn: "basic",
        sortUndefined: "last",
        cell: ({ getValue }) => {
            const value = getValue();
            return value ? (
                <span className="whitespace-nowrap tabular-nums">{value.toLocaleString("pt-BR")} m²</span>
            ) : (
                "—"
            );
        },
    }),
    column.accessor("type", {
        header: ({ column }) => <Header column={column} label="Tipo de imóvel" />,
        cell: ({ getValue }) => getValue() || "—",
    }),
    column.accessor("sellingType", {
        header: ({ column }) => <Header column={column} label="Tipo de venda" />,
        cell: ({ getValue }) => getValue() || "—",
    }),
];
