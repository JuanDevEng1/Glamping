"use client";

import Link from "next/link";
import Image from "next/image";
import { claseBoton } from "./ui";
import { Container } from "./Container";
import { SelectorMoneda } from "./Moneda";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { IconoTDesign } from "./IconoTDesign";
import * as motion from "motion/react-client";
import { navegacion, secciones } from "@/lib/sitio";
import { useScroll, useMotionValueEvent } from "motion/react";


const enlaceMenu = "decoration-miel decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline";

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [tieneFoco, setTieneFoco] = useState(false)
  const [abierto, setAbierto] = useState(false);
  const [conScroll, setConScroll] = useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0
    if (current > previous && current > 420) {
      setHidden(true)
    } else {
      setHidden(false)
    }
  })

  useEffect(() => {
    const alHacerScroll = () => setConScroll(window.scrollY > 0);
    alHacerScroll();
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    return () => window.removeEventListener("scroll", alHacerScroll);
  }, []);

  // Cierra el menú móvil al navegar y con Esc.
  useEffect(() => setAbierto(false), [pathname]);
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", alPresionar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
    };
  }, [abierto]);

  const esActivo = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Las anclas (/#seccion) no cambian el pathname: el menú se cierra al hacer clic.
  const cerrar = () => setAbierto(false);
  const oculto = hidden && !tieneFoco;

  return (
    <motion.header
      animate={{
        y: oculto ? -140 : 0,
        opacity: oculto ? 0 : 1,
      }}
      transition={{ duration: 1, ease: "easeInOut" }}
      onFocusCapture={() => setTieneFoco(true)}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setTieneFoco(false);
        }
      }}
      className={`on-dark sticky top-0 z-50 bg-verde sm:border-b-2 sm:border-b-terracota text-crema transition-shadow duration-200 ease-out ${conScroll ? "shadow-soft" : ""}`}
    >
      <Container className="flex h-16 items-center justify-between gap-4 md:h-18">
        {/* El isotipo positivo se pierde sobre el verde: va sobre un círculo crema hasta tener la variante negativa. */}
        <Link
          href="/"
          className="flex cursor-pointer items-center gap-2 font-serif text-h3 tracking-wide transition-colors duration-200 hover:text-miel"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-crema">
            <Image src="/brand/07_isotipo_positivo.png" alt="" width={28} height={28} priority />
          </span>
          LAUBURU
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
          {navegacion.map(({ href, texto }) => (
            <Link
              key={href}
              href={href}
              aria-current={esActivo(href) ? "page" : undefined}
              className={`text-small transition-colors duration-200 hover:text-miel ${enlaceMenu}`}
            >
              {texto}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 lg:gap-4">
          <SelectorMoneda className="hidden lg:inline-flex" />
          <Link href="/reservas" className={claseBoton("primario", "compacto")}>
            Reservar
          </Link>
          <button
            type="button"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-verde-hoja lg:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setAbierto((v) => !v)}
          >
            {abierto ? (
              <IconoTDesign name="close" size={24} strokeWidth={1.5} />
            ) : (
              <IconoTDesign name="menu" size={24} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </Container>

      {abierto && (
        <nav
          id="menu-movil"
          aria-label="Principal"
          className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-verde lg:hidden"
        >
          <Container className="py-6">
            <ul>
              {navegacion.map(({ href, texto }) => (
                <li key={href} className="border-b border-verde-hoja">
                  <Link
                    href={href}
                    onClick={cerrar}
                    aria-current={esActivo(href) ? "page" : undefined}
                    className={`block cursor-pointer py-4 text-body transition-colors duration-200 hover:text-miel ${enlaceMenu}`}
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-8 text-overline font-medium text-miel">EN NOSOTROS</p>
            <ul className="mt-2">
              {secciones.map(({ href, texto }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={cerrar}
                    className={`block cursor-pointer py-3 transition-colors duration-200 hover:text-miel ${enlaceMenu}`}
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-8 text-overline font-medium text-miel">VER PRECIOS EN</p>
            <SelectorMoneda className="mt-3" />
          </Container>
        </nav>
      )}
    </motion.header>
  );
}
