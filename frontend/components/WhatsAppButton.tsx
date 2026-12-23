import { IconoTDesign } from "@/components/IconoTDesign";
import { enlaceWhatsApp } from "@/lib/sitio";

// Usamos un globo de conversación; no es el logotipo oficial de WhatsApp.
export function WhatsAppButton({ whatsapp }: { whatsapp?: string | null }) {
  return (
    <a
      href={enlaceWhatsApp(undefined, whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="on-dark fixed right-4 bottom-4 z-40 inline-flex size-14 cursor-pointer items-center justify-center rounded-full bg-verde text-crema shadow-soft transition-[color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-verde-hoja"
    >
      <IconoTDesign name="chat" size={24} strokeWidth={1.5} />
    </a>
  );
}
