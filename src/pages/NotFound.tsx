import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { SplitReveal } from "@/components/motion/SplitReveal";

export default function NotFound() {
  return (
    <Page path="/404" title="Page not found" description="This page doesn't exist. Head back to Our Planet Barbershop.">
      <section className="container-x flex min-h-[85svh] flex-col justify-center pt-28">
        <p className="text-sm text-ash">Error 404</p>
        <SplitReveal as="h1" text="This chair is empty." className="display mt-4 block max-w-[12ch] text-[clamp(3.2rem,10vw,10rem)] text-bone" />
        <p className="mt-8 max-w-[44ch] text-lg text-bone/75">
          The page you were looking for has moved or never existed. Try the home page, or go straight to booking.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button to="/" size="lg">
            Back to home
          </Button>
          <Button to="/book" variant="line" size="lg">
            Book an appointment
          </Button>
        </div>
      </section>
    </Page>
  );
}
