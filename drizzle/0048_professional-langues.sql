ALTER TABLE "professional_profiles" ADD COLUMN IF NOT EXISTS "langues" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'professional_profiles_langues_known') THEN
    ALTER TABLE "professional_profiles" ADD CONSTRAINT "professional_profiles_langues_known" CHECK ("professional_profiles"."langues" <@ ARRAY['Français', 'Néerlandais', 'Anglais', 'Allemand', 'Autre']::text[]);
  END IF;
END $$;
