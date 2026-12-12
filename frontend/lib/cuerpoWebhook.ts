const MAX_BYTES_WEBHOOK = 256 * 1024;

type LectorCuerpo = {
  read(): Promise<{ done: boolean; value?: Uint8Array }>;
  cancel(reason?: string): Promise<void>;
  releaseLock(): void;
};

export type SolicitudWebhook = {
  headers: { get(nombre: string): string | null };
  body: { getReader(): LectorCuerpo } | null;
};

export type ResultadoCuerpoWebhook =
  | { ok: true; cuerpo: string }
  | { ok: false; estado: 400 | 413; error: "cuerpo_invalido" | "cuerpo_demasiado_grande" };

/** Lee el cuerpo crudo de forma acotada para evitar aceptar webhooks de tamaño ilimitado. */
export async function leerCuerpoWebhook(
  solicitud: SolicitudWebhook,
): Promise<ResultadoCuerpoWebhook> {
  const longitud = solicitud.headers.get("content-length");
  if (longitud !== null) {
    if (!/^\d+$/.test(longitud)) {
      return { ok: false, estado: 400, error: "cuerpo_invalido" };
    }
    if (Number(longitud) > MAX_BYTES_WEBHOOK) {
      return { ok: false, estado: 413, error: "cuerpo_demasiado_grande" };
    }
  }

  if (!solicitud.body) return { ok: true, cuerpo: "" };

  const lector = solicitud.body.getReader();
  const fragmentos: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await lector.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > MAX_BYTES_WEBHOOK) {
        await lector.cancel("Webhook body exceeds size limit");
        return { ok: false, estado: 413, error: "cuerpo_demasiado_grande" };
      }
      fragmentos.push(value);
    }
  } finally {
    lector.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let desplazamiento = 0;
  for (const fragmento of fragmentos) {
    bytes.set(fragmento, desplazamiento);
    desplazamiento += fragmento.byteLength;
  }

  try {
    return { ok: true, cuerpo: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, estado: 400, error: "cuerpo_invalido" };
  }
}
