import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Banknote, Building2, Check, Clock, MapPin, Pencil, ShoppingBag, Star, User, Wallet } from "lucide-react";
import { durationById, plans } from "@/lib/abraaj-data";
import {
  ONE_TIME_DELIVERY_DAYS,
  cartPricing,
  couponEligibleUnits,
  formatPrice,
  isDigital,
  isSubscription,
  lineKey,
  lineTotal,
  lineUnitPrice,
  type CartLine,
} from "@/lib/cart";
import {
  checkoutDeductions,
  dayAndDate,
  formatDate,
  formatKuwaitAddress,
  oneTimeExpectedDate,
  ordersApi,
  subscriptionDates,
  type Order,
  type PaymentMethod,
} from "@/lib/orders";
import type { Coupon } from "@/lib/coupons";
import { BookletError } from "@/lib/booklets";
import { ScheduleError, scheduleLabel } from "@/lib/schedule";
import { DateChips } from "@/components/abraaj/Schedule";
import { GALLON_ID } from "@/lib/abraaj-data";
import { addMonths } from "@/lib/dates";
import { POINTS_PER_KWD, pointsToKwd, walletApi } from "@/lib/wallet";
import { BackLink, InfoRow, ProductThumb, SectionTitle, SumRow } from "@/components/abraaj/order-ui";

/* ------------------------------------------------------------------ */
/* Address form (Kuwait format) + validation                            */
/* ------------------------------------------------------------------ */

type FieldId = "name" | "phone" | "area" | "block" | "street" | "avenue" | "building" | "floor" | "flat";
type Form = Record<FieldId, string> & { label: AddressLabel };
type AddressLabel = "Home" | "Work" | "Other";

const FIELD_ORDER: FieldId[] = ["name", "phone", "area", "block", "street", "avenue", "building", "floor", "flat"];
const ADDRESS_FIELDS: FieldId[] = ["area", "block", "street", "avenue", "building", "floor", "flat"];
const LABELS: AddressLabel[] = ["Home", "Work", "Other"];

const DEFAULT_FORM: Form = {
  label: "Home",
  name: "Ahmed H.",
  phone: "+965 5012 3456",
  area: "Salmiya",
  block: "10",
  street: "Essa al Qatami",
  avenue: "22",
  building: "3",
  floor: "2",
  flat: "9",
};

