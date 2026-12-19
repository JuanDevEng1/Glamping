ALTER TABLE "configuracion" ALTER COLUMN "precio_temporada" SET DEFAULT 490000;--> statement-breakpoint
ALTER TABLE "configuracion" ALTER COLUMN "precio_fecha_especial" SET DEFAULT 490000;--> statement-breakpoint
ALTER TABLE "configuracion" ALTER COLUMN "precio_adicional_adulto" SET DEFAULT 70000;--> statement-breakpoint
ALTER TABLE "configuracion" ALTER COLUMN "precio_adicional_nino" SET DEFAULT 50000;--> statement-breakpoint
ALTER TABLE "configuracion" ALTER COLUMN "noche_festivo_alta" SET DEFAULT true;--> statement-breakpoint
UPDATE "configuracion"
SET
  "precio_base" = 420000,
  "precio_alto" = 490000,
  "precio_temporada" = 490000,
  "precio_fecha_especial" = 490000,
  "precio_persona_extra" = 70000,
  "precio_adicional_adulto" = 70000,
  "precio_adicional_nino" = 50000,
  "noche_festivo_alta" = true
WHERE "id" = 1;
--> statement-breakpoint
UPDATE "temporadas"
SET "precio_noche" = 490000, "precio_persona_extra" = 70000;
--> statement-breakpoint
UPDATE "ajustes_fecha"
SET "precio" = 490000
WHERE "precio" IS NOT NULL;