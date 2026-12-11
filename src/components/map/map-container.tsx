"use client";

import type { MapProps } from "@/components/map";
import dynamic from "next/dynamic";

const ClientMap = dynamic(() => import("@/components/map"), {
    ssr: false,
    loading: () => (
        <div role="status" className="grid h-full place-items-center bg-muted text-sm text-muted-foreground">
            Carregando mapa…
        </div>
    ),
});

export default function MapContainer(props: MapProps) {
    return <ClientMap {...props} />;
}
