import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { Tarjeta } from "@/components/ui";
import { sitio } from "@/lib/sitio";

export const metadata: Metadata = { title: "Términos y condiciones" };

type BloqueTerminos = {
  titulo?: string;
  parrafos?: string[];
  puntos?: string[];
};

type SeccionTerminos = {
  id: string;
  titulo: string;
  bloques: BloqueTerminos[];
};

const secciones: SeccionTerminos[] = [
  {
    id: "objeto-y-aceptacion",
    titulo: "Objeto y aceptación",
    bloques: [
      {
        parrafos: [
          `Estos términos regulan el hospedaje y el uso de las instalaciones de ${sitio.nombre}, ubicado en ${sitio.direccion}.`,
          "Al completar una reserva en el sitio web, marcar la casilla de aceptación o realizar el check-in, declaras ser mayor de edad y haber leído, entendido y aceptado estas condiciones, las reglas de seguridad y la política de tratamiento de datos.",
        ],
      },
    ],
  },
  {
    id: "uso-del-alojamiento",
    titulo: "Uso del alojamiento",
    bloques: [
      {
        titulo: "Destinación",
        parrafos: [
          "El alojamiento se destina exclusivamente al descanso y uso recreacional de las personas declaradas en la reserva. No puedes subarrendarlo ni ceder su uso a terceros.",
        ],
      },
      {
        titulo: "Sustancias y elementos peligrosos",
        parrafos: [
          "No está permitido ingresar, almacenar, manipular, fabricar ni vender sustancias psicoactivas, inflamables, explosivas, tóxicas, insalubres o peligrosas que puedan afectar la seguridad, higiene o conservación del alojamiento y de sus ocupantes.",
        ],
      },
      {
        titulo: "Elementos personales",
        parrafos: [
          "Trae los artículos personales y de uso que necesites durante la estadía, como sábanas, cobijas, toallas, bolsas de basura, detergente, jabón lavaplatos e insumos de aseo personal o de cocina. El hospedaje no los suministra.",
        ],
      },
    ],
  },
  {
    id: "registro-huespedes",
    titulo: "Registro de las personas hospedadas",
    bloques: [
      {
        parrafos: [
          "Después de confirmar el pago, es obligatorio que la persona titular suba, antes de la llegada, una foto o un PDF del documento de identidad de cada huésped incluido en la reserva. El documento debe corresponder al tipo registrado para esa persona.",
          "Todas las personas deben presentar sus documentos originales al hacer el check-in. Para las personas menores de edad también aplican las reglas de acompañamiento y los documentos indicados en la sección de protección de niñas, niños y adolescentes.",
        ],
      },
    ],
  },
  {
    id: "seguridad",
    titulo: "Seguridad y reglas de las instalaciones",
    bloques: [
      {
        titulo: "Malla catamarán",
        puntos: [
          "Pueden usarla simultáneamente hasta dos personas, con un peso combinado máximo de 160 kg.",
          "No ingreses con armas, tijeras, llaves, herramientas ni otros objetos punzocortantes que puedan dañar la malla.",
          "No lleves ni consumas alimentos o bebidas en recipientes de vidrio sobre la malla.",
        ],
      },
      {
        titulo: "Vidrio, escaleras y superficies húmedas",
        parrafos: [
          "No subas ni bajes escaleras estando mojado ni transites por el interior de la cabaña con el cuerpo o la ropa húmedos. La propiedad cuenta con estructuras y acabados en vidrio, y las superficies mojadas pueden causar resbalones y accidentes.",
        ],
      },
      {
        titulo: "Piscina y zonas húmedas",
        puntos: [
          "No consumas bebidas alcohólicas dentro del agua ni ingreses vasos o platos de vidrio a la piscina o sus alrededores.",
          "No ingreses en estado de embriaguez o con heridas abiertas.",
          "No hagas clavados ni maniobras riesgosas.",
        ],
      },
      {
        titulo: "Convivencia y cuidado",
        puntos: [
          "No ingreses ni uses armas de fuego, armas blancas, pólvora, elementos punzocortantes ni sustancias inflamables o tóxicas.",
          "No uses las hamacas de forma peligrosa, no saltes desde el segundo piso, no te apoyes indebidamente en las barandas y no saltes en grupo sobre la plancha de descanso ni en los pisos segundo y tercero.",
          "No realices fiestas masivas, conciertos ni eventos no autorizados. Mantén el volumen de los equipos de sonido moderado y, después de las 10:00 p. m., bajo para respetar el descanso de la comunidad.",
          "No consumas, cortes ni manipules los frutos de los árboles de la propiedad.",
          "Si se autoriza el ingreso de una mascota, no permitas que suba a las camas o entre al agua, y recoge sus excrementos.",
        ],
      },
    ],
  },
  {
    id: "menores",
    titulo: "Protección de niñas, niños y adolescentes",
    bloques: [
      {
        parrafos: [
          "Lauburu Glamping rechaza la explotación, la pornografía, la violencia y el abuso sexual de niñas, niños y adolescentes, de acuerdo con las normas colombianas aplicables.",
        ],
      },
      {
        titulo: "Acompañamiento y supervisión",
        parrafos: [
          "Toda persona menor de edad debe estar acompañada en todo momento por sus padres o por una persona adulta legalmente autorizada. En el check-in se debe presentar el documento de identidad de la persona adulta y el registro civil de la persona menor. Las personas menores de edad y las personas con discapacidad deben permanecer bajo supervisión de sus acudientes.",
        ],
      },
      {
        titulo: "Reporte de situaciones",
        parrafos: [
          "Ante comportamientos sospechosos o conductas que puedan constituir delitos contra una persona menor de edad, el establecimiento podrá solicitar que se desocupe el inmueble y dará aviso a la Policía Nacional, al ICBF y a las autoridades competentes.",
        ],
      },
    ],
  },
  {
    id: "datos-personales",
    titulo: "Datos personales y sensibles",
    bloques: [
      {
        titulo: "Tratamiento de datos personales",
        parrafos: [
          "De acuerdo con la Ley 1581 de 2012 y el Decreto 1377 de 2013, al reservar autorizas a Lauburu Glamping a recolectar, almacenar, usar y tratar tus datos personales para gestionar la reserva, la facturación, la seguridad durante la estadía y la atención al usuario. Esta aceptación general no autoriza el tratamiento de datos sensibles; para estos se solicita una autorización independiente y opcional.",
        ],
      },
      {
        titulo: "Información de salud y alergias",
        parrafos: [
          "Compartir información sobre alergias, restricciones médicas o condiciones de salud es opcional. Antes de mostrar el campo para ingresarla, te pediremos una autorización expresa y separada para tratarla únicamente con el fin de prevenir riesgos y atender necesidades logísticas. Puedes rechazarla y continuar con la reserva; si no autorizas, no solicitaremos ni guardaremos esta información.",
          "Entregar esta información no implica que el establecimiento asuma responsabilidad médica, diagnóstica o de custodia. Te corresponde llevar tus medicamentos y tomar las precauciones necesarias.",
        ],
      },
      {
        titulo: "Contacto de emergencia y derechos",
        parrafos: [
          "Si ocurre una emergencia o eventualidad de salud, autorizas al establecimiento a comunicarse con el contacto de emergencia que registraste.",
          "Como titular, puedes conocer, actualizar o rectificar tus datos, y solicitar su supresión. El canal oficial para presentar estas solicitudes está pendiente de confirmación.",
        ],
      },
    ],
  },
  {
    id: "responsabilidad-y-servicios",
    titulo: "Responsabilidad, servicios y videovigilancia",
    bloques: [
      {
        titulo: "Uso de instalaciones y objetos personales",
        parrafos: [
          "Las instalaciones recreativas implican riesgos si no se siguen sus reglas. El establecimiento no asume responsabilidad por accidentes, cortes, caídas o lesiones derivados del exceso de peso o cupo en la malla, el uso de vidrio u objetos punzocortantes en zonas no aptas, el tránsito por escaleras estando mojado, la falta de supervisión de menores o el incumplimiento de las señales de seguridad.",
          "El establecimiento no se hace responsable por la pérdida, extravío o hurto de objetos personales, dinero o equipos electrónicos durante la estadía.",
        ],
      },
      {
        titulo: "Servicios públicos en zona rural",
        parrafos: [
          "Por su ubicación rural, pueden presentarse interrupciones temporales de energía, agua o internet debido al clima, mantenimiento o fallas en las redes del sector. El contrato fuente indica que estas interrupciones no generan devoluciones ni indemnizaciones; el establecimiento adelantará gestiones y pondrá a disposición las medidas de contingencia con que cuente.",
        ],
      },
      {
        titulo: "Actividades de terceros",
        parrafos: [
          "Las actividades complementarias opcionales, como cabalgatas, recorridos cafeteros, senderismo o guianza turística, son prestadas por proveedores externos. La relación de servicio, la logística, los protocolos de seguridad y los seguros corresponden al proveedor. Lauburu Glamping facilita información o el contacto; cualquier reclamación sobre esas actividades debe tramitarse directamente con quien las presta.",
        ],
      },
      {
        titulo: "Parqueadero",
        parrafos: [
          "El parqueadero se ofrece como cortesía y su uso es responsabilidad de quien lo utiliza. El establecimiento no se hace responsable por colisiones, rayones, pérdida o robo de objetos dejados dentro de los vehículos, ni por daños causados por terceros, causas naturales o caso fortuito. Evita dejar objetos de valor a la vista.",
        ],
      },
      {
        titulo: "Videovigilancia",
        parrafos: [
          "El establecimiento cuenta con cámaras de videovigilancia en zonas comunes y perimetrales para contribuir a la seguridad de las personas y del inmueble, conforme a las normas de protección de datos.",
        ],
      },
    ],
  },
  {
    id: "deposito-garantia",
    titulo: "Depósito de garantía",
    bloques: [
      {
        parrafos: [
          "Además del pago de la reserva, al llegar debes entregar $100.000 COP en efectivo a Mauricio Ocampo, encargado del glamping (teléfono: 3046768972). Este depósito de garantía no está incluido en el total pagado en línea.",
          "Al finalizar la estadía, se revisarán el alojamiento y el inventario. Si están en buenas condiciones, Mauricio te devolverá el depósito al salir. Si hay daños, faltantes o averías, se descontará el valor correspondiente y se devolverá el saldo restante.",
        ],
      },
    ],
  },
  {
    id: "cancelaciones",
    titulo: "Cancelaciones, retracto y reprogramación",
    bloques: [
      {
        titulo: "Cancelaciones y derecho de retracto",
        parrafos: [
          "El contrato fuente establece que las cancelaciones unilaterales no son reembolsables en dinero. Para las reservas digitales, contempla el derecho de retracto dentro de los cinco días hábiles siguientes a la compra, siempre que el check-in no esté previsto dentro de los cinco días hábiles siguientes al pago.",
        ],
      },
      {
        titulo: "Reprogramación por fuerza mayor",
        parrafos: [
          "El contrato contempla la reprogramación, sujeta a disponibilidad y sin devolución de dinero, ante incapacidad médica grave u hospitalización, calamidad doméstica o fallecimiento de un familiar en primer o segundo grado de consanguinidad, o cierre total de vías decretado por una autoridad competente.",
          "Debes notificarlo con los soportes al establecimiento al menos 24 horas antes del ingreso. Si cambias de temporada baja a alta, debes asumir la diferencia de tarifa.",
        ],
      },
      {
        titulo: "No presentación",
        parrafos: [
          "Si no te presentas en la fecha acordada y no acreditas una justa causa, el contrato establece una penalidad del 100 % del valor de la reserva y la liberación del inmueble.",
        ],
      },
    ],
  },
  {
    id: "incumplimiento",
    titulo: "Incumplimiento",
    bloques: [
      {
        parrafos: [
          "El incumplimiento de las obligaciones legales o de estos términos puede dar lugar a la terminación del contrato y a la solicitud de restitución del inmueble. El contrato fuente también contempla actuaciones ante conductas que alteren la tranquilidad de los vecinos o puedan constituir infracciones o delitos, de acuerdo con la normativa aplicable.",
        ],
      },
    ],
  },
];

