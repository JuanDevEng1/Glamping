import Link from "next/link";
import { Container } from "@/components/Container";
import { claseBoton } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="flex min-h-[65svh] items-center bg-crema py-12 md:py-20">
      <Container>
        <div className="mx-auto max-w-2xl rounded-block border border-niebla bg-blanco px-6 py-10 text-center md:px-12 md:py-14">
          <p className="text-overline font-medium tracking-[0.12em] text-terracota-oscuro">
            Error 404
          </p>
          <h1 className="mt-4 font-serif text-h1 text-verde">No encontramos esta página</h1>
          <p className="mx-auto mt-4 max-w-[50ch]">
            Puede que el enlace esté incompleto o que esta página ya no esté disponible.
          </p>
          <Link href="/" className={`${claseBoton("primario")} mt-6`}>
            Volver al inicio
          </Link>
        </div>
      </Container>
    </section>
  );
}
