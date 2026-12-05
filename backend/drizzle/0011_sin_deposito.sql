-- Sin depósito de garantía: se borran los depósitos (solo de pruebas) antes de quitar sus
-- columnas, porque sus estados (autorizado, cobrado, anulado) no caben en el nuevo pagos_estado.
DELETE FROM "pagos" WHERE "concepto" = 'deposito';--> statement-breakpoint
ALTER TABLE "configuracion" DROP CONSTRAINT "configuracion_deposito";--> statement-breakpoint
ALTER TABLE "pagos" DROP CONSTRAINT "pagos_concepto";--> statement-breakpoint
ALTER TABLE "pagos" DROP CONSTRAINT "pagos_deposito_reserva";--> statement-breakpoint
ALTER TABLE "pagos" DROP CONSTRAINT "pagos_estado";--> statement-breakpoint
DROP INDEX "pagos_deposito_vigente";--> statement-breakpoint
ALTER TABLE "configuracion" DROP COLUMN "monto_deposito";--> statement-breakpoint
ALTER TABLE "pagos" DROP COLUMN "concepto";--> statement-breakpoint
ALTER TABLE "pagos" DROP COLUMN "id_autorizacion";--> statement-breakpoint
ALTER TABLE "pagos" DROP COLUMN "autorizacion_vence_en";--> statement-breakpoint
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_estado" CHECK ("pagos"."estado" in ('creado', 'capturado', 'aprobado', 'rechazado', 'reembolsado', 'requiere_reembolso'));