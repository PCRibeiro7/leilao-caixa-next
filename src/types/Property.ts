import type { Database } from "./database";

export enum PropertyType {
    Apartment = "Apartamento",
    House = "Casa",
    Land = "Terreno",
    Store = "Loja",
    Warehouse = "Galpão",
    Others = "Outros",
    Building = "Prédio",
    Office = "Sala",
    TwoStoryHouse = "Sobrado",
    Comercial = "Comercial",
    Rural = "Imóvel rural",
    Unknown = "Desconhecido",
}

export interface Property {
    caixaId: string;
    state: string;
    city: string;
    neighborhood: string;
    address: string;
    street: string;
    number?: number;
    sellingType: string;
    price: number;
    priceAsCurrency: string;
    evaluationPrice: number;
    discount: number;
    type: PropertyType;
    totalArea: number;
    builtArea: number;
    landArea: number;
    bedrooms?: number;
    createdAt: string;
}

export enum GeocodePrecision {
    address = "address",
    street = "street",
    neighborhood = "neighborhood",
    city = "city",
}

export enum GeocodeProvider {
    GoogleMaps = "GoogleMaps",
    Nominatim = "Nominatim",
    Radar = "Radar",
    GeocodeMaps = "GeocodeMaps",
}

export interface GeocodedProperty extends Property {
    latitude: number;
    longitude: number;
    geocodePrecision: GeocodePrecision;
    geocodeProvider: GeocodeProvider;
}

type PropertyRow = Database["public"]["Tables"]["properties"]["Row"];

export type PropertyMarker = Pick<PropertyRow, "caixaId" | "latitude" | "longitude" | "geocodePrecision">;

export type PropertySummary = PropertyMarker &
    Pick<
        PropertyRow,
        | "address"
        | "city"
        | "state"
        | "neighborhood"
        | "type"
        | "sellingType"
        | "price"
        | "priceAsCurrency"
        | "discount"
        | "totalArea"
        | "builtArea"
        | "landArea"
        | "bedrooms"
    >;

export type PropertyDetails = PropertySummary & Pick<PropertyRow, "evaluationPrice" | "street" | "number">;
