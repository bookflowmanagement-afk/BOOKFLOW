---
name: OpenAPI params collision fix
description: TS2308 collision in lib/api-zod when an operation has both path AND query parameters
---

## The rule
Never define an OpenAPI operation that has both path params AND query params if you want to avoid a TS2308 collision in `lib/api-zod`.

**Why:** Orval generates `<OperationPascal>Params` as both a Zod schema in `generated/api.ts` AND a TypeScript type in `generated/types/`. Both are re-exported via `lib/api-zod/src/index.ts`, causing a duplicate export error.

- Path-only operations → generates `<Op>PathParams` (or just params, no collision in practice)  
- Query-only operations → generates `<Op>QueryParams` (no collision)  
- Both path + query → generates `<Op>Params` in BOTH files → collision

**How to apply:** When you need both path params and query params on the same endpoint, either:
1. Remove the query param (move filtering to client-side or embed in path)
2. Rename the operationId so the generated type name doesn't clash with another already exported name (rarely works — the collision is inherent)

The safe fix is option 1: remove query params from endpoints that also have path params.
