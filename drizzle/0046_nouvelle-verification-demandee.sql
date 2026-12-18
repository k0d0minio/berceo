-- JAM-943: the journal's action for a new verification asked of a validated professional.
-- One additive enum value: the code before this migration reads and writes as before.
ALTER TYPE "public"."admin_action" ADD VALUE 'nouvelle_verification_demandee';