/** Name + phone always; the address only when something is delivered. */
function validate(f: Form, needsAddress = true): Partial<Record<FieldId, string>> {
  const e: Partial<Record<FieldId, string>> = {};
  const phoneDigits = f.phone.replace(/\D/g, "");

  if (f.name.trim().length < 2) e.name = "Enter your full name.";
  else if (!/^[\p{L}\s.'-]+$/u.test(f.name.trim())) e.name = "Use letters only in the name.";

  if (!f.phone.trim()) e.phone = "Enter a phone number the driver can call.";
  else if (!/^\+?[\d\s-]+$/.test(f.phone.trim()) || phoneDigits.length < 8 || phoneDigits.length > 15)
    e.phone = "Enter a valid phone number, e.g. +965 5012 3456.";

  if (!needsAddress) return e;
  if (f.area.trim().length < 2) e.area = "Enter your area, e.g. Salmiya.";
  if (!f.block.trim()) e.block = "Enter the block.";
  if (f.street.trim().length < 1) e.street = "Enter the street.";
  if (!f.building.trim()) e.building = "Enter the building or house number.";
  return e;
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  onBlur,
  optional,
  ...rest
}: {
  id: FieldId;
  label: string;
  value: string;
  error?: string | undefined;
  onChange: (v: string) => void;
  onBlur: () => void;
  optional?: boolean;
  placeholder?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  autoComplete?: string;
  type?: string;
}) {
  const inputId = `checkout-${id}`;
  // Errors keep their red ring even while focused, so the problem stays visible.
  const cls = `w-full min-w-0 rounded-2xl bg-secondary px-4 py-3 text-base outline-none placeholder:text-muted-foreground ${
    error ? "ring-2 ring-destructive" : "focus:ring-2 focus:ring-brand"
  }`;
  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="mb-1 flex items-baseline gap-1 px-1 text-f-xs font-semibold text-foreground">
        {label}
        {optional && <span className="text-f-2xs font-medium text-muted-foreground">(optional)</span>}
      </label>
      <input
        id={inputId}
        value={value}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        required={!optional}
        {...rest}
        onChange={(e) => onChange(e.target.value)}
        className={cls}
      />
      {error && (
        <p id={`${inputId}-error`} className="mt-1 px-1 text-f-2xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Rounded section card, title in brand blue — the checkout's one surface style. */
function Card({
  title,
  Icon,
  action,
  children,
}: {
  title: string;
  Icon?: typeof Clock;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card-soft min-w-0 rounded-3xl p-4 xs:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-f-base font-bold text-brand">
          {Icon && <Icon className="h-5 w-5 shrink-0" />}
          <span className="truncate">{title}</span>
        </h2>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** iOS-style on/off switch. */
function Toggle({ on, disabled, onChange, label }: { on: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-40 ${
        on ? "border-brand bg-brand" : "border-brand bg-background"
      }`}
    >
      <span
        className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-[left,background-color] duration-200 ${
          on ? "left-[calc(100%-1.4rem)] bg-white" : "left-1 bg-brand"
        }`}
      />
    </button>
  );
}

/* ---------------------------- Payment marks --------------------------- */

function KnetMark() {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0b5aa6] ring-2 ring-[#7cc4ef]" aria-hidden="true">
      <span className="grid h-5 w-5 place-items-center rounded-[4px] bg-[#f3c300] text-[11px] leading-none font-black text-[#0b5aa6]">
        K
      </span>
    </span>
  );
}

function CardMarks() {
  return (
    <span className="flex h-9 items-center gap-1" aria-hidden="true">
      <span className="text-[13px] font-black tracking-tight text-[#1a1f71] italic">VISA</span>
      <span className="relative h-5 w-8">
        <span className="absolute left-0 h-5 w-5 rounded-full bg-[#eb001b]" />
        <span className="absolute right-0 h-5 w-5 rounded-full bg-[#f79e1b] mix-blend-multiply" />
      </span>
    </span>
  );
}

const payments: { id: PaymentMethod; label: string; Mark: () => ReactNode }[] = [
  {
    id: "cash",
    label: "Cash",
    Mark: () => <Banknote className="h-9 w-9 text-[#1f9d55]" strokeWidth={1.8} aria-hidden="true" />,
  },
  { id: "knet", label: "KNET", Mark: KnetMark },
  { id: "card", label: "Credit card", Mark: CardMarks },
];

const SLOTS = [
  { id: "morning", label: "Morning", time: "8AM–12PM" },
  { id: "evening", label: "Evening", time: "12PM–4PM" },
] as const;
type SlotId = (typeof SLOTS)[number]["id"];

/* ------------------------------------------------------------------ */
/* Per-item summary (spec format)                                       */
/* ------------------------------------------------------------------ */

function SummaryItem({ line, now, couponsUsed = 0 }: { line: CartLine; now: Date; couponsUsed?: number }) {
  const sub = isSubscription(line);
  const digital = isDigital(line);
  const spec = line.product.booklet;
  const unit = lineUnitPrice(line);
  const plan = plans.find((p) => p.id === line.planId);
  const dates = sub ? subscriptionDates(line, now) : null;
  const expected = oneTimeExpectedDate(now);

  return (
    <li className="card-soft min-w-0 rounded-2xl p-3">
      <div className="flex items-center gap-3">
        <ProductThumb productId={line.product.id} name={line.product.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-f-sm font-bold text-foreground">{line.product.name}</p>
          <p className="truncate text-f-2xs text-muted-foreground">
            {line.product.size}, {line.product.pack.toLowerCase()}
          </p>
        </div>
        <span className="shrink-0 text-f-sm font-extrabold text-brand">{formatPrice(lineTotal(line))}</span>
      </div>

      <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-f-xs">
        {digital && spec ? (
          <>
            <InfoRow label="Purchase" value="Digital booklet" />
            <InfoRow label="Quantity" value={line.qty} />
            <InfoRow label="Coupons" value={`${spec.coupons * line.qty} × 5 Gallon`} />
            <InfoRow label="Valid until" value={formatDate(addMonths(now, spec.validityMonths))} />
            <InfoRow label="Delivery" value="Issued instantly to your account" />
          </>
        ) : (
          <>
        <InfoRow label="Purchase" value={sub ? "Subscription" : "One-time"} />
        {sub && dates && <InfoRow label="Plan" value={`${durationById(line.durationId).label}, ${plan?.name.toLowerCase()}`} />}
        <InfoRow label="Quantity" value={line.qty} />
        <InfoRow
          label="Price"
          value={sub ? `${formatPrice(unit)} each, per delivery` : `${formatPrice(unit)} each`}
        />
        {sub && dates ? (
          <>
            <InfoRow label="Delivery days" value={scheduleLabel(line.planId!, dates.days)} strong />
            <InfoRow label="Start" value={formatDate(dates.start)} />
            <InfoRow label="End" value={formatDate(dates.end)} />
            <InfoRow label="First delivery" value={dayAndDate(dates.firstDelivery, now)} />
            <InfoRow label="Deliveries" value={`${dates.dates.length} in total`} />
            <div className="pt-1">
              <DateChips dates={dates.dates.slice(0, 4)} now={now} more={Math.max(0, dates.dates.length - 4)} />
            </div>
          </>
        ) : (
          <>
            <InfoRow label="Delivery" value={`Within ${ONE_TIME_DELIVERY_DAYS} day`} />
            <InfoRow label="Expected delivery" value={dayAndDate(expected, now)} />
          </>
        )}
        {couponsUsed > 0 && <InfoRow label="Paid with e-coupons" value={`${couponsUsed} of ${line.qty}`} strong />}
          </>
        )}
      </dl>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Checkout screen                                                      */
/* ------------------------------------------------------------------ */

export function CheckoutScreen({
  lines,
  onBack,
  onShop,
  onPlaced,
  coupon,
  bookletCoupons = [],
  onRedeemFailed,
  walletBalance = 0,
  points = 0,
}: {
  lines: CartLine[];
  onBack: () => void;
  onShop: () => void;
  /** Called with the single order created for the whole cart. */
  onPlaced: (order: Order) => void;
  coupon?: Coupon | null | undefined;
  /** Booklet e-coupon codes paying for one-time 5 Gallon bottles. */
  bookletCoupons?: string[];
  /** A picked e-coupon was used elsewhere in the meantime: refresh booklets. */
  onRedeemFailed?: () => void;
  /** Wallet balance in KWD. */
  walletBalance?: number;
  /** Loyalty points the customer can redeem right now. */
  points?: number;
}) {
  const [form, setForm] = useState<Form>(DEFAULT_FORM);
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldId, boolean>>>({});
  const [tried, setTried] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [slot, setSlot] = useState<SlotId>("morning");
  const [useWallet, setUseWallet] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Fixed for this visit so every date on the page agrees.
  const now = useMemo(() => new Date(), []);

  // Pre-fill from the last checkout (client-only, so it doesn't break SSR).
  useEffect(() => {
    const p = ordersApi.lastProfile();
    if (!p) return;
    setEmail(p.customer.email ?? "");
    const a = p.address;
    setForm((f) => ({
      ...f,
      name: p.customer.name || f.name,
      phone: p.customer.phone || f.phone,
      // Older (non-Kuwait) saved addresses don't have these parts: keep the defaults.
      ...(a.area
        ? {
            label: (LABELS as string[]).includes(a.label ?? "") ? (a.label as AddressLabel) : "Home",
            area: a.area ?? "",
            block: a.block ?? "",
            street: a.street ?? "",
            avenue: a.avenue ?? "",
            building: a.building ?? "",
            floor: a.floor ?? "",
            flat: a.flat ?? "",
          }
        : {}),
    }));
  }, []);

  const needsAddress = lines.some((l) => !isDigital(l));
  const errors = validate(form, needsAddress);
  const shown = (id: FieldId) => (tried || touched[id] ? errors[id] : undefined);
  const set = (id: FieldId) => (v: string) => setForm((f) => ({ ...f, [id]: v }));
  const blur = (id: FieldId) => () => setTouched((t) => ({ ...t, [id]: true }));
  const hasErrors = FIELD_ORDER.some((id) => errors[id]);

  // A saved address with a problem opens the editor straight away.
  useEffect(() => {
    if (tried && hasErrors) setEditing(true);
  }, [tried, hasErrors]);

  const usable = bookletCoupons.slice(0, couponEligibleUnits(lines));
  const pricing = cartPricing(lines, coupon, usable.length);
  const hasSub = lines.some(isSubscription);
  const hasOnce = lines.some((l) => !isSubscription(l));

  const ded = checkoutDeductions(pricing.total, usePoints ? points : 0, useWallet ? walletBalance : 0);
  const paidInFull = ded.toPay === 0 && (ded.walletPaid > 0 || ded.pointsDiscount > 0);
  const methods = payments.filter((p) => needsAddress || p.id !== "cash");
  const method = methods.some((m) => m.id === payment) ? payment : methods[0]!.id;

  if (lines.length === 0) {
    return (
      <section className="animate-rise">
        <BackLink label="Cart" onClick={onBack} />
        <div className="pt-12 text-center">
          <div className="bg-aqua-soft mx-auto grid h-20 w-20 place-items-center rounded-full">
            <ShoppingBag className="h-8 w-8 text-brand" />
          </div>
          <h1 className="mt-4 text-f-lg font-bold text-foreground">Your cart is empty</h1>
          <p className="mt-1 text-f-sm text-muted-foreground">Add products to your cart before checking out.</p>
          <button
            onClick={onShop}
            className="mt-5 rounded-2xl bg-brand px-6 py-3 text-f-sm font-bold text-primary-foreground"
          >
            Browse products
          </button>
        </div>
      </section>
    );
  }

  function saveAddress() {
    setTouched(Object.fromEntries(FIELD_ORDER.map((id) => [id, true])));
    const first = FIELD_ORDER.find((id) => errors[id]);
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }
    setEditing(false);
  }

  function placeOrder() {
    setTried(true);
    setSubmitError(null);
    const first = FIELD_ORDER.find((id) => errors[id]);
    if (first) {
      setEditing(true);
      requestAnimationFrame(() => {
        const el = document.getElementById(`checkout-${first}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus({ preventScroll: true });
      });
      return;
    }
    setPlacing(true);
    try {
      const parts = {
        label: form.label,
        area: form.area.trim(),
        block: form.block.trim(),
        street: form.street.trim(),
        avenue: form.avenue.trim(),
        building: form.building.trim(),
        floor: form.floor.trim(),
        flat: form.flat.trim(),
      };
      const slotInfo = SLOTS.find((s) => s.id === slot)!;
      const order = ordersApi.create({
        lines,
        customer: { name: form.name.trim(), phone: form.phone.trim(), email: email.trim() },
        address: {
          ...parts,
          line: needsAddress ? `${formatKuwaitAddress(parts)} · ${slotInfo.label} ${slotInfo.time}` : "",
          city: parts.area,
          state: "Kuwait",
          pincode: "",
        },
        payment: method,
        coupon,
        bookletCoupons: usable,
        pointsRedeemed: ded.pointsUsed,
        walletAmount: ded.walletPaid,
      });
      if (order.pricing.walletPaid) walletApi.pay({ amount: order.pricing.walletPaid, orderId: order.id });
      onPlaced(order);
    } catch (err) {
      if (err instanceof ScheduleError) {
        setSubmitError(`${err.message} Update the subscription in your cart.`);
      } else if (err instanceof BookletError) {
        setSubmitError(`${err.message} Your cart has been updated.`);
        onRedeemFailed?.();
      } else {
        setSubmitError("The order couldn't be placed. Check your connection and try again.");
      }
      setPlacing(false);
    }
  }

  const errorCount = tried ? FIELD_ORDER.filter((id) => errors[id]).length : 0;
  const addressText = formatKuwaitAddress(form);

  /* ------------------------------ Address ------------------------------ */
  const addressEditor = (
    <div className="space-y-3">
      {needsAddress && (
        <div role="radiogroup" aria-label="Save address as" className="flex flex-wrap gap-2">
          {LABELS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={form.label === l}
              onClick={() => setForm((f) => ({ ...f, label: l }))}
              className={`rounded-full px-4 py-2 text-f-xs font-bold transition-colors ${
                form.label === l ? "bg-brand text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      {needsAddress && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field id="area" label="Area" value={form.area} error={shown("area")} onChange={set("area")} onBlur={blur("area")} placeholder="Salmiya" autoComplete="address-level2" />
            <Field id="block" label="Block" value={form.block} error={shown("block")} onChange={set("block")} onBlur={blur("block")} placeholder="10" inputMode="numeric" />
          </div>
          <Field id="street" label="Street" value={form.street} error={shown("street")} onChange={set("street")} onBlur={blur("street")} placeholder="Street name or number" autoComplete="address-line1" />
          <div className="grid grid-cols-2 gap-3">
            <Field id="avenue" label="Avenue" optional value={form.avenue} onChange={set("avenue")} onBlur={blur("avenue")} placeholder="22" />
            <Field id="building" label="Building / House" value={form.building} error={shown("building")} onChange={set("building")} onBlur={blur("building")} placeholder="3" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field id="floor" label="Floor" optional value={form.floor} onChange={set("floor")} onBlur={blur("floor")} placeholder="2" inputMode="numeric" />
            <Field id="flat" label="Flat" optional value={form.flat} onChange={set("flat")} onBlur={blur("flat")} placeholder="9" />
          </div>
        </>
      )}
      <div className="grid gap-3 @md:grid-cols-2">
        <Field id="name" label="Full name" value={form.name} error={shown("name")} onChange={set("name")} onBlur={blur("name")} autoComplete="name" />
        <Field
          id="phone"
          label="Phone number"
          value={form.phone}
          error={shown("phone")}
          onChange={set("phone")}
          onBlur={blur("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+965 5012 3456"
        />
      </div>
      <button
        type="button"
        onClick={saveAddress}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand py-3 text-f-sm font-bold text-primary-foreground"
      >
        <Check className="h-4 w-4" /> Save {needsAddress ? "address" : "details"}
      </button>
    </div>
  );

  const addressView = (
    <div className="flex items-start gap-3">
      <span className="bg-aqua-soft grid h-10 w-10 shrink-0 place-items-center rounded-xl text-brand">
        {needsAddress ? <Building2 className="h-5 w-5" /> : <User className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-f-sm font-bold text-foreground">{needsAddress ? form.label : form.name}</p>
        {needsAddress && <p className="text-f-xs leading-relaxed text-muted-foreground">{addressText}</p>}
        <p className="mt-0.5 truncate text-f-2xs text-muted-foreground">
          {needsAddress ? `${form.name} · ${form.phone}` : form.phone}
        </p>
      </div>
    </div>
  );

  return (
    <section className="animate-rise @container">
      <BackLink label="Cart" onClick={onBack} />
      <h1 className="mt-2 text-f-xl font-extrabold tracking-tight text-foreground">Checkout</h1>
      <p className="mt-1 text-f-xs text-muted-foreground">
        {!needsAddress
          ? "Your booklet is issued to your account as soon as the order is placed."
          : hasOnce && hasSub
            ? "One order for everything in your cart. One-time items and subscriptions are tracked separately."
            : hasSub
              ? "Your subscriptions start today and are placed as one order."
              : `Everything arrives within ${ONE_TIME_DELIVERY_DAYS} day.`}
      </p>

      <div className="mt-5 grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_22rem] @3xl:items-start">
        {/* ---------- Details ---------- */}
        <div className="min-w-0 space-y-4">
          <Card
            title={needsAddress ? "Address" : "Your details"}
            Icon={needsAddress ? MapPin : User}
            action={
              !editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-3.5 py-1.5 text-f-xs font-bold text-brand"
                >
                  <Pencil className="h-3.5 w-3.5" /> Change
                </button>
              )
            }
          >
            {editing ? addressEditor : addressView}
            {tried && !editing && hasErrors && (
              <p className="mt-2 text-f-2xs text-destructive">Some details are missing. Tap Change.</p>
            )}
          </Card>

          {needsAddress && (
            <Card title="Time" Icon={Clock}>
              <div role="radiogroup" aria-label="Delivery time" className="grid grid-cols-2 gap-2.5">
                {SLOTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={slot === s.id}
                    onClick={() => setSlot(s.id)}
                    className={`min-w-0 rounded-2xl border px-2 py-3 text-center transition-colors ${
                      slot === s.id ? "border-brand bg-brand-soft text-brand" : "border-border bg-background text-foreground"
                    }`}
                  >
                    <span className="block text-f-sm font-bold">{s.label}</span>
                    <span className="block text-f-xs text-muted-foreground">({s.time})</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-f-xs text-muted-foreground">
                {hasOnce
                  ? `Your order will be delivered within ${ONE_TIME_DELIVERY_DAYS} day · ${dayAndDate(oneTimeExpectedDate(now), now)}.`
                  : "Subscription deliveries come in this time slot."}
              </p>
            </Card>
          )}

          <Card title="Payment Method" Icon={Wallet}>
            <div
              role="radiogroup"
              aria-label="Payment method"
              className={`grid gap-2.5 ${methods.length === 3 ? "grid-cols-3" : "grid-cols-2"} ${paidInFull ? "opacity-50" : ""}`}
            >
              {methods.map(({ id, label, Mark }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={method === id}
                  disabled={paidInFull}
                  onClick={() => setPayment(id)}
                  className={`relative flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border px-1 py-3.5 text-center transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
                    method === id && !paidInFull ? "border-brand bg-brand-soft" : "border-border bg-background"
                  }`}
                >
                  {method === id && !paidInFull && (
                    <span className="absolute top-1.5 right-1.5 grid h-4 w-4 place-items-center rounded-full bg-brand">
                      <Check className="h-2.5 w-2.5 text-primary-foreground" strokeWidth={3} />
                    </span>
                  )}
                  <Mark />
                  <span className="w-full truncate px-1 text-f-xs font-bold text-foreground">{label}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-1 divide-y divide-border">
              {/* Pay with wallet */}
              <div className="flex items-center gap-3 py-2.5">
                <Wallet className="h-6 w-6 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-f-sm font-bold text-brand">Pay with Wallet</p>
                  <p className="truncate text-f-xs text-muted-foreground">
                    {useWallet && ded.walletPaid > 0
                      ? `Using ${formatPrice(ded.walletPaid)} of ${formatPrice(walletBalance)}`
                      : `Balance ${formatPrice(walletBalance)}`}
                  </p>
                </div>
                <Toggle on={useWallet} disabled={walletBalance <= 0} onChange={setUseWallet} label="Pay with wallet" />
              </div>

              {/* Redeem points */}
              <div className="flex items-center gap-3 py-2.5">
                <Star className="h-6 w-6 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-f-sm font-bold text-brand">Redeem points</p>
                  <p className="text-f-xs text-muted-foreground">
                    {points.toLocaleString()} points = <span className="font-bold text-foreground">{formatPrice(pointsToKwd(points))}</span>
                  </p>
                  {usePoints && ded.pointsUsed > 0 && (
                    <p className="text-f-2xs font-semibold text-aqua">
                      Using {ded.pointsUsed.toLocaleString()} points · − {formatPrice(ded.pointsDiscount)}
                    </p>
                  )}
                </div>
                <Toggle on={usePoints} disabled={points <= 0} onChange={setUsePoints} label="Redeem points" />
              </div>
            </div>
            <p className="mt-1 text-f-2xs text-muted-foreground">
              {POINTS_PER_KWD.toLocaleString()} points = KWD 1.000
              {paidInFull ? " · Nothing left to pay by cash or card." : ""}
            </p>
          </Card>
        </div>

        {/* ---------- Summary ---------- */}
        <aside className="min-w-0 space-y-4 @3xl:sticky @3xl:top-24">
          <Card
            title="Order Summary"
            Icon={ShoppingBag}
            action={
              <span className="shrink-0 text-f-2xs font-semibold text-muted-foreground">
                {pricing.count} {pricing.count === 1 ? "item" : "items"}
              </span>
            }
          >
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
              {lines.map((l) => (
                <SummaryItem
                  key={lineKey(l)}
                  line={l}
                  now={now}
                  couponsUsed={l.product.id === GALLON_ID && !isSubscription(l) ? pricing.couponsUsed : 0}
                />
              ))}
            </ul>

            <div className="mt-4 space-y-2.5 text-f-sm">
              <SumRow label="Subtotal" value={formatPrice(pricing.subtotal)} />
              {pricing.saving > 0 && <SumRow label="Subscription saving" value={`− ${formatPrice(pricing.saving)}`} accent />}
              {pricing.bookletDiscount > 0 && (
                <SumRow
                  label={`E-coupons (${pricing.couponsUsed} × 5 Gallon)`}
                  value={`− ${formatPrice(pricing.bookletDiscount)}`}
                  accent
                />
              )}
              {pricing.couponDiscount > 0 && pricing.appliedCoupon && (
                <SumRow label={`Coupon ${pricing.appliedCoupon.code}`} value={`− ${formatPrice(pricing.couponDiscount)}`} accent />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Delivery</span>
                <span className={`font-bold ${pricing.delivery === 0 ? "text-[#1f9d55]" : "text-foreground"}`}>
                  {pricing.delivery === 0 ? "FREE" : formatPrice(pricing.delivery)}
                </span>
              </div>
              {ded.pointsDiscount > 0 && (
                <SumRow label={`Points (${ded.pointsUsed.toLocaleString()})`} value={`− ${formatPrice(ded.pointsDiscount)}`} accent />
              )}
              {ded.walletPaid > 0 && <SumRow label="Wallet" value={`− ${formatPrice(ded.walletPaid)}`} accent />}
              <div className="h-0.5 rounded-full bg-brand/80" />
              <div className="flex items-center justify-between gap-2">
                <span className="text-f-base font-bold text-brand">Total</span>
                <span className="text-f-lg font-extrabold text-brand">{formatPrice(ded.toPay)}</span>
              </div>
              {pricing.points > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Points to Earn</span>
                  <span className="font-bold text-brand">+{pricing.points} Points</span>
                </div>
              )}
              {hasSub && (
                <p className="text-f-2xs text-muted-foreground">
                  Includes the first delivery of each subscription. Later deliveries are charged when they arrive.
                </p>
              )}
            </div>
          </Card>

          {errorCount > 0 && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-f-xs font-semibold text-destructive">
              Fix {errorCount === 1 ? "1 field" : `${errorCount} fields`} above to place your order.
            </p>
          )}
          {submitError && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-f-xs font-semibold text-destructive">
              {submitError}
            </p>
          )}

          <button
            onClick={placeOrder}
            disabled={placing}
            className="w-full rounded-2xl bg-brand py-4 text-f-sm font-bold text-primary-foreground transition-opacity focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
          >
            {placing ? "Placing order…" : `Place Order · ${formatPrice(ded.toPay)}`}
          </button>
        </aside>
      </div>
    </section>
  );
}
