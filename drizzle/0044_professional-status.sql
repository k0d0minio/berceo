ALTER TYPE "public"."declaration" ADD VALUE 'statut_honneur';--> statement-breakpoint
ALTER TYPE "public"."declaration" ADD VALUE 'mise_en_relation';--> statement-breakpoint
CREATE TYPE "public"."professional_status" AS ENUM('independante', 'independante_complementaire', 'etudiante', 'autre');--> statement-breakpoint
ALTER TABLE "professional_profiles" ADD COLUMN "status_professionnel" "professional_status";
