import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { formatoHora } from "@/lib/formato";
import * as motion from "motion/react-client";
import { Container } from "@/components/Container";
import { AlojamientoCarrusel } from "@/components/AlojamientoCarrusel";
import { ImagenAmpliable } from "@/components/ImagenAmpliable";
import { IndicadorScroll } from "@/components/IndicadorScroll";
import { trmParaCobro } from "@lauburu/backend/moneda";
import { IconoTDesign } from "@/components/IconoTDesign";
import { NotaMoneda, Precio } from "@/components/Moneda";
import { obtenerConfiguracion } from "@lauburu/backend/db";
import {
  Chip,
  EncabezadoSeccion,
  Faq,
  FotoPendiente,
  Seccion,
  Tarjeta,
  claseBoton,
} from "@/components/ui";
import { enlaceMapa, enlaceMapaEmbebido, enlaceWaze, enlaceWhatsApp, sitio } from "@/lib/sitio";
import { queries, sanityClient, tieneAssetImagen, urlFor } from "@/lib/sanity";
import type { SanityImageLike } from "@sanity/image-url";

export const metadata: Metadata = {
  description:
    "Lauburu es un glamping privado en la Vereda Cuchilla del Salado, Manizales. Hasta 6 personas, jacuzzi, malla catamarán y vista a las montañas.",
};

// TODO(cliente): confirmar la lista completa de lo que incluye la estadía.
const incluidos = [
  "Jacuzzi privado",
  "Malla catamarán para descansar al aire libre (hasta 180 kg)",
  "Ventanal con vista a las montañas",
  "Telescopio para ver la luna y las estrellas",
  "Sala de cine en el primer piso, con proyector y pantalla de 100 pulgadas",
];

// TODO(cliente): confirmar experiencias, textos y si cada una es Incluido o Extra.
// Por defecto "extra" para no prometer algo sin costo.
const experiencias = [
  {
    titulo: "Cabalgata",
    texto: "Un paseo a caballo por los caminos de la vereda, a tu ritmo.",
    foto: "Cabalgata por un camino rural entre montañas",
    tipo: "extra",
    enlace: { href: "/reservas", texto: "Agrégala al reservar" },
  },
] as const;

const galeria = [
  { foto: "El glamping al atardecer con las montañas de fondo", ancha: true },
  { foto: "Jacuzzi exterior con vista al valle" },
  { foto: "Malla catamarán sobre el paisaje" },
  { foto: "Interior junto al ventanal" },
  { foto: "Niebla de la mañana en la vereda" },
];

const respuestaPorWhatsApp = (
  <p>
    Escríbenos por{" "}
    <a
      href={enlaceWhatsApp()}
      target="_blank"
      rel="noopener noreferrer"
      className={claseBoton("texto")}
    >
      WhatsApp
    </a>{" "}
    y te contamos los detalles.
  </p>
);

type ContenidoSitioCms = {
  titulo?: string;
  subtitulo?: string;
  imagenPortada?: SanityImageLike;
  historiaTitulo?: string;
  historia?: string;
  historiaImagen?: SanityImageLike;
  fotoPrincipalAlojamiento?: { imagen?: SanityImageLike; descripcion?: string };
  fotosAlojamiento?: Array<{ imagen?: SanityImageLike; descripcion?: string }>;
};

