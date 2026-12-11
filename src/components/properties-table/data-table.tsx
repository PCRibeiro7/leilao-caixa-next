"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type SortingState,
    type TableOptions,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";

type Props<T> = {
    columns: TableOptions<T>["columns"];
    data: T[];
    getRowId: (item: T) => string;
    selectedId?: string;
    onSelect: (item: T, trigger: HTMLElement) => void;
    renderCard: (item: T, selected: boolean) => ReactNode;
};

const mobileSortOptions = [
    { id: "price", desc: false, label: "Menor preço" },
    { id: "price", desc: true, label: "Maior preço" },
    { id: "discount", desc: true, label: "Maior desconto" },
    { id: "area", desc: true, label: "Maior área" },
];

export function DataTable<T>({ columns, data, getRowId, selectedId, onSelect, renderCard }: Props<T>) {
    const [sorting, setSorting] = useState<SortingState>([]);

    const table = useReactTable({
        data,
        columns,
        getRowId,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        state: { sorting },
        initialState: { pagination: { pageIndex: 0, pageSize: 20 } },
    });
    const rows = table.getRowModel().rows;
    const { pageIndex, pageSize } = table.getState().pagination;
    const start = pageIndex * pageSize + 1;
    const end = start + rows.length - 1;
    const mobileSort = mobileSortOptions.findIndex(
        ({ id, desc }) => sorting[0]?.id === id && sorting[0]?.desc === desc,
    );

    return (
        <div className="min-w-0 md:overflow-hidden md:rounded-xl md:border md:bg-card">
            <div className="mb-3 flex items-center justify-between gap-3 md:hidden">
                <label htmlFor="property-sort" className="text-sm font-medium">
                    Ordenar por
                </label>
                <select
                    id="property-sort"
                    className="h-10 max-w-[65%] rounded-lg border bg-background px-2 text-sm"
                    value={mobileSort}
                    onChange={(event) => {
                        const option = mobileSortOptions[Number(event.target.value)];
                        setSorting(option ? [{ id: option.id, desc: option.desc }] : []);
                    }}
                >
                    <option value={-1}>Ordem padrão</option>
                    {mobileSortOptions.map(({ label }, index) => (
                        <option key={label} value={index}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>
            <ul className="grid gap-2.5 md:hidden">
                {rows.map((row) => (
                    <li key={row.id}>{renderCard(row.original, row.id === selectedId)}</li>
                ))}
            </ul>
            <div className="hidden overflow-auto md:block md:max-h-[calc(100dvh-17rem)] md:min-h-20">
                <Table className="min-w-[860px]">
                    <TableHeader className="sticky top-0 z-[1] bg-secondary [&_th]:whitespace-nowrap">
                        {table.getHeaderGroups().map((group) => (
                            <TableRow key={group.id}>
                                {group.headers.map((header, index) => {
                                    const sort = header.column.getIsSorted();
                                    return (
                                        <TableHead
                                            key={header.id}
                                            scope="col"
                                            aria-sort={
                                                sort === "asc"
                                                    ? "ascending"
                                                    : sort === "desc"
                                                      ? "descending"
                                                      : undefined
                                            }
                                            className={index === 0 ? "min-w-44 pl-4" : ""}
                                        >
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow
                                key={row.id}
                                data-state={row.id === selectedId ? "selected" : undefined}
                                className="cursor-pointer"
                                onClick={(event) => {
                                    const button = event.currentTarget.querySelector("button");
                                    if (button) onSelect(row.original, button);
                                }}
                            >
                                {row.getVisibleCells().map((cell, index) => {
                                    const content = flexRender(cell.column.columnDef.cell, cell.getContext());
                                    return (
                                        <TableCell key={cell.id} className={index === 0 ? "pl-4" : ""}>
                                            {index === 0 ? (
                                                <button
                                                    type="button"
                                                    className="max-w-full rounded-sm text-left focus-visible:outline focus-visible:outline-primary hover:underline"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        onSelect(row.original, event.currentTarget);
                                                    }}
                                                >
                                                    {content}
                                                </button>
                                            ) : (
                                                content
                                            )}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t py-2.5 text-sm md:mt-0 md:px-4">
                <div className="hidden items-center gap-2 text-muted-foreground md:flex">
                    <label htmlFor="property-page-size">Linhas por página</label>
                    <select
                        id="property-page-size"
                        value={pageSize}
                        className="h-9 rounded-lg border bg-background px-2 text-foreground"
                        onChange={(event) => table.setPageSize(Number(event.target.value))}
                    >
                        {[20, 50, 100, 500].map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </div>
                <span className="text-muted-foreground">
                    {start.toLocaleString("pt-BR")}–{end.toLocaleString("pt-BR")} de{" "}
                    {data.length.toLocaleString("pt-BR")}
                </span>
                <div className="flex gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Página anterior"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeft aria-hidden />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Próxima página"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRight aria-hidden />
                    </Button>
                </div>
            </div>
        </div>
    );
}
