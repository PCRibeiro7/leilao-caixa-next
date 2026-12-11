import { PropertyFilters } from "@/types/PropertyFilters";
import { createClient } from "@/utils/supabase/server";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

interface FilterableQuery {
    gte(column: string, value: number): this;
    lte(column: string, value: number): this;
    in(column: string, values: readonly string[]): this;
    or(filters: string): this;
}

function applyFilters<Q extends FilterableQuery>(query: Q, filters: PropertyFilters): Q {
    if (filters.minPrice > 0) {
        query = query.gte("price", filters.minPrice);
    }
    if (filters.maxPrice > 0) {
        query = query.lte("price", filters.maxPrice);
    }
    if (filters.minDiscount > 0) {
        query = query.gte("discount", filters.minDiscount);
    }
    if (filters.sellingType.length > 0) {
        query = query.in("sellingType", filters.sellingType);
    }
    if (filters.type.length > 0) {
        query = query.in("type", filters.type);
    }
    if (filters.state.length > 0) {
        query = query.in("state", filters.state);
    }
    if (filters.city.length > 0) {
        query = query.in("city", filters.city);
    }
    if (filters.neighborhood.length > 0) {
        query = query.in("neighborhood", filters.neighborhood);
    }
    if (filters.geocodePrecision.length > 0) {
        query = query.in("geocodePrecision", filters.geocodePrecision);
    }
    if (filters.createdAtDate.length > 0) {
        const dateConditions = filters.createdAtDate
            .map((dateStr) => {
                const parsed = moment(dateStr, "DD/MM/YYYY");
                if (!parsed.isValid()) return null;
                const start = parsed.startOf("day").toISOString();
                const end = parsed.clone().endOf("day").toISOString();
                return `and(createdAt.gte.${start},createdAt.lte.${end})`;
            })
            .filter(Boolean);

        if (dateConditions.length > 0) {
            query = query.or(dateConditions.join(","));
        }
    }
    return query;
}

export async function POST(request: NextRequest) {
    const filters: PropertyFilters = await request.json();
    const supabase = createClient();

    const countQuery = applyFilters(
        supabase.from("properties").select("caixaId", { count: "exact", head: true }),
        filters,
    );
    const { count, error } = await countQuery;
    if (error || count === null) return resultsError();
    const totalCount = count;

    if (totalCount === 0) {
        return NextResponse.json([]);
    }

    const columns =
        request.nextUrl.searchParams.get("view") === "table"
            ? "caixaId, latitude, longitude, geocodePrecision, address, city, state, neighborhood, type, sellingType, price, priceAsCurrency, discount, totalArea, builtArea, landArea, bedrooms"
            : "caixaId, latitude, longitude, geocodePrecision";
    const promises = [];
    for (let i = 0; i < totalCount; i += 1000) {
        const pageQuery = applyFilters(supabase.from("properties").select(columns), filters).order("caixaId");
        promises.push(pageQuery.range(i, i + 999));
    }

    const results = await Promise.all(promises);
    if (results.some((result) => result.error)) return resultsError();

    return NextResponse.json(results.flatMap((result) => result.data ?? []));
}

function resultsError() {
    return NextResponse.json({ error: "Não foi possível carregar os imóveis." }, { status: 500 });
}
