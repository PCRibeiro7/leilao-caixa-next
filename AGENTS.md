# Working on Leilão Caixa

Leilão Caixa is a Next.js App Router app for exploring Caixa property listings on a map and in a table. Supabase stores the listings, and Netlify functions run the import and backup jobs. See [the development guide](docs/development.md) for local setup and verification.

## Where to make changes

| Area                         | Start here                                                                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Map and table                | [Map page](src/app/page.tsx), [table page](src/app/table/page.tsx), [map components](src/components/map), [table components](src/components/properties-table)                         |
| Shared filters               | [Filter UI](src/components/filter), [filter types](src/types/PropertyFilters.ts), [fetch hooks](src/hooks), [property API](src/app/api/properties)                                    |
| Listing import and geocoding | [CLI entry points](src/scripts/cli), [pipeline steps](src/scripts/steps), [CSV parser](src/scripts/parsers/csv-to-property.ts), [geocoder chain](src/scripts/utils/geocoder-chain.ts) |
| Supabase and scheduled work  | [Database types](src/types/database.ts), [services](src/services), [Netlify functions](netlify/functions), [pipeline state migration](supabase/migrations/create_pipeline_state.sql)  |

## Project conventions

- Keep user-facing copy in Brazilian Portuguese and preserve the existing Brazilian number, currency, and date formats.
- Review both `/` and `/table` when changing shared filters. Update the filter UI, TypeScript contract, and route handlers together when the request or response shape changes.
- Keep Leaflet behind the existing client-only [map wrapper](src/components/map/map-container.tsx). Keep Supabase service-role credentials and provider secrets in server-side code.
- Use the configured local verification commands in the [development guide](docs/development.md). Use a dedicated development Supabase project when exercising the data pipeline because the import can delete listings and the jobs write to Storage.
