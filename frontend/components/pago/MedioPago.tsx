"use client";

// Elección de pasarela: Bold u Openpay (pesos colombianos; la página ofrece solo una de las dos)
// o PayPal (dólares). Si solo una está configurada, se muestra directamente sin selector.
import { useId, useState } from "react";

type Opcion = "bold" | "openpay" | "paypal";

const TEXTOS: Record<Opcion, { titulo: string; detalle: string }> = {
  bold: {
    titulo: "Pesos colombianos",
    detalle: "Tarjeta de crédito o débito, PSE, Nequi o Botón Bancolombia (Bold)",
  },
  openpay: {
    titulo: "Pesos colombianos",
    detalle: "Tarjeta de crédito o débito, o PSE (Openpay)",
  },
  paypal: { titulo: "Dólares", detalle: "Cuenta PayPal o tarjeta internacional" },
};

export function MedioPago({
  bold = null,
  openpay,
  paypal,
}: {
  /** Contenido de cada medio, o null si no está disponible. */
  bold?: React.ReactNode | null;
  openpay: React.ReactNode | null;
  paypal: React.ReactNode | null;
}) {
  const nombre = useId();
  const contenido: Record<Opcion, React.ReactNode | null> = { bold, openpay, paypal };
  const disponibles = (["bold", "openpay", "paypal"] as const).filter((o) => contenido[o]);
  const [elegido, setElegido] = useState<Opcion>(disponibles[0] ?? "bold");
  if (disponibles.length === 0) return null;
  if (disponibles.length === 1) return <div className="mt-6">{contenido[disponibles[0]!]}</div>;

  return (
    <div className="mt-6">
      <fieldset>
        <legend className="text-small font-medium text-verde">¿Cómo quieres pagar?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {disponibles.map((opcion) => (
            <label
              key={opcion}
              className={`flex cursor-pointer items-start gap-3 rounded-card border bg-blanco p-4 transition-colors duration-200 ${
                elegido === opcion ? "border-verde" : "border-niebla hover:border-verde"
              }`}
            >
              <input
                type="radio"
                name={nombre}
                value={opcion}
                checked={elegido === opcion}
                onChange={() => setElegido(opcion)}
                className="mt-1 accent-verde"
              />
              <span>
                <span className="block font-medium text-verde">{TEXTOS[opcion].titulo}</span>
                <span className="block text-small">{TEXTOS[opcion].detalle}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4">{contenido[elegido]}</div>
    </div>
  );
}
