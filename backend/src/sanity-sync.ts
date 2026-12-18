import { sql } from "drizzle-orm";
import { getDb, configuracion, temporadas, festivos, ajustesFecha } from "./db";

export type ConfiguracionSanity = {
  precioBase: number;
  precioAlto: number;
  precioTemporada: number;
  precioFechaEspecial: number;
  precioPersonaExtra: number;
  maxAdicionales: number;
  precioAdicionalAdulto: number;
  precioAdicionalNino: number;
  precioMascota: number;
  maxHuespedes: number;
  huespedesIncluidos: number;
  horaCheckin: string;
  horaCheckout: string;
  minimoNochesPuente: number;
  minutosHold: number;
  nocheFestivoAlta: boolean;
};

export type TemporadaSanity = {
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  precioNoche?: number | null;
  precioPersonaExtra?: number | null;
  minimoNoches: number;
};

export type FestivoSanity = {
  fecha: string;
  nombre: string;
};

export type AjusteFechaSanity = {
  fecha: string;
  precio?: number | null;
  especial: boolean;
  bloqueada: boolean;
  motivo?: string | null;
};

export type DatosSincronizacionSanity = {
  configuracion: ConfiguracionSanity | null;
  temporadas: TemporadaSanity[];
  festivos: FestivoSanity[];
  ajustesFecha: AjusteFechaSanity[];
};

export async function sincronizarDatosSanity(
  cargarDatos: () => Promise<DatosSincronizacionSanity>,
) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL no está configurada");

  const db = getDb();
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('lauburu:sanity-sync'))`);
    const datos = await cargarDatos();

    if (datos.configuracion) {
      await tx
        .insert(configuracion)
        .values({ id: 1, ...datos.configuracion })
        .onConflictDoUpdate({
          target: configuracion.id,
          set: datos.configuracion,
        });
    }

    await tx.delete(temporadas);
    if (datos.temporadas.length) {
      await tx.insert(temporadas).values(
        datos.temporadas.map((fila) => ({
          nombre: fila.nombre,
          fechaInicio: fila.fechaInicio,
          fechaFin: fila.fechaFin,
          precioNoche: fila.precioNoche ?? null,
          precioPersonaExtra: fila.precioPersonaExtra ?? null,
          minimoNoches: fila.minimoNoches,
        })),
      );
    }

    await tx.delete(festivos);
    if (datos.festivos.length) {
      await tx.insert(festivos).values(datos.festivos);
    }

    await tx.delete(ajustesFecha);
    if (datos.ajustesFecha.length) {
      await tx.insert(ajustesFecha).values(
        datos.ajustesFecha.map((fila) => ({
          fecha: fila.fecha,
          precio: fila.precio ?? null,
          especial: fila.especial,
          bloqueada: fila.bloqueada,
          motivo: fila.motivo ?? null,
        })),
      );
    }
  });
}