export default function Terminos() {
  return (
    <main className="bg-crema">
      <section aria-labelledby="terminos-titulo" className="py-12 md:py-16">
        <Container>
          <header className="mx-auto max-w-3xl">
            <p className="text-overline font-medium text-terracota-oscuro">
              {sitio.nombre} · Manizales, Caldas
            </p>
            <h1 id="terminos-titulo" className="mt-2 font-serif text-h1 text-verde">
              Términos de hospedaje, seguridad y privacidad
            </h1>
            <p className="mt-4 max-w-[65ch] text-body">
              Aquí encontrarás las condiciones de uso del alojamiento, las reglas de seguridad y el
              tratamiento de tus datos personales.
            </p>
          </header>

          <nav
            aria-label="Contenido de los términos"
            className="mx-auto mt-8 max-w-3xl rounded-card border border-niebla bg-blanco p-5"
          >
            <h2 className="font-medium text-verde">En esta página</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-small">
              {secciones.map((seccion) => (
                <li key={seccion.id}>
                  <a
                    className="text-terracota-oscuro underline underline-offset-4 hover:text-terracota"
                    href={`#${seccion.id}`}
                  >
                    {seccion.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mx-auto mt-8 grid max-w-3xl gap-4">
            {secciones.map((seccion) => (
              <section
                key={seccion.id}
                id={seccion.id}
                aria-labelledby={`${seccion.id}-titulo`}
                className="scroll-mt-20"
              >
                <Tarjeta>
                  <h2 id={`${seccion.id}-titulo`} className="font-serif text-h3 text-verde">
                    {seccion.titulo}
                  </h2>
                  <div className="mt-4 space-y-5 text-small">
                    {seccion.bloques.map((bloque, indice) => (
                      <div key={`${seccion.id}-${indice}`} className="space-y-2">
                        {bloque.titulo && (
                          <h3 className="font-medium text-verde">{bloque.titulo}</h3>
                        )}
                        {bloque.parrafos?.map((parrafo) => (
                          <p key={parrafo} className="max-w-[65ch]">
                            {parrafo}
                          </p>
                        ))}
                        {bloque.puntos && (
                          <ul className="list-disc space-y-2 pl-5 marker:text-terracota">
                            {bloque.puntos.map((punto) => (
                              <li key={punto} className="max-w-[65ch]">
                                {punto}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </Tarjeta>
              </section>
            ))}

            <aside
              aria-labelledby="datos-por-confirmar"
              className="rounded-card border border-miel bg-blanco p-5 md:p-6"
            >
              <h2 id="datos-por-confirmar" className="font-serif text-h3 text-verde">
                Datos pendientes de confirmación
              </h2>
              <p className="mt-3 max-w-[65ch] text-small">
                El contrato recibido deja sin definir los cargos por personas adicionales y salida
                tardía, los horarios y el canal para solicitudes sobre datos personales. También
                indica una vigencia de reprogramación de “3 a 6 meses”, sin precisar el plazo.
                Revisa el resumen de tu reserva para conocer los horarios aplicables.
              </p>
              <p className="mt-3 max-w-[65ch] text-small">
                La cláusula de pago del contrato propone un pago inicial del 50 % y un saldo
                posterior, mientras que el proceso actual de reserva cobra el total mostrado. Por
                esa diferencia, esa cláusula no se incluye hasta confirmar la política vigente.
              </p>
            </aside>

            <footer className="rounded-card border border-niebla bg-verde p-5 text-crema md:p-6">
              <h2 className="font-serif text-h3 text-crema">Datos del establecimiento</h2>
              <p className="mt-3 text-small">{sitio.nombre}</p>
              <p className="text-small">{sitio.direccion}</p>
              <p className="text-small">Registro Nacional de Turismo (RNT): {sitio.rnt}</p>
            </footer>
          </div>
        </Container>
      </section>
    </main>
  );
}
