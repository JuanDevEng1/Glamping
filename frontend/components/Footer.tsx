import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { enlaceWhatsApp, navegacion, secciones, sitio } from "@/lib/sitio";

const enlace =
  "cursor-pointer underline-offset-4 transition-colors duration-200 hover:text-miel hover:underline";

export function Footer({ whatsapp }: { whatsapp?: string | null }) {
  return (
    <footer className="on-dark rounded-t-card bg-verde pt-12 text-small text-crema md:pt-16">
      <Container className="grid gap-8 md:grid-cols-3 sm:grid-cols-2">
        <div>
          <Image
            src="/brand/07_isotipo_negativo.png"
            alt={sitio.nombre}
            width={140}
            height={140}
            className="size-35"
          />
          <p className="mt-4 text-overline font-medium text-miel">{sitio.descriptiva}</p>
        </div>

        <div>
          <h2 className="text-overline font-medium text-miel">CONTACTO</h2>
          <ul className="mt-4 space-y-2">
            <li>{sitio.direccion}</li>
            <li>
              <a
                href={enlaceWhatsApp(undefined, whatsapp)}
                className={enlace}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={sitio.instagram}
                className={enlace}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a href={sitio.facebook} className={enlace} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a href={sitio.tiktok} className={enlace} target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
            </li>
            <li>
              <a href={`mailto:${sitio.correo}`} className={enlace}>
                {sitio.correo}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-overline font-medium text-miel">EXPLORA</h2>
          <ul className="mt-4 space-y-2">
            {[...navegacion.slice(1), ...secciones].map(({ href, texto }) => (
              <li key={href}>
                <Link href={href} className={enlace}>
                  {texto}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/terminos" className={enlace}>
                Términos y condiciones
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="mt-8">
        <p className="border-t border-verde-hoja pt-6 opacity-85">
          RNT {sitio.rnt} · © {new Date().getFullYear()} {sitio.nombre}
        </p>
      </Container>

      <div aria-hidden="true" className="footer-ondas mt-14 md:mt-10">
        <div className="footer-ondas-pista">
          <div className="footer-onda footer-onda-terracota" />
          <div className="footer-onda footer-onda-miel" />
        </div>
      </div>
    </footer>
  );
}
