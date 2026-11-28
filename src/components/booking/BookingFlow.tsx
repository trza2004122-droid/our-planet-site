import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Clock, LoaderCircle } from "lucide-react";
import { bookableServices, findService, formatDuration, formatPrice } from "@/data/services";
import { findBarber, team } from "@/data/team";
import { bookableDates, candidateStarts, formatClock, formatDateLong, shopNow } from "@/lib/time";
import {
  BookingError,
  bookingMode,
  createBooking,
  errorMessage,
  fetchBusy,
  isFree,
  normalizePhone,
  type BookingErrorCode,
  type BusyInterval,
} from "@/lib/booking";
import { site, whatsappLink } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { BarberPicker, DatePicker, ServicePicker, Step, TimePicker } from "./Pickers";
import { Confirmation } from "./Confirmation";

type Field = "service" | "time" | "name" | "phone";
type Errors = Partial<Record<Field, string>>;

interface Done {
  mode: "online" | "whatsapp";
  reference?: string;
  barberId: string;
  snapshot: { serviceId: string; date: string; start: number; name: string };
}

const inputCls =
  "mt-2 h-13 w-full rounded-xl border border-silver/20 bg-char px-4 py-3 text-[1.02rem] text-bone outline-none transition-colors placeholder:text-ash/50 focus:border-gold aria-[invalid=true]:border-danger";

