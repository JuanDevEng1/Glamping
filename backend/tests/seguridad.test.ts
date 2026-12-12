import { afterEach, describe, expect, it } from "vitest";
import { leerCuerpoWebhook, type SolicitudWebhook } from "../../frontend/lib/cuerpoWebhook";
import { permitirPeticion } from "../src/db";

type SolicitudWebhookDePrueba = SolicitudWebhook & { cancelada: () => boolean };

function solicitudWebhook(
  fragmentos: Uint8Array[],
  contentLength?: string,
): SolicitudWebhookDePrueba {
  let indice = 0;
  let cancelada = false;
  const solicitud: SolicitudWebhookDePrueba = {
    headers: {
      get: (nombre) => (nombre === "content-length" ? (contentLength ?? null) : null),
    },
    body: {
      getReader: () => ({
        read: async () => {
          const value = fragmentos[indice++];
          return value ? { done: false, value } : { done: true };
        },
        cancel: async () => {
          cancelada = true;
        },
        releaseLock: () => {},
      }),
    },
    cancelada: () => cancelada,
  };
  return solicitud;
}

const entornoOriginal = {
  databaseUrl: process.env.DATABASE_URL,
  nodeEnv: process.env.NODE_ENV,
};

afterEach(() => {
  if (entornoOriginal.databaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = entornoOriginal.databaseUrl;
  if (entornoOriginal.nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = entornoOriginal.nodeEnv;
});

describe("lectura acotada de webhooks", () => {
  it("reconstruye el cuerpo desde fragmentos sin alterar UTF-8", async () => {
    const bytes = new TextEncoder().encode('{"mensaje":"reserva 🌿"}');
    const resultado = await leerCuerpoWebhook(
      solicitudWebhook([bytes.slice(0, 12), bytes.slice(12)]),
    );

    expect(resultado).toEqual({ ok: true, cuerpo: '{"mensaje":"reserva 🌿"}' });
  });

  it("rechaza por content-length antes de leer el cuerpo", async () => {
    const solicitud = solicitudWebhook([], String(256 * 1024 + 1));

    await expect(leerCuerpoWebhook(solicitud)).resolves.toMatchObject({
      ok: false,
      estado: 413,
    });
  });

  it("cancela el stream cuando el tamaño real excede el límite", async () => {
    const solicitud = solicitudWebhook([new Uint8Array(256 * 1024), new Uint8Array([1])]);

    await expect(leerCuerpoWebhook(solicitud)).resolves.toMatchObject({
      ok: false,
      estado: 413,
    });
    expect(solicitud.cancelada()).toBe(true);
  });

  it("rechaza cuerpos que no sean UTF-8 válido", async () => {
    await expect(
      leerCuerpoWebhook(solicitudWebhook([new Uint8Array([0xff])])),
    ).resolves.toMatchObject({
      ok: false,
      estado: 400,
    });
  });
});

describe("rate limiter sin base de datos", () => {
  it("falla cerrado en producción", async () => {
    delete process.env.DATABASE_URL;
    process.env.NODE_ENV = "production";

    await expect(permitirPeticion("seguridad:test", 1, 60)).rejects.toThrow(
      "El rate limiter requiere DATABASE_URL en producción",
    );
  });

  it("mantiene el modo sin base de datos en desarrollo", async () => {
    delete process.env.DATABASE_URL;
    process.env.NODE_ENV = "test";

    await expect(permitirPeticion("seguridad:test", 1, 60)).resolves.toBe(true);
  });
});
