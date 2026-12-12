"use client";

import { useCallback, useContext, useEffect, useRef, useState, createContext } from "react";
import { IconoTDesign, type NombreIconoTDesign } from "./IconoTDesign";

type TipoNotificacion = "error" | "info" | "warning" | "success";

type DatosNotificacion = {
  tipo: TipoNotificacion;
  descripcion: string;
  titulo?: string;
  duracion?: number;
};

type Notificacion = {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  descripcion: string;
  duracion: number;
};

type ContextoNotificaciones = {
  mostrarNotificacion: (notificacion: DatosNotificacion) => void;
};

const TIPO_TITULO: Record<TipoNotificacion, string> = {
  error: "Error",
  info: "Información",
  warning: "Aviso",
  success: "Éxito",
};

const TIPO_ESTILO: Record<TipoNotificacion, { icono: NombreIconoTDesign; clases: string }> = {
  error: { icono: "error-circle", clases: "border-terracota-oscuro text-terracota-oscuro" },
  info: { icono: "info-circle", clases: "border-verde text-verde" },
  warning: { icono: "error-triangle", clases: "border-miel text-verde" },
  success: { icono: "check-circle", clases: "border-verde text-verde" },
};

const ContextoNotificaciones = createContext<ContextoNotificaciones | null>(null);

export function useNotificaciones() {
  const contexto = useContext(ContextoNotificaciones);
  if (!contexto) {
    throw new Error("useNotificaciones debe usarse dentro de NotificacionesProvider.");
  }
  return contexto;
}

export function NotificacionesProvider({ children }: { children: React.ReactNode }) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const siguienteId = useRef(0);

  const mostrarNotificacion = useCallback((datos: DatosNotificacion) => {
    const id = ++siguienteId.current;
    const duracion = Math.max(0, datos.duracion ?? 5000);
    setNotificaciones((actuales) =>
      [
        ...actuales,
        {
          ...datos,
          id,
          titulo: datos.titulo ?? TIPO_TITULO[datos.tipo],
          duracion,
        },
      ].slice(-4),
    );
  }, []);

  const quitarNotificacion = useCallback((id: number) => {
    setNotificaciones((actuales) => actuales.filter((notificacion) => notificacion.id !== id));
  }, []);

  return (
    <ContextoNotificaciones.Provider value={{ mostrarNotificacion }}>
      {children}
      <div
        role="region"
        aria-label="Notificaciones"
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-none fixed top-20 right-4 z-[55] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3"
      >
        {notificaciones.map((notificacion) => (
          <ElementoNotificacion
            key={notificacion.id}
            notificacion={notificacion}
            alQuitar={quitarNotificacion}
          />
        ))}
      </div>
    </ContextoNotificaciones.Provider>
  );
}

function ElementoNotificacion({
  notificacion,
  alQuitar,
}: {
  notificacion: Notificacion;
  alQuitar: (id: number) => void;
}) {
  const [saliente, setSaliente] = useState(false);
  const cerrando = useRef(false);
  const temporizadorSalida = useRef<number | null>(null);
  const cerrar = useCallback(() => {
    if (cerrando.current) return;
    cerrando.current = true;
    setSaliente(true);
    temporizadorSalida.current = window.setTimeout(() => alQuitar(notificacion.id), 180);
  }, [alQuitar, notificacion.id]);

  useEffect(() => {
    if (notificacion.duracion === 0) return;
    const temporizador = window.setTimeout(cerrar, notificacion.duracion);
    return () => window.clearTimeout(temporizador);
  }, [cerrar, notificacion.duracion]);

  useEffect(
    () => () => {
      if (temporizadorSalida.current !== null) {
        window.clearTimeout(temporizadorSalida.current);
      }
    },
    [],
  );

  const { icono, clases } = TIPO_ESTILO[notificacion.tipo];

  return (
    <div
      role={notificacion.tipo === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex items-start gap-3 rounded-card border bg-blanco p-4 text-small shadow-soft ${clases} ${saliente ? "notificacion-saliente" : "notificacion-entrante"}`}
    >
      <IconoTDesign name={icono} size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{notificacion.titulo}</p>
        <p className="mt-1 text-cafe">{notificacion.descripcion}</p>
      </div>
      <button
        type="button"
        aria-label="Cerrar notificación"
        onClick={cerrar}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-verde transition-colors hover:bg-verde-tinte focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <IconoTDesign name="close" size={18} strokeWidth={1.75} />
      </button>
    </div>
  );
}
