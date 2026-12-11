import type { PropertyMarker, PropertySummary } from "@/types/Property";

export const formatCurrency = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function hasMapPosition(
    property: PropertyMarker,
): property is PropertyMarker & { latitude: number; longitude: number } {
    const { latitude, longitude } = property;
    return (
        latitude !== null &&
        longitude !== null &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        Math.abs(latitude) <= 90 &&
        Math.abs(longitude) <= 180
    );
}

export function getArea(property: Pick<PropertySummary, "totalArea" | "builtArea" | "landArea">) {
    return property.totalArea || property.builtArea || property.landArea || undefined;
}

export function getPropertyPrice(property: Pick<PropertySummary, "price" | "priceAsCurrency">) {
    return property.price === null ? property.priceAsCurrency || "Preço indisponível" : formatCurrency(property.price);
}

export function getPropertyLocation(property: Pick<PropertySummary, "neighborhood" | "city" | "state">) {
    return [property.neighborhood, [property.city, property.state].filter(Boolean).join(" – ")]
        .filter(Boolean)
        .join(", ");
}
