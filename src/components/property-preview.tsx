"use client";

import { precisionLabels } from "@/components/filter/search-state";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import useMediaQuery from "@/hooks/useMediaQuery";
import type { PropertyDetails } from "@/types/Property";
import {
    formatCurrency,
    getArea,
    getPropertyLocation,
    getPropertyPrice,
    hasMapPosition,
} from "@/utils/property-display";
import { ExternalLink, MapPin, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const fallbackImage = "/placeholder-property.svg";

function PropertyPhoto({ caixaId }: { caixaId: string }) {
    const [attempt, setAttempt] = useState(0);
    const imageId = (caixaId + (21 + attempt)).padStart(15, "0");
    const source = attempt > 2 ? fallbackImage : "https://venda-imoveis.caixa.gov.br/fotos/F" + imageId + ".jpg";

    return (
        <Image
            src={source}
            alt={source === fallbackImage ? "Foto indisponível" : "Foto do imóvel no anúncio da Caixa"}
            width={440}
            height={248}
            unoptimized
            onError={source === fallbackImage ? undefined : () => setAttempt((previous) => previous + 1)}
            className="aspect-video w-full rounded-xl bg-muted object-cover"
        />
    );
}

function PropertyContent({ property }: { property: PropertyDetails }) {
    const area = getArea(property);
    const location = getPropertyLocation(property);
    const precision = property.geocodePrecision;
    const isApproximate = hasMapPosition(property) && precision !== "address";
    const street = property.number && property.street ? property.street + ", " + property.number : property.address;
    const address = [street, property.city, property.state].filter(Boolean).join(", ");

    return (
        <div className="space-y-5">
            <PropertyPhoto caixaId={property.caixaId} />
            <div className="space-y-1">
                <p className="text-2xl font-semibold tracking-tight">
                    {property.address || property.type || "Imóvel Caixa"}
                </p>
                {location && (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin aria-hidden className="size-4 shrink-0" />
                        {location}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border bg-secondary/45 p-4">
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Preço anunciado</p>
                    <p className="mt-1 text-lg font-semibold tracking-tight text-primary">
                        {getPropertyPrice(property)}
                    </p>
                </div>
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Avaliação da Caixa</p>
                    <p className="mt-1 text-lg font-medium tracking-tight">
                        {property.evaluationPrice ? formatCurrency(property.evaluationPrice) : "Indisponível"}
                    </p>
                </div>
                {property.discount !== null && property.discount > 0 && (
                    <div className="col-span-2">
                        <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
                            {property.discount.toLocaleString("pt-BR")}% abaixo da avaliação
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {[
                    property.type,
                    area && area.toLocaleString("pt-BR") + " m²",
                    property.bedrooms ? property.bedrooms + (property.bedrooms === 1 ? " quarto" : " quartos") : null,
                    property.sellingType,
                ]
                    .filter(Boolean)
                    .map((item, index) => (
                        <span key={index} className="rounded-md border px-2.5 py-1.5 text-xs font-medium">
                            {item}
                        </span>
                    ))}
            </div>

            {isApproximate && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-2.5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <div>
                        <p className="font-semibold">Localização aproximada</p>
                        <p className="text-xs">
                            {precision && precisionLabels[precision]
                                ? "Precisão do marcador: " + precisionLabels[precision].toLocaleLowerCase("pt-BR") + "."
                                : "A precisão deste marcador é desconhecida."}
                        </p>
                    </div>
                </div>
            )}

            <div className="grid gap-2 border-t pt-4">
                <Button asChild className="h-11 rounded-xl">
                    <a
                        href={
                            "https://venda-imoveis.caixa.gov.br/sistema/detalhe-imovel.asp?hdnimovel=" +
                            encodeURIComponent(property.caixaId)
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Ver anúncio na Caixa <ExternalLink aria-hidden />
                    </a>
                </Button>
                {address && (
                    <Button asChild variant="outline" className="h-11 rounded-xl">
                        <a
                            href={
                                "https://www.google.com/maps/search/?" +
                                new URLSearchParams({ api: "1", query: address })
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Ver endereço no Google Maps <ExternalLink aria-hidden />
                        </a>
                    </Button>
                )}
            </div>
        </div>
    );
}

export default function PropertyPreview({
    caixaId,
    onClose,
    returnFocus,
}: {
    caixaId: string | null;
    onClose: () => void;
    returnFocus: () => void;
}) {
    const desktop = useMediaQuery("(min-width: 768px)");
    const [detail, setDetail] = useState<{ key: string; property: PropertyDetails | null } | null>(null);
    const [attempt, setAttempt] = useState(0);
    const key = caixaId + ":" + attempt;

    useEffect(() => {
        if (!caixaId) return;
        const controller = new AbortController();

        async function load(id: string) {
            try {
                const response = await fetch("/api/properties/" + encodeURIComponent(id), {
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error("Falha ao carregar o imóvel.");
                const property: PropertyDetails = await response.json();
                if (!controller.signal.aborted) setDetail({ key, property });
            } catch {
                if (!controller.signal.aborted) setDetail({ key, property: null });
            }
        }

        load(caixaId);
        return () => controller.abort();
    }, [caixaId, key]);

    const ready = caixaId !== null && detail?.key === key;

    return (
        <Drawer
            open={caixaId !== null}
            direction={desktop ? "right" : "bottom"}
            shouldScaleBackground={false}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DrawerContent
                className={
                    desktop
                        ? "inset-y-0 left-auto right-0 mt-0 h-dvh w-[440px] rounded-none [&>div:first-child]:hidden"
                        : "max-h-[90dvh] rounded-t-2xl"
                }
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    returnFocus();
                }}
            >
                <DrawerHeader className="flex items-start justify-between gap-3 border-b px-5 text-left">
                    <div className="space-y-2 pt-1">
                        <DrawerTitle>Detalhes do imóvel</DrawerTitle>
                        <DrawerDescription>Imóvel Caixa · {caixaId}</DrawerDescription>
                    </div>
                    <DrawerClose asChild>
                        <Button variant="ghost" size="icon" aria-label="Fechar detalhes do imóvel">
                            <X aria-hidden />
                        </Button>
                    </DrawerClose>
                </DrawerHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    {!ready ? (
                        <div role="status" className="space-y-3">
                            <div className="aspect-video rounded-xl bg-muted motion-safe:animate-pulse" />
                            <p className="text-sm text-muted-foreground">Carregando detalhes do imóvel…</p>
                        </div>
                    ) : detail.property ? (
                        <PropertyContent key={detail.property.caixaId} property={detail.property} />
                    ) : (
                        <div role="alert" className="space-y-3">
                            <p>Não foi possível carregar os detalhes do imóvel.</p>
                            <Button variant="outline" onClick={() => setAttempt((previous) => previous + 1)}>
                                Tentar novamente
                            </Button>
                        </div>
                    )}
                </div>
            </DrawerContent>
        </Drawer>
    );
}