export function BookingFlow() {
  const [params] = useSearchParams();
  const services = useMemo(() => bookableServices(), []);
  const initialService = findService(params.get("service"))?.id ?? "";
  const initialBarber = findBarber(params.get("barber"))?.id ?? "any";

  const [serviceId, setServiceId] = useState(initialService);
  const [barberId, setBarberId] = useState(initialBarber);
  const [date, setDate] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [busy, setBusy] = useState<BusyInterval[]>([]);
  const [busyState, setBusyState] = useState<"loading" | "error" | "ready">(bookingMode === "online" ? "loading" : "ready");
  const [reload, setReload] = useState(0);

  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<BookingErrorCode | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [now, setNow] = useState(() => shopNow());

  const service = findService(serviceId);
  const duration = service?.duration ?? site.booking.step;
  const root = useRef<HTMLDivElement>(null);

  // keep "now" fresh so past times disappear while the page is open
  useEffect(() => {
    const id = setInterval(() => setNow(shopNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  const dates = useMemo(() => bookableDates(duration, now), [duration, now]);

  // choose the first available date, or move off a date that no longer fits
  useEffect(() => {
    if (!dates.length) return;
    if (!dates.includes(date)) setDate(dates[0]);
  }, [dates, date]);

  // load busy intervals for the chosen date
  useEffect(() => {
    if (bookingMode !== "online" || !date) return;
    const ctrl = new AbortController();
    setBusyState("loading");
    fetchBusy(date, ctrl.signal)
      .then((rows) => {
        setBusy(rows);
        setBusyState("ready");
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setBusyState("error");
      });
    return () => ctrl.abort();
  }, [date, reload]);

  const freeStarts = useMemo(() => {
    if (!date) return [];
    const candidates = candidateStarts(date, duration, now);
    if (bookingMode !== "online") return candidates;
    const ids = barberId === "any" ? team.map((b) => b.id) : [barberId];
    return candidates.filter((s) => ids.some((id) => isFree(busy, id, s, duration)));
  }, [date, duration, now, busy, barberId]);

  // drop a selected time that is no longer free
  useEffect(() => {
    if (start !== null && busyState === "ready" && !freeStarts.includes(start)) setStart(null);
  }, [freeStarts, start, busyState]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!service) e.service = "Choose a service.";
    if (!date || start === null) e.time = "Choose a date and a time.";
    const n = name.trim();
    if (n.length < 2) e.name = "Enter your name (at least 2 letters).";
    else if (n.length > 80) e.name = "Keep your name under 80 characters.";
    if (!normalizePhone(phone)) e.phone = "Enter a valid mobile number, for example 010 1234 5678.";
    return e;
  };

  const barberLabel = (id: string) => (id === "any" ? "Any available barber" : findBarber(id)?.name ?? id);

  const waMessage = (ref?: string, assigned?: string) =>
    [
      ref ? `Booking ${ref} at ${site.shortName}` : `Booking request for ${site.shortName}`,
      `Service: ${service?.name} (${service ? formatPrice(service.price) : ""})`,
      `Barber: ${barberLabel(assigned ?? barberId)}`,
      `When: ${date ? formatDateLong(date) : ""}, ${start !== null ? formatClock(start) : ""}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      notes.trim() ? `Notes: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  const focusFirstError = (e: Errors) => {
    const order: Field[] = ["service", "time", "name", "phone"];
    const first = order.find((f) => e[f]);
    if (!first) return;
    const target =
      first === "service"
        ? root.current?.querySelector<HTMLElement>("input[name='service']") ?? document.getElementById("step-svc")
        : first === "time"
          ? root.current?.querySelector<HTMLElement>("input[name='time']") ?? document.getElementById("step-when")
          : document.getElementById(`f-${first}`);
    target?.focus();
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSubmitError(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      focusFirstError(e);
      return;
    }
    const snapshot = { serviceId, date, start: start!, name: name.trim() };

    if (bookingMode === "whatsapp") {
      window.open(whatsappLink(waMessage()), "_blank", "noopener,noreferrer");
      setDone({ mode: "whatsapp", barberId, snapshot });
      return;
    }

    setSubmitting(true);
    try {
      const res = await createBooking({
        serviceId: service!.id,
        serviceName: service!.name,
        price: service!.price,
        duration: service!.duration,
        barberId,
        date,
        start: start!,
        name: name.trim(),
        phone: normalizePhone(phone)!,
        notes: notes.trim() || undefined,
      });
      setDone({ mode: "online", reference: res.reference, barberId: res.barberId, snapshot });
    } catch (err) {
      const code = err instanceof BookingError ? err.code : "UNKNOWN";
      setSubmitError(code);
      if (code === "SLOT_TAKEN" || code === "SLOT_IN_PAST") {
        setStart(null);
        setReload((r) => r + 1);
        setNow(shopNow());
      }
    } finally {
      setSubmitting(false);
    }
  };

  const reset = useCallback(() => {
    setDone(null);
    setStart(null);
    setNotes("");
    setSubmitError(null);
    setReload((r) => r + 1);
    window.scrollTo({ top: 0 });
  }, []);

  if (done) {
    const s = findService(done.snapshot.serviceId)!;
    return (
      <Confirmation
        mode={done.mode}
        reference={done.reference}
        service={s}
        barberName={barberLabel(done.barberId)}
        date={done.snapshot.date}
        start={done.snapshot.start}
        name={done.snapshot.name}
        whatsappMessage={waMessage(done.reference, done.barberId)}
        onReset={reset}
      />
    );
  }

  const errorList = (Object.entries(errors) as [Field, string][]).filter(([, v]) => v);

  return (
    <div ref={root} className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      <form onSubmit={submit} noValidate className="min-w-0 lg:col-span-8" aria-describedby="booking-mode-note">
        <Step n={1} title="Choose a service" done={!!service} id="step-svc">
          <ServicePicker
            services={services}
            value={serviceId}
            onChange={(id) => {
              setServiceId(id);
              setErrors((e) => ({ ...e, service: undefined }));
            }}
            invalid={!!errors.service}
          />
          {errors.service && <FieldError id="err-service">{errors.service}</FieldError>}
        </Step>

        <Step n={2} title="Choose your barber" done={!!serviceId}>
          <BarberPicker value={barberId} onChange={setBarberId} />
        </Step>

        <Step n={3} title="Pick a date and time" done={start !== null} id="step-when">
          {dates.length ? (
            <div className="space-y-8">
              <DatePicker
                dates={dates}
                value={date}
                onChange={(d) => {
                  setDate(d);
                  setStart(null);
                }}
              />
              <TimePicker
                starts={freeStarts}
                value={start}
                onChange={(m) => {
                  setStart(m);
                  setErrors((e) => ({ ...e, time: undefined }));
                  setSubmitError(null);
                }}
                state={busyState}
                onRetry={() => setReload((r) => r + 1)}
                invalid={!!errors.time}
              />
            </div>
          ) : (
            <p className="text-bone/80">There are no bookable days in the next {site.booking.daysAhead} days. Call or WhatsApp us.</p>
          )}
          {errors.time && <FieldError id="err-time">{errors.time}</FieldError>}
          {bookingMode === "whatsapp" && (
            <p className="mt-4 text-sm text-ash">Times are requests. We'll confirm availability on WhatsApp.</p>
          )}
        </Step>

        <Step n={4} title="Your details" done={!!name.trim() && !!normalizePhone(phone)}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="f-name" className="text-sm text-bone/85">
                Full name
              </label>
              <input
                id="f-name"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                }}
                autoComplete="name"
                maxLength={80}
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "err-name" : undefined}
                className={inputCls}
              />
              {errors.name && <FieldError id="err-name">{errors.name}</FieldError>}
            </div>
            <div>
              <label htmlFor="f-phone" className="text-sm text-bone/85">
                Mobile number
              </label>
              <input
                id="f-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                }}
                onBlur={() => phone && !normalizePhone(phone) && setErrors((x) => ({ ...x, phone: "Enter a valid mobile number, for example 010 1234 5678." }))}
                autoComplete="tel"
                placeholder="010 1234 5678"
                maxLength={20}
                required
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "err-phone" : "hint-phone"}
                className={inputCls}
              />
              {errors.phone ? (
                <FieldError id="err-phone">{errors.phone}</FieldError>
              ) : (
                <p id="hint-phone" className="mt-2 text-xs text-ash">
                  Egyptian mobile, or international with a + country code.
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="f-notes" className="text-sm text-bone/85">
                Notes for your barber <span className="text-ash">(optional)</span>
              </label>
              <textarea
                id="f-notes"
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="For example: keeping the length on top, sensitive skin"
                className={`${inputCls} h-auto resize-none`}
              />
            </div>
          </div>
        </Step>

        <div className="border-t border-silver/15 pt-8">
          <AnimatePresence>
            {errorList.length > 0 && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-6 rounded-2xl border border-danger/40 bg-danger/[0.06] p-5"
              >
                <p className="flex items-center gap-2 text-bone">
                  <AlertCircle className="h-4 w-4 text-danger" aria-hidden="true" /> Please fix the following:
                </p>
                <ul className="mt-2 list-inside list-disc text-sm text-bone/80">
                  {errorList.map(([f, msg]) => (
                    <li key={f}>{msg}</li>
                  ))}
                </ul>
              </motion.div>
            )}
            {submitError && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-6 rounded-2xl border border-danger/40 bg-danger/[0.06] p-5"
              >
                <p className="flex items-start gap-2 text-bone">
                  <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                  {errorMessage(submitError)}
                </p>
                {submitError !== "SLOT_TAKEN" && submitError !== "SLOT_IN_PAST" && (
                  <a
                    href={whatsappLink(waMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-gold-hi underline underline-offset-4"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Send this booking on WhatsApp instead
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <MobileSummary service={service} barber={barberLabel(barberId)} date={date} start={start} />

          <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto" icon={submitting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : undefined}>
            {submitting ? "Booking…" : bookingMode === "online" ? "Confirm booking" : "Send request on WhatsApp"}
          </Button>
          <p id="booking-mode-note" className="mt-4 max-w-[60ch] text-sm text-ash">
            {bookingMode === "online"
              ? "Your booking is saved instantly and you'll get a reference number. We only use your number to contact you about this appointment."
              : "Online booking isn't connected yet, so this opens WhatsApp with your request filled in. We'll reply to confirm your time."}
          </p>
        </div>
      </form>

      <aside aria-label="Booking summary" className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-28 rounded-[1.75rem] border border-silver/15 bg-char p-7">
          <SummaryBody service={service} barber={barberLabel(barberId)} date={date} start={start} />
        </div>
      </aside>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-danger">
      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {children}
    </p>
  );
}

interface SummaryProps {
  service: ReturnType<typeof findService>;
  barber: string;
  date: string;
  start: number | null;
}

function SummaryBody({ service, barber, date, start }: SummaryProps) {
  return (
    <>
      <p className="display-sm text-2xl text-bone">Your appointment</p>
      <dl className="mt-6 space-y-4 text-[0.95rem]">
        <div>
          <dt className="text-xs text-ash">Service</dt>
          <dd className="text-bone">{service?.name ?? <span className="text-bone/40">Not chosen yet</span>}</dd>
        </div>
        <div>
          <dt className="text-xs text-ash">Barber</dt>
          <dd className="text-bone">{barber}</dd>
        </div>
        <div>
          <dt className="text-xs text-ash">When</dt>
          <dd className="text-bone">
            {date && start !== null ? `${formatDateLong(date)}, ${formatClock(start)}` : <span className="text-bone/40">Not chosen yet</span>}
          </dd>
        </div>
      </dl>
      <div className="mt-6 flex items-end justify-between border-t border-silver/15 pt-5">
        <span className="flex items-center gap-1.5 text-sm text-ash">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {service ? formatDuration(service.duration) : "–"}
        </span>
        <span className="text-gold-metal text-3xl font-medium wide">{service ? formatPrice(service.price) : "–"}</span>
      </div>
      <p className="mt-3 text-xs text-ash">Pay at the shop after your visit.</p>
    </>
  );
}

function MobileSummary(props: SummaryProps) {
  if (!props.service) return null;
  return (
    <div className="mb-6 rounded-2xl border border-silver/15 bg-char p-5 lg:hidden">
      <SummaryBody {...props} />
    </div>
  );
}
