# Folder Structure

```text
src/
  app/
    (auth)/
      login/
      signup/
      forgot-password/
    (dashboard)/
      dashboard/
      pipeline/
      contacts/
      tasks/
      analytics/
      commissions/
      notifications/
      settings/
    api/
      leads/
      tasks/
      activities/
      analytics/
      commissions/
      notifications/
      ai/
    layout.tsx
    page.tsx
    globals.css
  components/
    app-shell/
    auth/
    dashboard/
    pipeline/
    contacts/
    tasks/
    analytics/
    commissions/
    notifications/
    settings/
    ui/
  lib/
    auth/
    data/
    permissions/
    supabase/
    validation/
    utils.ts
  store/
    app-store.ts
  types/
    crm.ts
    database.ts
supabase/
  migrations/
docs/
  architecture.md
  schema.md
  folder-structure.md
  ui-wireframes.md
  roadmap.md
```

## Module Rules

- `app` owns routes, layouts, route handlers, and page composition.
- `components` owns reusable visual and interactive components.
- `lib` owns server/client utilities, auth helpers, permissions, validation, and data access.
- `store` owns short-lived UI state only.
- `types` owns shared TypeScript contracts.
- `supabase/migrations` owns database schema and policies.
