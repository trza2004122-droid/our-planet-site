import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { bookingMode } from "@/lib/booking";
import { primaryPhone, site } from "@/config/site";

export default function Book() {
  return (
    <Page
      path="/book"
      title="Book an Appointment"
      description="Book your haircut, beard trim, facial or grooming package at Our Planet Barbershop, Heliopolis. Choose your barber and time online."
    >
      <PageHeader title="Book your chair." ar="احجز موعدك">
        {bookingMode === "online"
          ? "Choose a service, a barber and a time. Your booking is confirmed instantly and you'll get a reference number."
          : "Choose a service, a barber and a time, then send the request on WhatsApp. We'll reply to confirm your appointment."}{" "}
        Prefer to talk? Call{" "}
        <a href={`tel:${primaryPhone.e164}`} className="text-bone underline decoration-silver/40 underline-offset-4 hover:text-gold-hi">
          {primaryPhone.display}
        </a>
        .
      </PageHeader>
      <div className="container-x pb-28 sm:pb-40">
        <BookingFlow />
        <p className="sr-only">Times are shown in {site.timezone.replace("_", " ")} time.</p>
      </div>
    </Page>
  );
}
