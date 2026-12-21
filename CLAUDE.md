# shop-app

This file provides context about the project for AI assistants.

## Project Overview

- **Ecosystem**: Typescript

## Tech Stack

- **Runtime**: none
- **Package Manager**: bun

### Frontend

- Framework: next
- CSS: tailwind
- UI Library: shadcn-ui

### Backend

- Framework: self
- API: trpc
- Validation: zod

### Database

- Database: postgres
- ORM: drizzle

### Authentication

- Provider: better-auth

### Additional Features

- Testing: vitest
- Caching: redis

## Project Structure

```
shop-app/
├── apps/
│   ├── web/         # Frontend application
├── packages/
│   ├── api/         # API layer
│   ├── auth/        # Authentication
│   └── db/          # Database schema
```

### Shop (`apps/web/src`)

- `app/(store)/[locale]/` - public shop pages; `app/(app)/` - login and dashboard (English only)
- `proxy.ts` - language routing: English has no URL prefix, the others use `/es`, `/fr`, `/de`; the choice is kept in the `NEXT_LOCALE` cookie
- `i18n/messages/<locale>.ts` - interface text (`en.ts` defines the shape). To add a language, also register it in `i18n/config.ts`, `i18n/server.ts` and `i18n/content/index.ts`. `i18n/i18n.test.ts` checks completeness
- `components/store/` - storefront UI. Use `StoreLink` (adds the language prefix), `useI18n()` and `useCatalog()` in client components and `getI18n(params)` in pages
- `lib/store/data.ts` - reads published content from the database, cached under the `cms` tag, which every save in the dashboard expires. After changing the database directly, delete `.next` and restart
- `lib/store/{products,catalog,content}.ts` and `i18n/content/` - only the starting content for `bun run cms:seed`; edit live content in the dashboard
- `lib/store/brand.ts` and `components/store/logo.tsx` - shop name, contact details and logo
- `public/store/` - images, videos and video posters. A new video needs a poster with the same name
- Not connected yet: checkout (`cart-drawer.tsx`) and the newsletter/contact forms (`lib/store/submit-form.ts`)

### CMS and dashboard

- `packages/db/src/schema/cms.ts` - content types (their fields are JSON), entries (values are JSON) and media; queries in `packages/db/src/cms.ts`
- `packages/api/src/cms/fields.ts` - the 15 field types and their validation. A new field type also needs an input in `components/dashboard/field-input.tsx` and an entry in `field-builder.tsx`
- `packages/api/src/cms/system-types.ts` - the built-in types; their `locked` fields are read by the storefront
- `packages/api/src/routers/cms.ts` - use `protectedProcedure` for editors and `adminProcedure` for fields, types and team
- Roles: the first account is `admin`; after that sign-up is closed and admins add people on the Team page
- All tables have row level security without policies, so only the server can read them. Enable it on new tables too
- Hooks in stores must be named `use...`: the React Compiler memoizes other calls and breaks hook order

### Local Supabase

- Run in `packages/db`: `bunx supabase@latest start` / `stop` (needs Docker). Studio is http://127.0.0.1:55323, the database port is 55322
- `apps/web/.env` needs `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (uploads). For a new database run `db:migrate` in `packages/db`, then `bun run cms:seed` in `apps/web`

## Common Commands

- `bun install` - Install dependencies
- `bun dev` - Start development server
- `bun build` - Build for production
- `bun test` - Run tests
- `bun db:push` - Push database schema
- `bun db:studio` - Open database UI

## Better Fullstack project context

`bts.jsonc` is the authority for the current Stack Graph. Its `stackParts` array owns role selection and `ownerPartId` bindings. Top-level option fields are a compatibility projection and must not become a second mutation path.

### Stack Parts, ownership, and evidence

- `backend.api:typescript:trpc`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.auth:typescript:better-auth`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.caching:typescript:redis`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.orm:typescript:drizzle`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.testing:typescript:vitest`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.validation:typescript:zod`. It belongs to `backend:typescript:self`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend:typescript:self`. Its generated target is `apps/server`. Evidence is not mapped for this installed option.
- `containerOrchestration:universal:docker-compose`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `database.dbSetup:universal:supabase`. It belongs to `database:universal:postgres`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `database:universal:postgres`. Its generated target is `packages/db`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `developerEnvironment:universal:devcontainer`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.appPlatform:typescript:pwa`. It belongs to `frontend:typescript:next`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.css:typescript:tailwind`. It belongs to `frontend:typescript:next`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.deploy:typescript:docker`. It belongs to `frontend:typescript:next`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.forms:typescript:react-hook-form`. It belongs to `frontend:typescript:next`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.ui:typescript:shadcn-ui`. It belongs to `frontend:typescript:next`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend:typescript:next`. Its generated target is `apps/web`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `workspaceRunner:universal:turborepo`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.

### Installed-version authority

Use `bts.jsonc` for the generator and schema version. Use local package manifests and lockfiles for installed dependency versions. Do not assume that documentation for a newer Better Fullstack release matches this project.

### Compatibility and lifecycle safety

Run `create-better-fullstack context --json` for bounded roles, capabilities, evidence, compatibility issues, and safe next actions. Run `create-better-fullstack doctor --json` before repairing graph drift. Existing-project writes must start with a plan and use the exact review token. Use `create-better-fullstack recipes check --json` before editing recipe-owned paths or managed regions, and use recipe history plus project recovery commands to undo a reviewed operation.

User code outside an explicit Better Fullstack managed region is not generator-owned. Missing or changed managed-region hashes stop recipe planning for manual review.

<!-- <better-fullstack:recipes sha256=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855> -->

<!-- </better-fullstack:recipes> -->

## Maintenance

Keep CLAUDE.md updated when:

- Adding/removing dependencies
- Changing project structure
- Adding new features or services
- Modifying build/dev workflows

AI assistants should suggest updates to this file when they notice relevant changes.
