"use client";

import SearchBar, { AppliedFilters } from "@/components/filter/search-bar";
import { emptyFilters, readFilters, writeFilters } from "@/components/filter/search-state";
import MapContainer from "@/components/map/map-container";
import PropertiesTable from "@/components/properties-table";
import PropertyPreview from "@/components/property-preview";
import { Button } from "@/components/ui/button";
import useFetchFilterOptions from "@/hooks/useFetchFilterOptions";
import useFetchProperties, { type SearchView } from "@/hooks/useFetchProperties";
import useMediaQuery from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import type { PropertyMarker } from "@/types/Property";
import type { PropertyFilters } from "@/types/PropertyFilters";
import { hasMapPosition } from "@/utils/property-display";
import { Building2, List, LoaderCircle, Map, MapPinOff, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";

const emptyMarkers: PropertyMarker[] = [];

function ResultsNotice({
    title,
    description,
    action,
    onAction,
    noPins,
}: {
    title: string;
    description?: string;
    action?: string;
    onAction?: () => void;
    noPins?: boolean;
}) {
    const Icon = noPins ? MapPinOff : Search;
    return (
        <div className="mx-auto flex max-w-sm flex-col items-center gap-3 rounded-2xl border bg-card px-5 py-5 text-center shadow-sm sm:px-7">
            <div className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                <Icon aria-hidden className="size-5" />
            </div>
            <div className="space-y-1">
                <p className="font-semibold">{title}</p>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {action && (
                <Button type="button" variant="outline" onClick={onAction}>
                    {action}
                </Button>
            )}
        </div>
    );
}

function Explorer({ view }: { view: SearchView }) {
    const params = useSearchParams();
    const query = params.toString();
    const filters = useMemo(() => readFilters(new URLSearchParams(query)), [query]);
    const filtersQuery = writeFilters(filters);
    const linkQuery = query ? "?" + query : "";
    const { options, error: optionsError, retry: retryOptions } = useFetchFilterOptions();
    const { results, loading, error, retry } = useFetchProperties(filters, view);
    const showTableMap = useMediaQuery("(min-width: 1100px)");
    const [selection, setSelection] = useState<{ id: string; fromTable: boolean } | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const focusTarget = useRef<HTMLElement | null>(null);
    const mainRef = useRef<HTMLElement>(null);
    const properties = results?.properties ?? emptyMarkers;
    const tableResults = results?.view === "table" ? results.properties : null;
    const count = properties.length;
    const mapCount = useMemo(() => properties.filter(hasMapPosition).length, [properties]);

    function applyFilters(next: PropertyFilters) {
        const nextQuery = writeFilters(next);
        if (nextQuery === filtersQuery) return;
        window.history.pushState(null, "", window.location.pathname + (nextQuery ? "?" + nextQuery : ""));
    }

    function selectProperty(id: string, fromTable: boolean, trigger?: HTMLElement | null) {
        focusTarget.current = trigger ?? null;
        setSelection({ id, fromTable });
        setPreviewOpen(true);
    }

    const map = (
        <MapContainer
            properties={properties}
            locationKey={results?.locationKey}
            selectedId={selection?.id}
            focusSelected={selection?.fromTable}
            compact={view === "table"}
            onSelect={(id, trigger) => selectProperty(id, false, trigger)}
        />
    );

    const tabClasses =
        "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:px-3.5";
    const countText = count === 1 ? "1 imóvel encontrado" : count.toLocaleString("pt-BR") + " imóveis encontrados";
    const noResults = error ? (
        <ResultsNotice title="Não foi possível carregar os imóveis" action="Tentar novamente" onAction={retry} />
    ) : (
        <ResultsNotice
            title="Nenhum imóvel encontrado"
            description="Ajuste a localização ou os filtros para ampliar a busca."
            action={filtersQuery ? "Limpar filtros" : undefined}
            onAction={() => applyFilters(emptyFilters)}
        />
    );

    return (
        <div className="flex min-h-dvh flex-col bg-[#f4f7f5] dark:bg-background">
            <header className="border-b bg-card">
                <div className="mx-auto max-w-[1600px] space-y-3 px-3 pb-3 pt-3 sm:px-5 sm:pt-4 lg:px-7">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight sm:gap-2.5 sm:text-xl">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground sm:size-10">
                                <Building2 aria-hidden className="size-5" />
                            </span>
                            Leilão Caixa
                        </h1>
                        <nav
                            aria-label="Visualização dos imóveis"
                            className="flex shrink-0 gap-1 rounded-xl border bg-muted/70 p-0.5"
                        >
                            <Link
                                href={"/" + linkQuery}
                                aria-current={view === "map" ? "page" : undefined}
                                className={cn(
                                    tabClasses,
                                    view === "map"
                                        ? "bg-card text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                <Map aria-hidden className="size-4" /> Mapa
                            </Link>
                            <Link
                                href={"/table" + linkQuery}
                                aria-current={view === "table" ? "page" : undefined}
                                className={cn(
                                    tabClasses,
                                    view === "table"
                                        ? "bg-card text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                <List aria-hidden className="size-4" /> Tabela
                            </Link>
                        </nav>
                    </div>
                    <SearchBar options={options} filters={filters} onChange={applyFilters} />
                    {optionsError && (
                        <div role="alert" className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                            Não foi possível carregar as opções de filtro.
                            <Button type="button" variant="link" size="sm" className="px-0" onClick={retryOptions}>
                                Tentar novamente<span className="sr-only"> carregar os filtros</span>
                            </Button>
                        </div>
                    )}
                </div>
            </header>

            <main
                ref={mainRef}
                tabIndex={-1}
                aria-label={view === "map" ? "Mapa de imóveis" : "Resultados da busca"}
                className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 px-3 pb-3 pt-2.5 outline-none sm:px-5 sm:pb-5 lg:px-7"
            >
                <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                    <div role="status" className="flex min-h-8 shrink-0 items-center gap-2 text-sm">
                        {loading && (
                            <LoaderCircle aria-hidden className="size-4 text-primary motion-safe:animate-spin" />
                        )}
                        <span className="font-semibold">
                            {loading
                                ? results
                                    ? "Atualizando resultados…"
                                    : "Buscando imóveis…"
                                : error
                                  ? count
                                      ? "Resultados anteriores"
                                      : "Busca indisponível"
                                  : countText}
                        </span>
                        {!loading && !error && view === "map" && count > mapCount && (
                            <span className="text-xs text-muted-foreground">
                                · {mapCount.toLocaleString("pt-BR")} no mapa
                            </span>
                        )}
                    </div>
                    <AppliedFilters filters={filters} onChange={applyFilters} />
                </div>
                {error && count > 0 && (
                    <div
                        role="alert"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-3 py-2 text-sm"
                    >
                        <p>
                            Não foi possível atualizar a busca. Os resultados da busca anterior continuam disponíveis.
                        </p>
                        <Button type="button" variant="outline" size="sm" onClick={retry}>
                            Tentar novamente
                        </Button>
                    </div>
                )}

                {view === "map" ? (
                    <div className="relative isolate min-h-[340px] flex-1 overflow-hidden rounded-2xl border bg-muted shadow-sm">
                        <div className="absolute inset-0">{map}</div>
                        {!loading && !mapCount && (!error || !count) && (
                            <div
                                role={error ? "alert" : undefined}
                                className="absolute inset-x-8 top-1/2 z-[600] -translate-y-1/2"
                            >
                                {count ? (
                                    <ResultsNotice
                                        noPins
                                        title="Imóveis sem localização no mapa"
                                        description="Veja os resultados desta busca na tabela."
                                    />
                                ) : (
                                    noResults
                                )}
                            </div>
                        )}
                    </div>
                ) : tableResults && tableResults.length > 0 ? (
                    <div className="grid min-w-0 items-start gap-4 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(280px,27%)]">
                        <PropertiesTable
                            properties={tableResults}
                            selectedId={selection?.id}
                            onSelect={(property, trigger) => selectProperty(property.caixaId, true, trigger)}
                        />
                        {showTableMap && (
                            <aside
                                aria-label="Mapa dos resultados"
                                className="overflow-hidden rounded-xl border bg-card shadow-sm"
                            >
                                <h2 className="border-b px-4 py-2.5 text-sm font-semibold">Mapa dos resultados</h2>
                                <div className="relative isolate h-[clamp(280px,54dvh,540px)]">
                                    {map}
                                    {!mapCount && (
                                        <p className="absolute inset-x-4 top-1/2 z-[600] -translate-y-1/2 rounded-lg border bg-card p-3 text-center text-sm text-muted-foreground">
                                            Os imóveis desta busca não têm localização no mapa.
                                        </p>
                                    )}
                                </div>
                            </aside>
                        )}
                    </div>
                ) : loading ? (
                    <div aria-hidden className="grid gap-3">
                        {[0, 1, 2].map((item) => (
                            <div key={item} className="h-20 rounded-xl border bg-card motion-safe:animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid min-h-64 place-items-center px-4" role={error ? "alert" : undefined}>
                        {noResults}
                    </div>
                )}
            </main>

            <PropertyPreview
                caixaId={previewOpen ? (selection?.id ?? null) : null}
                onClose={() => setPreviewOpen(false)}
                returnFocus={() => {
                    const target = focusTarget.current?.isConnected ? focusTarget.current : mainRef.current;
                    target?.focus({ preventScroll: true });
                }}
            />
        </div>
    );
}

export default function PropertyExplorer({ view }: { view: SearchView }) {
    return (
        <Suspense
            fallback={
                <div role="status" className="grid min-h-dvh place-items-center text-sm text-muted-foreground">
                    Carregando busca de imóveis…
                </div>
            }
        >
            <Explorer view={view} />
        </Suspense>
    );
}
