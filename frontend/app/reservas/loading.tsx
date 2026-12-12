import { Cargador } from "@/components/Cargador";
import { Container } from "@/components/Container";

// Mientras el servidor prepara /reservas o la página de confirmación.
export default function CargandoReservas() {
  return (
    <section className="py-16 md:py-24">
      <Container className="flex flex-col items-center gap-6 text-center">
        <Cargador />
        <p role="status" className="text-body font-medium text-cafe">
          Un momento, estamos preparando todo…
        </p>
      </Container>
    </section>
  );
}