export default async function Nosotros() {
  const leerSanity = async <T,>(query: string, fallback: T): Promise<T> => {
    try {
      return await sanityClient.fetch<T>(query);
    } catch {
      return fallback;
    }
  };

  const [config, trm, contenidoCms, inclusionesCms, experienciasCms, galeriaCms, preguntasCms] =
    await Promise.all([
      obtenerConfiguracion(),
      trmParaCobro(),
      leerSanity<ContenidoSitioCms | null>(queries.contenidoSitio, null),
      leerSanity<Array<{ titulo: string }>>(queries.inclusiones, []),
      leerSanity<Array<{ titulo: string; descripcion: string; tipo: "incluido" | "extra"; imagen?: SanityImageLike }>>(
        queries.experiencias,
        [],
      ),
      leerSanity<Array<{ titulo: string; descripcion: string; ancha?: boolean; imagen?: SanityImageLike }>>(
        queries.galeria,
        [],
      ),
      leerSanity<Array<{ pregunta: string; respuesta: string }>>(queries.preguntas, []),
    ]);
  const trmValor = trm?.valor ?? null;
  const incluidas = config?.huespedesIncluidos ?? 2;
  const maximo = config?.maxHuespedes ?? 6;

  const tituloPortada = contenidoCms?.titulo || "Tu refugio entre las montañas de Manizales";
  const subtituloPortada = contenidoCms?.subtitulo || "Un glamping privado para desconectarte";
  const tituloHistoria = contenidoCms?.historiaTitulo || "Un lugar hecho para descansar";
  const contenidoHistoria = contenidoCms?.historia;
  const imagenPortada = contenidoCms?.imagenPortada;
  const imagenHistoria = contenidoCms?.historiaImagen;
  const fotoPrincipalAlojamiento = contenidoCms?.fotoPrincipalAlojamiento?.imagen;
  const fotosAlojamiento = [
    ...(tieneAssetImagen(fotoPrincipalAlojamiento)
      ? [
          {
            src: urlFor(fotoPrincipalAlojamiento).width(1400).height(933).quality(85).url(),
            alt:
              contenidoCms?.fotoPrincipalAlojamiento?.descripcion ||
              "Vista general del glamping con las montañas al fondo",
          },
        ]
      : []),
    ...(contenidoCms?.fotosAlojamiento ?? []).flatMap((foto) =>
      tieneAssetImagen(foto.imagen)
        ? [
            {
              src: urlFor(foto.imagen).width(1400).height(933).quality(85).url(),
              alt: foto.descripcion || "Detalle del alojamiento",
            },
          ]
        : [],
    ),
  ];
  const inclusionesActivas = inclusionesCms.length
    ? inclusionesCms.map((item) => item.titulo)
    : incluidos;
  const experienciasActivas = experienciasCms.length
    ? experienciasCms.map((item) => ({
        titulo: item.titulo,
        texto: item.descripcion,
        foto: item.titulo,
        tipo: item.tipo,
        enlace: { href: "/reservas", texto: "Agrégala al reservar" },
        imagen: tieneAssetImagen(item.imagen) ? item.imagen : undefined,
      }))
    : experiencias.map((item) => ({ ...item, imagen: undefined }));
  const galeriaActiva = galeriaCms.length
    ? galeriaCms.map((item) => ({
        foto: item.descripcion,
        ancha: item.ancha ?? false,
        imagen: tieneAssetImagen(item.imagen) ? item.imagen : undefined,
      }))
    : galeria.map((item) => ({ ...item, imagen: undefined }));

  const preguntas = [
    {
      pregunta: "¿A qué hora es el check-in y el check-out?",
      respuesta: config ? (
        <p>
          Puedes llegar desde las {formatoHora(config.horaCheckin)} y la salida es hasta las{" "}
          {formatoHora(config.horaCheckout)}.
        </p>
      ) : (
        <p>Te confirmamos los horarios de llegada y salida al hacer tu reserva.</p>
      ),
    },
    {
      pregunta: "¿Hay parqueadero?",
      respuesta: <p>Sí, hay espacio para 3 carros o 6 motos.</p>,
    },
    {
      pregunta: "¿Puedo llevar a mi mascota?",
      respuesta: config ? (
        <p>
          Sí, tu mascota es bienvenida. Tiene un valor adicional de{" "}
          <Precio cop={config.precioMascota} trm={trmValor} /> por noche por cada mascota; lo
          agregas al elegir los huéspedes.
        </p>
      ) : (
        <p>Sí, tu mascota es bienvenida, con un valor adicional por noche.</p>
      ),
    },
    {
      pregunta: "¿Cuánto peso resiste la malla catamarán?",
      respuesta: (
        <p>Hasta 180 kg en total al mismo tiempo. Así la disfrutan todos con seguridad.</p>
      ),
    },
    {
      pregunta: "¿Qué clima hace y qué ropa debo llevar?",
      // TODO(cliente): confirmar.
      respuesta: (
        <p>
          Es clima de montaña: días templados y noches frías. Trae abrigo, ropa cómoda para caminar
          y vestido de baño para el jacuzzi.
        </p>
      ),
    },
    // TODO(cliente): responder alimentos.
    { pregunta: "¿Puedo llevar mi propia comida y bebidas?", respuesta: respuestaPorWhatsApp },
    {
      pregunta: "¿Lauburu está registrado ante el Registro Nacional de Turismo?",
      // Certificado de la Cámara de Comercio de Manizales. TODO(cliente): renovar antes del
      // 31 de marzo de 2027 y actualizar esta respuesta y sitio.rnt.
      respuesta: (
        <p>
          Sí. Lauburu Glamping está inscrito en el Registro Nacional de Turismo (RNT) con el número{" "}
          {sitio.rnt}, como vivienda turística: finca turística (alojamiento rural). El registro lo
          expidió la Cámara de Comercio de Manizales el 21 de noviembre de 2026 y está vigente hasta
          el 31 de marzo de 2027.
        </p>
      ),
    },
  ];
  const preguntasActivas = [
    ...preguntas,
    ...preguntasCms.map((item) => ({
      pregunta: item.pregunta,
      respuesta: <p>{item.respuesta}</p>,
    })),
  ];

  return (
    <>
      {/* 1. Portada */}
      {/* TODO(cliente): foto a sangre con next/image (priority, fill, object-cover) y overlay bg-verde/40. */}
      <section
        aria-labelledby="portada-titulo"
        className="on-dark relative flex min-h-[80svh] items-center bg-verde py-12 text-crema md:min-h-[90vh]"
      >
        {tieneAssetImagen(imagenPortada) ? (
          <Image
            src={urlFor(imagenPortada).width(2400).height(1350).quality(85).url()}
            alt=""
            fill
            priority
            sizes="100vw"
            className="z-0 object-cover opacity-35"
          />
        ) : (
          <FotoPendiente
            descripcion="Imagen de portada del glamping"
            className="absolute inset-0 opacity-35"
          />
        )}
        <Container className="relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <motion.h1
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1 }}
              viewport={{ amount: "some", margin: "-20px" }}
              id="portada-titulo"
              className="mt-4 font-serif text-h1">
              {tituloPortada}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ amount: "some", margin: "-20px" }}
              className="mx-auto mt-6 max-w-[65ch] opacity-85">
              {subtituloPortada}
            </motion.p>
            <motion.div whileHover={{ scale: 1.1 }} transition={{ delay: 0.2 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Link href="/reservas" className={`${claseBoton("primario")} w-full sm:w-auto`}>
                Ver disponibilidad
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.1 }} transition={{ delay: 0.1 }} className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
              <a href="#como-llegar" className={claseBoton("textoSobreVerde")}>
                Cómo llegar
              </a>
            </motion.div>
          </div>
        </Container>
        <IndicadorScroll />
      </section>

      {/* 2. Quiénes somos */}
      {/* TODO(cliente): reemplazar por la historia real del glamping. */}
      <Seccion id="nosotros">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ amount: "some", margin: "-20px" }}
          >
            <p className="text-overline font-medium text-terracota-oscuro">QUIÉNES SOMOS</p>
            <h2 id="nosotros-titulo" className="mt-2 font-serif text-h2 text-verde">
              {tituloHistoria}
            </h2>
            <div className="mt-6 max-w-[65ch] space-y-4">
              {contenidoHistoria ? (
                contenidoHistoria.split(/\n+/).filter(Boolean).map((parrafo: string) => (
                  <p key={parrafo}>{parrafo}</p>
                ))
              ) : (
                <>
                  <p>
                    Lauburu nació del deseo de compartir la calma de la montaña caldense. En la Vereda
                    Cuchilla del Salado, a las afueras de Manizales, creamos un espacio íntimo para que
                    despiertes con la niebla sobre las montañas y termines el día en silencio, rodeado
                    de naturaleza.
                  </p>
                  <p>Aquí no hay prisa: solo tú, tu gente y el paisaje cafetero.</p>
                </>
              )}
            </div>
            <motion.div whileHover={{ background: "bg-niebla" }} className="mt-8">
              <a href="#alojamiento" className={`${claseBoton("texto")} mt-6 inline-block`}>
                Conoce el alojamiento
              </a>
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ amount: "some", margin: "10px" }}
          >
            {tieneAssetImagen(imagenHistoria) ? (
              <div className="relative aspect-4/5 overflow-hidden rounded-card md:order-last md:aspect-3/2">
                <Image
                  src={urlFor(imagenHistoria).width(1200).height(800).quality(85).url()}
                  alt="Los anfitriones frente al glamping"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <FotoPendiente
                descripcion="Los anfitriones frente al glamping"
                className="aspect-4/5 md:order-last md:aspect-3/2"
              />
            )}
          </motion.div>
        </div>
      </Seccion>

      {/* 3. El alojamiento */}
      <Seccion id="alojamiento" fondo="verdeTinte">
        <EncabezadoSeccion
          id="alojamiento"
          overline="El alojamiento"
          titulo="Todo el glamping para ti"
          subtitulo="Es un solo alojamiento privado: no compartes espacios con otros huéspedes."
        />
        <Tarjeta className="grid gap-3 lg:grid-cols-12">
          <div className="space-y-1 lg:col-span-7">
            {fotosAlojamiento.length ? (
              <AlojamientoCarrusel fotos={fotosAlojamiento} />
            ) : (
              <>
                <FotoPendiente
                  descripcion="Vista general del glamping con las montañas al fondo"
                  className="aspect-3/2"
                />
                <div className="grid grid-cols-4 gap-2">
                  {["Jacuzzi", "Malla", "Ventanal", "Interior"].map((foto) => (
                    <FotoPendiente key={foto} descripcion={foto} className="aspect-square" />
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="flex flex-col justify-between gap-6 lg:col-span-5 lg:border-l lg:border-niebla lg:pl-6">
            <div>
              <motion.h3
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ margin: "-90px" }}
                transition={{ duration: 0.4 }}
                className="font-serif text-h3 text-verde">Tu refugio privado</motion.h3>
              <motion.p
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ margin: "-90px" }}
                transition={{ duration: 0.4 }}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-niebla px-3 py-1 text-small text-verde">
                <IconoTDesign name="usergroup" size={16} strokeWidth={1.5} />
                Hasta {maximo} personas
              </motion.p>
              <p className="mt-6 text-overline font-medium text-terracota-oscuro">INCLUIDO</p>
              <ul className="mt-3 space-y-2">
                {inclusionesActivas.map((item) => (
                  <motion.li
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ margin: "-90px" }}
                    transition={{ duration: 0.4 }}
                    key={item} className="flex items-center gap-2">
                    <IconoTDesign
                      name="check"
                      size={20}
                      strokeWidth={1.5}
                      className="shrink-0 text-verde"
                    />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ margin: "-90px" }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-4 border-t border-niebla pt-6 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start">
              {config ? (
                <p>
                  <span className="block text-small">Desde</span>
                  <span className="text-h3 font-bold text-verde">
                    <Precio cop={config.precioBase} trm={trmValor} />
                  </span>
                  <span className="block text-small">por noche para {incluidas} personas</span>
                </p>
              ) : (
                <p className="text-small">Consulta la tarifa de cada noche en el calendario.</p>
              )}
              <Link href="/reservas" className={`${claseBoton("primario")} w-full sm:w-auto`}>
                Reservar
              </Link>
            </motion.div>
          </div>
        </Tarjeta>
      </Seccion>

      {/* 4. Tarifas y temporadas */}
      {/* TODO(fase 2): franja de próximos festivos desde la tabla festivos. */}
      <Seccion id="tarifas">
        <EncabezadoSeccion
          id="tarifas"
          overline="Tarifas"
          titulo="Tarifas y temporadas"
          subtitulo="El precio de cada noche depende del día y la temporada. En el calendario de reservas ves el valor exacto antes de pagar."
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.8, margin: "-50px" }}
          transition={{ duration: 0.4 }}
          className="flex items-start gap-4 rounded-card border border-miel bg-gray-200 p-5 md:p-6">
          <IconoTDesign
            name="usergroup"
            size={24}
            strokeWidth={1.5}
            className="mt-1 shrink-0 text-verde"
          />
          <p className="max-w-[65ch]">
            La tarifa incluye {incluidas} personas. El glamping recibe hasta {maximo}, de cualquier
            edad.
            {config && config.maxAdicionales > 0 && (
              <>
                {" "}
                Puedes sumar hasta {config.maxAdicionales} acompañantes: adultos a{" "}
                <strong className="font-medium text-verde">
                  <Precio cop={config.precioAdicionalAdulto} trm={trmValor} />
                </strong>{" "}
                por noche con desayuno, niños de 4 a 11 años a{" "}
                <strong className="font-medium text-verde">
                  <Precio cop={config.precioAdicionalNino} trm={trmValor} />
                </strong>{" "}
                por noche y menores de 4 años gratis.
              </>
            )}
          </p>
        </motion.div>
        <div className="mt-4 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, x: 10, y: 10 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ amount: 0.8, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            <Tarjeta className="flex flex-col justify-between gap-6">
              <div>
                <p className="text-overline font-medium text-terracota-oscuro">DOMINGO A JUEVES</p>
                <h3 className="mt-2 font-serif text-h3 text-verde">Entre semana</h3>
                <p className="mt-2 text-small">
                  Noches de domingo a jueves, la opción más tranquila.
                </p>
              </div>
              {config && (
                <p className="border-t border-niebla pt-4 font-bold text-verde">
                  <Precio cop={config.precioBase} trm={trmValor} />
                  <span className="font-normal text-cafe"> / noche</span>
                </p>
              )}
            </Tarjeta>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -10, y: 10 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ amount: 0.8, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            <Tarjeta className="flex flex-col justify-between gap-6">
              <div>
                <p className="text-overline font-medium text-terracota-oscuro">
                  VIERNES, SÁBADO Y PUENTES
                </p>
                <h3 className="mt-2 font-serif text-h3 text-verde">Fin de semana</h3>
                <p className="mt-2 text-small">
                  Noches de viernes y sábado, y la noche anterior a un festivo.
                </p>
              </div>
              {config && (
                <p className="border-t border-niebla pt-4 font-bold text-verde">
                  <Precio cop={config.precioAlto} trm={trmValor} />
                  <span className="font-normal text-cafe"> / noche</span>
                </p>
              )}
            </Tarjeta>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 10, y: -10 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ amount: 0.8, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            <Tarjeta className="flex flex-col justify-between gap-6">
              <div>
                <p className="text-overline font-medium text-terracota-oscuro">VACACIONES</p>
                <h3 className="mt-2 font-serif text-h3 text-verde">Temporada alta</h3>
                <p className="mt-2 text-small">
                  Diciembre y enero, Semana Santa y vacaciones de mitad de año.
                </p>
              </div>
              {config && (
                <p className="border-t border-niebla pt-4 font-bold text-verde">
                  <Precio cop={config.precioTemporada} trm={trmValor} />
                  <span className="font-normal text-cafe"> / noche</span>
                </p>
              )}
            </Tarjeta>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -10, y: -10 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ amount: 0.8, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            <Tarjeta className="flex flex-col justify-between gap-6">
              <div>
                <p className="text-overline font-medium text-terracota-oscuro">NOCHES PUNTUALES</p>
                <h3 className="mt-2 font-serif text-h3 text-verde">Fecha especial</h3>
                <p className="mt-2 text-small">
                  Nochebuena, 31 de diciembre, Día de la Madre, Día del Padre, Amor y Amistad y otras
                  noches de celebración. Las verás marcadas en el calendario.
                </p>
              </div>
              {config && (
                <p className="border-t border-niebla pt-4 font-bold text-verde">
                  <Precio cop={config.precioFechaEspecial} trm={trmValor} />
                  <span className="font-normal text-cafe"> / noche</span>
                </p>
              )}
            </Tarjeta>
          </motion.div>
        </div>

        <NotaMoneda trm={trm} className="mt-4 max-w-[65ch]" />

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ amount: 0.8, margin: "-50px" }}
          transition={{ duration: 0.4 }}>
          <Link href="/reservas" className={`${claseBoton("secundario")} mt-8 w-full sm:w-auto hover:scale-110 transition-all duration-100`}>
            Ver calendario
          </Link>
        </motion.div>
      </Seccion>

      {/* 5. Experiencias */}
      <Seccion
        id="experiencias"
        fondo="verdeTinte"
        decoracion={
          <div className="absolute inset-y-0 -right-40 flex items-center md:-right-144">
            <div className="rose-mesh-rotacion w-md max-w-none md:w-352">
              <Image
                src="/brand/rose-mesh-2026-12-11-raw.svg"
                alt=""
                width={508}
                height={502}
                className="h-auto w-full"
              />
            </div>
          </div>
        }
      >
        <EncabezadoSeccion
          id="experiencias"
          overline="Experiencias"
          titulo="Vive el paisaje cafetero"
          subtitulo="Plan para complementar tu estadía, con fincas y guías de la zona."
        />
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <motion.div
            className="grid gap-4 md:gap-6"
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: "some" }}
            transition={{ duration: 0.4 }}
          >
            {experienciasActivas
              .map(({ titulo, texto, foto, tipo, enlace, imagen }) => (
                <Tarjeta key={titulo} borde="miel">
                  {imagen ? (
                    <ImagenAmpliable
                      src={urlFor(imagen).width(1200).quality(85).url()}
                      srcCompleta={urlFor(imagen).width(2400).quality(90).url()}
                      alt={foto}
                      className="aspect-4/3"
                      objectPosition="top"
                    />
                  ) : (
                    <FotoPendiente descripcion={foto} className="aspect-3/2" />
                  )}
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <h3 className="font-serif text-h3 text-verde">{titulo}</h3>
                    <Chip tipo={tipo} />
                  </div>
                  <p className="mt-2 text-small">{texto}</p>
                  {enlace && (
                    <Link href={enlace.href} className={`${claseBoton("texto")} mt-3 inline-block`}>
                      {enlace.texto}
                    </Link>
                  )}
                </Tarjeta>
              ))}
          </motion.div>
        </div>
      </Seccion>

      {/* 6. Galería */}
      {/* TODO(fase 1): lightbox cuando lleguen las fotos reales. */}
      <Seccion id="galeria">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ amount: "some", margin: "-70px" }}
          transition={{ duration: 0.4 }}>
          <EncabezadoSeccion id="galeria" overline="Galería" titulo="Así se ve Lauburu" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          viewport={{ amount: "some", margin: "-70px" }}
        >
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
            {galeriaActiva.map(({ foto, ancha, imagen }) => (
              imagen ? (
                <ImagenAmpliable
                  key={foto}
                  src={urlFor(imagen)
                    .width(ancha ? 1600 : 900)
                    .height(ancha ? 900 : 1100)
                    .quality(85)
                    .url()}
                  srcCompleta={urlFor(imagen).width(2400).quality(90).url()}
                  alt={foto}
                  className={ancha ? "col-span-2 aspect-video" : "aspect-4/5"}
                  sizes={
                    ancha
                      ? "(max-width: 768px) 100vw, 66vw"
                      : "(max-width: 768px) 50vw, 33vw"
                  }
                />
              ) : (
                <FotoPendiente
                  key={foto}
                  descripcion={foto}
                  className={ancha ? "col-span-2 aspect-video" : "aspect-4/5"}
                />
              )
            ))}
          </div>
        </motion.div>
      </Seccion >

      {/* 7. Cómo llegar */}
      <Seccion id="como-llegar" fondo="verdeTinte">
        <EncabezadoSeccion id="como-llegar" overline="Ubicación" titulo="Cómo llegar" />
        <div
          className="grid gap-4 md:gap-2 lg:grid-cols-12"
        >
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ amount: 0.7, margin: "-30px" }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 lg:h-full"
          >
            <iframe
              src={enlaceMapaEmbebido()}
              title="Mapa con la ubicación de Lauburu Glamping"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="aspect-4/3 border-2 border-terracota  rounded-block bg-niebla"
            />
          </motion.div>
          <Tarjeta className="lg:col-span-5">
            <dl className="divide-y divide-niebla">
              <motion.div className="pb-4"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.8, margin: "-60px" }}
                transition={{ duration: 0.4 }}
              >
                <dt className="flex items-center gap-2 font-medium text-verde">
                  <IconoTDesign name="map-location" size={20} strokeWidth={1.5} /> Dirección
                </dt>
                <dd className="mt-1">{sitio.direccion}</dd>
              </motion.div>
              <motion.div className="py-4"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.8, margin: "-60px" }}
                transition={{ duration: 0.4 }}
              >
                <dt className="flex items-center gap-2 font-medium text-verde">
                  <IconoTDesign name="map-route-planning" size={20} strokeWidth={1.5} />{" "}
                  Indicaciones
                </dt>
                <dd className="mt-1">
                  Escríbenos y te compartimos la ruta paso a paso desde Manizales.
                </dd>
              </motion.div>
              <motion.div className="pt-4"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.8, margin: "-60px" }}
                transition={{ duration: 0.4 }}
              >
                <dt className="flex items-center gap-2 font-medium text-verde">
                  <IconoTDesign name="error-triangle" size={20} strokeWidth={1.5} /> Estado de la
                  vía
                </dt>
                <dd className="mt-1">Antes de tu llegada te contamos cómo está la vía.</dd>
              </motion.div>
            </dl>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
              <motion.a
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.8, margin: "-60px" }}
                transition={{ duration: 0.4 }}
                href={enlaceMapa()}
                target="_blank"
                rel="noopener noreferrer"
                className={claseBoton("secundario")}
              >
                Abrir en Google Maps
              </motion.a>
              <motion.a
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.8, margin: "-60px" }}
                transition={{ duration: 0.4 }}
                href={enlaceWaze()}
                target="_blank"
                rel="noopener noreferrer"
                className={claseBoton("secundario")}
              >
                Abrir en Waze
              </motion.a>
            </div>
          </Tarjeta>
        </div>
      </Seccion>

      {/* 8. Preguntas frecuentes */}
      <Seccion id="preguntas-frecuentes">
        <EncabezadoSeccion
          id="preguntas-frecuentes"
          overline="Preguntas frecuentes"
          titulo="Resolvemos tus dudas"
          centrado
        />
        <div className="mx-auto max-w-3xl">
          <Faq preguntas={preguntasActivas} />
        </div>
      </Seccion>

      {/* 9. Cierre */}
      <Seccion id="reserva-final" fondo="verdeTinte">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: -50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ amount: 0.1, margin: "-100px" }}
            id="reserva-final-titulo" className="font-serif text-h2 text-verde">
            ¿Listo para desconectarte?
          </motion.h2>
          <motion.p className="mx-auto mt-4 max-w-[65ch]"
            initial={{ opacity: 0, y: -50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ amount: 0.1, margin: "-100px" }}>
            Elige tus fechas, mira el precio de cada noche y asegura tu refugio.
          </motion.p>
          <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:justify-evenly">
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ amount: 0.1, margin: "-100px" }}
            >
              <Link href="/reservas" className={`${claseBoton("primario")} w-full sm:w-auto m-2 hover:scale-105 duration-300 transition-all`}>
                Reservar ahora
              </Link>
              <a
                href={enlaceWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className={claseBoton("texto")}
              >
                o escríbenos por WhatsApp
              </a>
            </motion.div>
          </div>
        </div>
      </Seccion>
    </>
  );
}
