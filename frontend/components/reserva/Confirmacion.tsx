"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IdCard } from "lucide-react";
import type { DocumentoPersonaPublico, ResultadoDocumento } from "@lauburu/backend/reservas";
import { subirDocumento } from "@/app/reservas/acciones";
import { CapaCarga } from "@/components/Cargador";
import { IconoTDesign } from "@/components/IconoTDesign";
import { Tarjeta, claseBoton } from "@/components/ui";
import { Campo } from "./FlujoReserva";

export function CopiarCodigo({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permiso de portapapeles: el código sigue visible para copiarlo a mano.
    }
  }

  return (
    <button type="button" onClick={copiar} className={claseBoton("secundario", "compacto")}>
      <IconoTDesign name="copy" size={20} strokeWidth={1.5} />
      <span aria-live="polite">{copiado ? "Copiado" : "Copiar código"}</span>
    </button>
  );
}

/** Vuelve a pedir la página cada 5 s mientras el pago está pendiente (el webhook confirma). */
export function RefrescoAutomatico({ hasta }: { hasta: string }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() > new Date(hasta).getTime() + 10_000) clearInterval(id);
      router.refresh();
    }, 5000);
    return () => clearInterval(id);
  }, [hasta, router]);
  return null;
}

// Mismo límite que MAX_BYTES_DOCUMENTO en el backend, que es quien valida de verdad.
const MAX_BYTES_DOCUMENTO = 4 * 1024 * 1024;

const ERRORES_DOCUMENTO: Record<Exclude<ResultadoDocumento, { ok: true }>["error"], string> = {
  datos_invalidos: "Elige el archivo de tu documento.",
  archivo_invalido: "Solo podemos recibir una foto (JPG o PNG) o un PDF.",
  archivo_grande:
    "El archivo pesa más de 4 MB. Prueba con una foto más liviana o un PDF más pequeño.",
  no_disponible:
    "No pudimos asociar el documento a esta reserva. Escríbenos por WhatsApp y te ayudamos.",
  ya_recibido: "",
  error_correo: "No pudimos enviar tu documento. Intenta de nuevo en unos minutos.",
  sin_configuracion: "No pudimos enviar tu documento. Intenta de nuevo en unos minutos.",
  demasiadas_peticiones: "Hiciste varios intentos seguidos. Espera un rato y vuelve a intentarlo.",
};

