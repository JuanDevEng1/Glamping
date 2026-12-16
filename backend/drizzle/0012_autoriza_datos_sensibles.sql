ALTER TABLE "reservas" ADD COLUMN "autoriza_datos_sensibles" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
UPDATE "reservas" SET "alergias" = NULL WHERE "autoriza_datos_sensibles" = false;