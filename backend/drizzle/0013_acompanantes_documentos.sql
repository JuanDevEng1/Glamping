ALTER TABLE "reservas" ADD COLUMN "acompanantes" jsonb DEFAULT '[]'::jsonb NOT NULL;
