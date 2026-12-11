"use client";

import { Button } from "@/components/ui/button";
import type { PropertyMarker } from "@/types/Property";
import { hasMapPosition } from "@/utils/property-display";
import { DivIcon, latLngBounds, type LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import { ScanLine } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "./map.css";

export type MapProps = {
    properties: PropertyMarker[];
    locationKey: string | undefined;
    selectedId?: string;
    focusSelected?: boolean;
    compact?: boolean;
    onSelect: (id: string, trigger?: HTMLElement | null) => void;
};

type Plot = PropertyMarker & { position: LatLngTuple };

const brazilCenter: LatLngTuple = [-14.235, -51.9253];

function pin(className: string) {
    return new DivIcon({ className: "listing-marker " + className, iconSize: [26, 32], iconAnchor: [13, 30] });
}

const exactPin = pin("listing-marker--exact");
const approximatePin = pin("listing-marker--approximate");
const selectedPin = pin("listing-marker--selected");

function createClusterIcon(cluster: { getChildCount: () => number }) {
    const count = cluster.getChildCount();
    const size = count >= 100 ? 48 : count >= 20 ? 42 : 36;
    return new DivIcon({
        html: "<span>" + count.toLocaleString("pt-BR") + "</span>",
        className: "listing-cluster",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
}

function MapViewport({ plots, locationKey, focus }: { plots: Plot[]; locationKey?: string; focus?: Plot }) {
    const map = useMap();
    const fittedLocation = useRef<string>();
    const focusedId = useRef<string>();
    const bounds = useMemo(() => latLngBounds(plots.map(({ position }) => position)), [plots]);

    useEffect(() => {
        const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
        observer.observe(map.getContainer());
        return () => observer.disconnect();
    }, [map]);

    useEffect(() => {
        if (locationKey === undefined || fittedLocation.current === locationKey) return;
        if (!bounds.isValid()) {
            fittedLocation.current = undefined;
            return;
        }
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: false });
        fittedLocation.current = locationKey;
    }, [bounds, locationKey, map]);

    useEffect(() => {
        if (focus && focusedId.current !== focus.caixaId) {
            map.setView(focus.position, Math.max(map.getZoom(), 14), { animate: false });
        }
        focusedId.current = focus?.caixaId;
    }, [focus, map]);

    if (!bounds.isValid()) return null;

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Enquadrar resultados no mapa"
            title="Enquadrar resultados no mapa"
            className="absolute right-3 top-3 z-[500] size-10 rounded-lg shadow-md"
            onClick={() => map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: false })}
        >
            <ScanLine aria-hidden />
        </Button>
    );
}

export default function MainMap({ properties, locationKey, selectedId, focusSelected, compact, onSelect }: MapProps) {
    const plots = useMemo(
        () =>
            properties.filter(hasMapPosition).map(
                (property): Plot => ({
                    ...property,
                    position: [property.latitude, property.longitude],
                }),
            ),
        [properties],
    );
    const focus = focusSelected ? plots.find(({ caixaId }) => caixaId === selectedId) : undefined;

    function renderMarker(plot: Plot) {
        const selected = plot.caixaId === selectedId;
        const approximate = plot.geocodePrecision !== "address";
        const label = "Imóvel " + plot.caixaId + (approximate ? " · Localização aproximada" : "");

        return (
            <Marker
                key={plot.caixaId}
                position={plot.position}
                icon={selected ? selectedPin : approximate ? approximatePin : exactPin}
                zIndexOffset={selected ? 1000 : 0}
                title={label}
                alt={label}
                eventHandlers={{ click: (event) => onSelect(plot.caixaId, event.target.getElement()) }}
            />
        );
    }

    return (
        <MapContainer
            center={brazilCenter}
            zoom={4}
            minZoom={3}
            className="h-full w-full bg-muted"
            scrollWheelZoom={!compact}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewport plots={plots} locationKey={locationKey} focus={focus} />
            <MarkerClusterGroup
                chunkedLoading
                iconCreateFunction={createClusterIcon}
                maxClusterRadius={48}
                spiderfyOnMaxZoom
                showCoverageOnHover={false}
            >
                {plots.filter((plot) => plot !== focus).map(renderMarker)}
            </MarkerClusterGroup>
            {focus && renderMarker(focus)}
            {plots.length > 0 && (
                <div className="pointer-events-none absolute bottom-6 left-3 z-[500] flex max-w-[calc(100%-1.5rem)] flex-wrap gap-x-3 gap-y-1 rounded-lg border bg-background/95 px-2.5 py-1.5 text-[11px] font-medium text-foreground shadow-sm">
                    <span className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-emerald-700" aria-hidden /> Endereço
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full border-2 border-amber-700 bg-amber-100" aria-hidden />
                        Localização aproximada
                    </span>
                </div>
            )}
        </MapContainer>
    );
}