/** Paso posterior al pago: se sube el documento de cada persona y se envía al admin por correo. */
export function SubirDocumento({
  codigo,
  documentos,
}: {
  codigo: string;
  documentos: DocumentoPersonaPublico[];
}) {
  const router = useRouter();
  const [archivos, setArchivos] = useState<Record<number, File | undefined>>({});
  const [enviadosLocal, setEnviadosLocal] = useState<Record<number, boolean>>({});
  const [errores, setErrores] = useState<Record<number, string | undefined>>({});
  const [progreso, setProgreso] = useState<string>();
  const [enviando, iniciar] = useTransition();

  const lista = documentos.map((d) => ({
    ...d,
    recibido: d.recibido || !!enviadosLocal[d.indice],
  }));
  const pendientes = lista.filter((d) => !d.recibido);
  const recibidosCount = lista.length - pendientes.length;
  const total = lista.length;

  if (pendientes.length === 0) {
    return (
      <Tarjeta borde="miel">
        <h2 className="flex items-center gap-2 font-serif text-h3 text-verde">
          <IconoTDesign name="check-circle" size={24} strokeWidth={1.5} />{" "}
          {total === 1 ? "Recibimos tu documento" : `Recibimos los ${total} documentos`}
        </h2>
        <p className="mt-2 max-w-[65ch]">
          ¡Gracias! Ya recibimos los documentos de todas las personas. Cuando llegues, lleva los
          originales para confirmar que coinciden con quienes están registrados. ¡Te esperamos!
        </p>
      </Tarjeta>
    );
  }

  function elegirArchivo(indice: number, archivo?: File) {
    setArchivos((prev) => ({ ...prev, [indice]: archivo && archivo.size > 0 ? archivo : undefined }));
    setErrores((prev) => ({ ...prev, [indice]: undefined }));
  }

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevosErrores: Record<number, string> = {};
    for (const d of pendientes) {
      const archivo = archivos[d.indice];
      if (!archivo || archivo.size === 0) {
        nuevosErrores[d.indice] = ERRORES_DOCUMENTO.datos_invalidos;
      } else if (archivo.size > MAX_BYTES_DOCUMENTO) {
        nuevosErrores[d.indice] = ERRORES_DOCUMENTO.archivo_grande;
      }
    }
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      const primero = pendientes.find((d) => nuevosErrores[d.indice]);
      if (primero) document.getElementById(`campo-documento-archivo-${primero.indice}`)?.focus();
      return;
    }

    setErrores({});
    iniciar(async () => {
      for (const [pos, d] of pendientes.entries()) {
        const archivo = archivos[d.indice];
        if (!archivo) continue;
        setProgreso(
          pendientes.length === 1
            ? "Enviando tu documento…"
            : `Enviando documento ${pos + 1} de ${pendientes.length}…`,
        );
        const datos = new FormData();
        datos.set("documento", archivo);
        datos.set("indice", String(d.indice));
        try {
          const resultado = await subirDocumento(codigo, datos);
          if (resultado.ok || resultado.error === "ya_recibido") {
            setEnviadosLocal((prev) => ({ ...prev, [d.indice]: true }));
          } else {
            setErrores({ [d.indice]: ERRORES_DOCUMENTO[resultado.error] });
            setProgreso(undefined);
            router.refresh();
            return;
          }
        } catch {
          setErrores({ [d.indice]: ERRORES_DOCUMENTO.error_correo });
          setProgreso(undefined);
          router.refresh();
          return;
        }
      }
      setProgreso(undefined);
      router.refresh();
    });
  }

  return (
    <Tarjeta>
      <CapaCarga visible={enviando} mensaje={progreso ?? "Enviando documentos…"} />
      <h2 className="flex items-center gap-2 font-serif text-h3 text-verde">
        <IdCard size={24} strokeWidth={1.5} aria-hidden />{" "}
        {total === 1 ? "Tu documento de identidad" : "Documentos de identidad de todos los huéspedes"}
      </h2>
      <p className="mt-2 max-w-[65ch]">
        {total === 1
          ? "Es obligatorio subir una foto o un PDF del documento que registraste al reservar antes de tu llegada."
          : `Es obligatorio subir una foto o un PDF del documento de cada una de las ${total} personas registradas antes de tu llegada (${recibidosCount} de ${total} recibidos).`}
      </p>

      <form onSubmit={enviar} noValidate className="mt-4 flex flex-col gap-4">
        {lista.map((d) => {
          if (d.recibido) {
            return (
              <div
                key={d.indice}
                className="flex items-center justify-between gap-3 rounded-card border border-miel bg-verde-tinte/60 px-4 py-3 text-small"
              >
                <span className="font-medium text-verde">
                  {d.etiqueta} · {d.tipoDocumento}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-verde">
                  <IconoTDesign name="check-circle" size={18} strokeWidth={1.5} /> Recibido
                </span>
              </div>
            );
          }
          const idCampo = `campo-documento-archivo-${d.indice}`;
          const errorCampo = errores[d.indice];
          return (
            <div key={d.indice} className="rounded-card border border-niebla p-4">
              <Campo
                id={idCampo}
                etiqueta={`${d.etiqueta} · ${d.tipoDocumento}`}
                ayuda="JPG, PNG o PDF de hasta 4 MB. Asegúrate de que se lean bien el nombre y el número."
                error={errorCampo}
              >
                <input
                  id={idCampo}
                  name={`documento-${d.indice}`}
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => elegirArchivo(d.indice, e.target.files?.[0])}
                  aria-invalid={!!errorCampo}
                  aria-describedby={errorCampo ? `${idCampo}-error` : `${idCampo}-ayuda`}
                  className="w-full rounded-card border border-niebla bg-blanco p-2 text-base text-cafe file:mr-4 file:rounded-full file:border-0 file:bg-verde-tinte file:px-4 file:py-2 file:font-medium file:text-verde focus:border-verde focus:ring-2 focus:ring-verde/20 focus:outline-none"
                />
              </Campo>
            </div>
          );
        })}

        <button
          type="submit"
          disabled={enviando}
          className={`${claseBoton("primario")} w-full sm:w-auto sm:self-start`}
        >
          <IconoTDesign name="upload" size={20} strokeWidth={1.5} />
          <span aria-live="polite">
            {enviando
              ? (progreso ?? "Enviando…")
              : pendientes.length === 1
                ? "Enviar documento"
                : `Enviar ${pendientes.length} documentos`}
          </span>
        </button>
      </form>
      <p className="mt-4 flex items-start gap-3 rounded-card bg-verde-tinte p-4 text-small">
        <IconoTDesign
          name="info-circle"
          size={20}
          strokeWidth={1.5}
          className="shrink-0 text-verde"
        />
        <span>
          Presenta los documentos originales de todas las personas al llegar para confirmar que
          coinciden con el registro. Los archivos que envías se remiten al equipo de Lauburu y no se
          guardan en el servidor.
        </span>
      </p>
    </Tarjeta>
  );
}
