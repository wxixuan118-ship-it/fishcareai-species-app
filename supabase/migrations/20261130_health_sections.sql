-- 2026-11-30: long-form block body for rewritten fish-health pages.
-- Nullable: rows without it keep rendering the legacy field-by-field template.
-- See lib/health-sections.ts and components/HealthSections.tsx.

ALTER TABLE fish_health_content
  ADD COLUMN IF NOT EXISTS sections jsonb;

COMMENT ON COLUMN fish_health_content.sections IS
  'Optional SectionBlock[] body for rewritten pages (adsense-audit/rewrites). NULL = legacy template.';
