import { BookOpen, CalendarDays, Check, CreditCard, MapPin, Package, Repeat, Ticket, Truck, User } from "lucide-react";
import { formatPrice } from "@/lib/cart";
import {
  DELIVERY_LABEL,
  DELIVERY_STEPS,
  ORDER_STATUS_LABEL,
  PAYMENT_LABEL,
  formatKuwaitAddress,
  SUBSCRIPTION_STAGE_LABEL,
  SUBSCRIPTION_STATUS_LABEL,
  SUBSCRIPTION_STEPS,
  formatDate,
  dayAndDate,
  formatDateTime,
  itemStatusLabel,
  purchaseLabel,
  relativeDay,
  upcomingDeliveries,
  type ItemSubscription,
  type Order,
  type OrderItem,
  type OrderStatus,
} from "@/lib/orders";
import {
  BackLink,
  InfoRow,
  ProductThumb,
  SectionTitle,
  StatusChip,
  SumRow,
  Timeline,
  type TimelineStep,
} from "@/components/abraaj/order-ui";
import { DateChips } from "@/components/abraaj/Schedule";
import { dateKey, scheduleLabel } from "@/lib/schedule";

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function orderTone(s: OrderStatus) {
  if (s === "DELIVERED" || s === "COMPLETED") return "done" as const;
  if (s === "ACTIVE") return "aqua" as const;
  return "brand" as const;
}

function itemTone(item: OrderItem) {
  if (item.digital || item.delivery?.status === "DELIVERED") return "done" as const;
  if (item.subscription?.status === "COMPLETED") return "muted" as const;
  if (item.subscription) return "aqua" as const;
  return "brand" as const;
}

function itemCount(order: Order) {
  const n = order.items.reduce((sum, i) => sum + i.quantity, 0);
  return `${n} ${n === 1 ? "item" : "items"}`;
}

/** "1 year subscription, weekly" / "One-time" */
function purchaseLine(item: OrderItem) {
  return item.subscription
    ? `${purchaseLabel(item)} · ${scheduleLabel(item.subscription.planId, item.subscription.days, "short")}`
    : purchaseLabel(item);
}

/** Delivery days + the next few dates + any pause, for subscription items. */
function ScheduleBlock({ sub, onManage }: { sub: ItemSubscription; onManage?: (() => void) | undefined }) {
  const now = new Date();
  const next = upcomingDeliveries(sub, now);
  const today = dateKey(now);
  const pause = sub.pauses.find((p) => p.to === null || p.to >= today);
  const ended = sub.status === "CANCELLED" || sub.status === "COMPLETED";
  return (
    <div className="bg-aqua-soft mt-3 rounded-xl px-3 py-2.5">
      <p className="text-f-2xs text-muted-foreground">Delivery days</p>
      <p className="text-f-sm font-extrabold text-brand">{scheduleLabel(sub.planId, sub.days)}</p>
      {pause && !ended && (
        <p className="mt-1 text-f-2xs font-semibold text-brand">
          {pause.to ? `Paused ${formatDate(pause.from)} – ${formatDate(pause.to)}` : `Paused from ${formatDate(pause.from)}`}
        </p>
      )}
      {!ended && (
        <div className="mt-2">
          <DateChips dates={next.slice(0, 4)} now={now} more={Math.max(0, next.length - 4)} />
        </div>
      )}
      {onManage && !ended && (
        <button
          onClick={onManage}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-f-2xs font-bold text-primary-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Repeat className="h-3.5 w-3.5" /> Change days, pause or cancel
        </button>
      )}
    </div>
  );
}

function durationText(sub: ItemSubscription) {
  const unit = sub.unit === "YEAR" ? "year" : "month";
  return `${sub.duration} ${unit}${sub.duration === 1 ? "" : "s"}`;
}

/* ------------------------------------------------------------------ */
/* Orders page                                                          */
/* ------------------------------------------------------------------ */

export function OrdersScreen({
  orders,
  onView,
  onTrack,
  onShop,
  onBack,
}: {
  orders: Order[];
  onView: (id: string) => void;
  onTrack: (id: string) => void;
  onShop: () => void;
  onBack: () => void;
}) {
  if (orders.length === 0) {
    return (
      <section className="animate-rise">
        <BackLink label="Account" onClick={onBack} />
        <div className="pt-12 text-center">
          <div className="bg-aqua-soft mx-auto grid h-20 w-20 place-items-center rounded-full">
            <Package className="h-8 w-8 text-brand" />
          </div>
          <h1 className="mt-4 text-f-lg font-bold text-foreground">No orders yet</h1>
          <p className="mx-auto mt-1 max-w-[17rem] text-f-sm text-muted-foreground">
            Orders you place, including subscriptions, show up here with live tracking.
          </p>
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

  return (
    <section className="animate-rise @container">
      <BackLink label="Account" onClick={onBack} />
      <h1 className="mt-2 text-f-xl font-extrabold tracking-tight text-foreground">My orders</h1>
      <p className="mt-1 text-f-xs text-muted-foreground">
        {orders.length} {orders.length === 1 ? "order" : "orders"}
      </p>

      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-2">
        {orders.map((o) => (
          <li key={o.id} className="card-soft flex min-w-0 flex-col rounded-2xl p-3.5 xs:p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-f-sm font-extrabold text-foreground">Order #{o.id}</p>
                <p className="text-f-2xs text-muted-foreground">
                  {formatDate(o.createdAt)}, {itemCount(o)}
                </p>
              </div>
              <StatusChip tone={orderTone(o.status)}>{ORDER_STATUS_LABEL[o.status]}</StatusChip>
            </div>

            <ul className="mt-3 flex-1 space-y-2 border-t border-border pt-3">
              {o.items.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5">
                  <ProductThumb productId={item.product.id} name={item.product.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-f-xs font-bold text-foreground">
                      {item.product.name}
                      {item.quantity > 1 && <span className="font-semibold text-muted-foreground"> ×{item.quantity}</span>}
                    </p>
                    <p className="flex items-center gap-1 truncate text-f-2xs text-muted-foreground">
                      {item.digital ? (
                        <Ticket className="h-3 w-3 shrink-0 text-brand" />
                      ) : item.subscription ? (
                        <Repeat className="h-3 w-3 shrink-0 text-aqua" />
                      ) : (
                        <Truck className="h-3 w-3 shrink-0 text-brand" />
                      )}
                      <span className="truncate">{purchaseLine(item)}</span>
                    </p>
                  </div>
                  <span className="max-w-[40%] shrink-0 truncate text-right text-f-2xs font-semibold text-foreground">
                    {itemStatusLabel(item)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-f-sm">
              <span className="font-bold text-foreground">Total</span>
              <span className="font-extrabold text-brand">{formatPrice(o.pricing.total)}</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => onView(o.id)}
                className="rounded-2xl border border-border bg-background py-2.5 text-f-xs font-bold text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                View order
              </button>
              <button
                onClick={() => onTrack(o.id)}
                className="rounded-2xl bg-brand py-2.5 text-f-xs font-bold text-primary-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Track order
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Order details                                                        */
/* ------------------------------------------------------------------ */

/** "Open booklet" buttons for the booklets a digital item issued. */
function BookletLinks({ item, onOpenBooklet }: { item: OrderItem; onOpenBooklet?: ((id: string) => void) | undefined }) {
  if (!item.digital || !onOpenBooklet) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {item.digital.bookletIds.map((id) => (
        <button
          key={id}
          onClick={() => onOpenBooklet(id)}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-f-xs font-bold text-primary-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <BookOpen className="h-3.5 w-3.5" /> Open booklet {id}
        </button>
      ))}
    </div>
  );
}

function DetailItem({
  item,
  onOpenBooklet,
  onManage,
}: {
  item: OrderItem;
  onOpenBooklet?: ((id: string) => void) | undefined;
  onManage?: (() => void) | undefined;
}) {
  const sub = item.subscription;
  const del = item.delivery;
  return (
    <li className="card-soft min-w-0 rounded-2xl p-3.5">
      <div className="flex items-center gap-3">
        <ProductThumb productId={item.product.id} name={item.product.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-f-sm font-bold text-foreground">{item.product.name}</p>
          <p className="truncate text-f-2xs text-muted-foreground">
            {item.product.size}, {item.product.pack.toLowerCase()}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-f-sm font-extrabold text-brand">{formatPrice(item.price)}</span>
            <StatusChip tone={itemTone(item)}>{itemStatusLabel(item)}</StatusChip>
          </div>
        </div>
      </div>

      <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-f-xs">
        <InfoRow label="Purchase type" value={item.digital ? "Digital booklet" : sub ? "Subscription" : "One-time"} />
        <InfoRow label="Quantity" value={item.quantity} />
        {item.digital && (
          <>
            <InfoRow label="Issued" value={formatDateTime(item.digital.issuedAt)} />
            <InfoRow label={item.digital.bookletIds.length === 1 ? "Booklet" : "Booklets"} value={item.digital.bookletIds.join(", ")} />
          </>
        )}
        {item.paidWithCoupons?.length ? (
          <InfoRow
            label="Paid with e-coupons"
            value={
              <span>
                {item.paidWithCoupons.length} of {item.quantity}
                <span className="block font-mono text-f-2xs font-semibold text-muted-foreground">{item.paidWithCoupons.join(", ")}</span>
              </span>
            }
            strong
          />
        ) : null}
        <InfoRow label="Unit price" value={`${formatPrice(item.unitPrice)}${sub ? " per delivery" : ""}`} />
        {del && (
          <>
            <InfoRow label="Delivery" value={del.window} />
            <InfoRow
              label={del.status === "DELIVERED" ? "Delivered" : "Expected delivery"}
              value={
                del.status === "DELIVERED"
                  ? formatDateTime(del.statusHistory[del.statusHistory.length - 1]!.at)
                  : dayAndDate(del.expectedDate)
              }
            />
          </>
        )}
        {sub && (
          <>
            <InfoRow label="Plan" value={`${durationText(sub)}, ${sub.frequency.toLowerCase()}`} />
            <InfoRow label="Delivery days" value={scheduleLabel(sub.planId, sub.days)} strong />
            <InfoRow label="Start date" value={formatDate(sub.startDate)} />
            <InfoRow label="End date" value={formatDate(sub.endDate)} />
            <InfoRow label="Deliveries" value={`${sub.deliveriesCompleted} of ${sub.totalDeliveries} made`} />
            <InfoRow label="Status" value={SUBSCRIPTION_STATUS_LABEL[sub.status]} />
          </>
        )}
        <InfoRow label="Tracking no." value={<span className="font-mono tracking-tight">{item.trackingNumber}</span>} />
      </dl>
      {sub && <ScheduleBlock sub={sub} onManage={onManage} />}
      <BookletLinks item={item} onOpenBooklet={onOpenBooklet} />
    </li>
  );
}

export function OrderDetailsScreen({
  order,
  justPlaced,
  onBack,
  onTrack,
  onOpenBooklet,
  onManageSubscription,
}: {
  order: Order;
  justPlaced?: boolean;
  onBack: () => void;
  onTrack: () => void;
  /** Opens a booklet bought in this order. */
  onOpenBooklet?: (id: string) => void;
  /** Opens "My subscriptions" at this order item. */
  onManageSubscription?: (itemId: string) => void;
}) {
  const { customer, address } = order;
  const digitalOnly = order.items.every((i) => i.digital);
  const issued = order.items.flatMap((i) => i.digital?.bookletIds ?? []);
  return (
    <section className="animate-rise @container">
      <BackLink label="My orders" onClick={onBack} />

      {justPlaced && (
        <div role="status" className="card-soft mt-3 flex items-center gap-3 rounded-2xl p-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-primary-foreground">
            <Check className="h-5 w-5" strokeWidth={2.6} />
          </div>
          <div className="min-w-0">
            <p className="text-f-sm font-bold text-foreground">{issued.length ? "Order placed · booklet ready" : "Order placed"}</p>
            <p className="text-f-2xs text-muted-foreground">
              A receipt is on its way to {customer.email}.{" "}
              {issued.length
                ? "Your e-coupons are in your account now and can be used on your next 5 Gallon order."
                : "Every item below has its own tracking."}
            </p>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-f-xl font-extrabold tracking-tight text-foreground">Order #{order.id}</h1>
          <p className="text-f-xs text-muted-foreground">
            Placed {formatDateTime(order.createdAt)}, {order.items.length}{" "}
            {order.items.length === 1 ? "product" : "products"}
          </p>
        </div>
        <StatusChip tone={orderTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</StatusChip>
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 @xl:grid-cols-2">
        <div className="card-soft rounded-2xl p-3.5">
          <SectionTitle Icon={User}>Customer</SectionTitle>
          <dl className="mt-2 space-y-1.5 text-f-xs">
            <InfoRow label="Name" value={customer.name} />
            <InfoRow label="Phone" value={customer.phone} />
            <InfoRow label="Email" value={<span className="break-all">{customer.email}</span>} />
          </dl>
        </div>
        <div className="card-soft rounded-2xl p-3.5">
          <SectionTitle Icon={MapPin}>Address</SectionTitle>
          {digitalOnly ? (
            <p className="mt-2 text-f-xs text-muted-foreground">Nothing to deliver: booklets are issued straight to your account.</p>
          ) : (
            <dl className="mt-2 space-y-1.5 text-f-xs">
              {address.area ? (
                <>
                  {address.label && <InfoRow label="Saved as" value={address.label} />}
                  <InfoRow label="Address" value={formatKuwaitAddress(address)} />
                </>
              ) : (
                <>
                  <InfoRow label="Address" value={address.line} />
                  <InfoRow label="City" value={address.city} />
                  <InfoRow label="State" value={address.state} />
                  <InfoRow label="Pincode" value={address.pincode} />
                </>
              )}
            </dl>
          )}
        </div>
      </div>

      <div className="mt-6">
        <SectionTitle Icon={Package}>Products</SectionTitle>
        <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2.5 @2xl:grid-cols-2">
          {order.items.map((item) => (
            <DetailItem
              key={item.id}
              item={item}
              onOpenBooklet={onOpenBooklet}
              onManage={onManageSubscription ? () => onManageSubscription(item.id) : undefined}
            />
          ))}
        </ul>
      </div>

      <div className="card-soft mt-6 space-y-2 rounded-2xl p-4 text-f-sm">
        <SectionTitle Icon={CreditCard}>Payment</SectionTitle>
        <SumRow label="Method" value={PAYMENT_LABEL[order.payment]} />
        <SumRow label="Subtotal" value={formatPrice(order.pricing.subtotal)} />
        {order.pricing.saving > 0 && (
          <SumRow label="Subscription saving" value={`− ${formatPrice(order.pricing.saving)}`} accent />
        )}
        {order.pricing.bookletDiscount ? (
          <SumRow
            label={`E-coupons (${order.pricing.bookletCoupons?.length ?? 0} × 5 Gallon)`}
            value={`− ${formatPrice(order.pricing.bookletDiscount)}`}
            accent
          />
        ) : null}
        {order.pricing.couponDiscount ? (
          <SumRow label={`Coupon ${order.pricing.couponCode}`} value={`− ${formatPrice(order.pricing.couponDiscount)}`} accent />
        ) : null}
        <SumRow label="Delivery" value={order.pricing.delivery === 0 ? "Free" : formatPrice(order.pricing.delivery)} />
        {order.pricing.pointsDiscount ? (
          <SumRow
            label={`Points redeemed (${order.pricing.pointsRedeemed})`}
            value={`− ${formatPrice(order.pricing.pointsDiscount)}`}
            accent
          />
        ) : null}
        {order.pricing.walletPaid ? (
          <SumRow label="Paid from wallet" value={formatPrice(order.pricing.walletPaid)} />
        ) : null}
        {order.pointsEarned > 0 && <SumRow label="Points earned" value={`+${order.pointsEarned}`} accent />}
        <div className="my-2 h-px bg-border" />
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">Total</span>
          <span className="text-f-lg font-extrabold text-brand">{formatPrice(order.pricing.total)}</span>
        </div>
      </div>

      <button
        onClick={onTrack}
        className="mt-5 w-full rounded-2xl bg-brand py-4 text-f-sm font-bold text-primary-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Track order
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tracking                                                             */
/* ------------------------------------------------------------------ */

function deliverySteps(item: OrderItem): TimelineStep[] {
  const del = item.delivery!;
  const reachedAt = new Map(del.statusHistory.map((h) => [h.status, h.at]));
  const currentIdx = DELIVERY_STEPS.indexOf(del.status);
  return DELIVERY_STEPS.map((s, i) => {
    const at = reachedAt.get(s);
    const state: TimelineStep["state"] =
      i < currentIdx || (i === currentIdx && s === "DELIVERED") ? "done" : i === currentIdx ? "current" : "upcoming";
    let detail = at ? formatDateTime(at) : undefined;
    if (!at && s === "DELIVERED") detail = `Expected ${dayAndDate(del.expectedDate)}`;
    return { key: s, label: DELIVERY_LABEL[s], detail, state };
  });
}

function subscriptionSteps(sub: ItemSubscription): TimelineStep[] {
  const reachedAt = new Map(sub.statusHistory.map((h) => [h.status, h.at]));
  const firstUnreached = SUBSCRIPTION_STEPS.findIndex((s) => !reachedAt.has(s));
  return SUBSCRIPTION_STEPS.map((s, i) => {
    const at = reachedAt.get(s);
    const state: TimelineStep["state"] = at ? "done" : i === firstUnreached ? "current" : "upcoming";
    let label = SUBSCRIPTION_STAGE_LABEL[s];
    let detail: string | undefined = at ? formatDateTime(at) : undefined;
    if (s === "NEXT_DELIVERY") {
      if (at) {
        label = "First delivery made";
      } else {
        detail = `Scheduled ${dayAndDate(sub.firstDeliveryDate)}`;
      }
    }
    if (s === "RENEWED" && !at) detail = `Renews ${sub.frequency.toLowerCase()} after each delivery`;
    if (s === "COMPLETED") {
      if (sub.cancelledAt) {
        label = "Cancelled";
        detail = `On ${formatDate(sub.cancelledAt)}`;
      } else {
        label = at ? "Completed" : "Completed / expires";
        detail = at ? `Ended ${formatDate(sub.endDate)}` : `On ${formatDate(sub.endDate)}`;
      }
    }
    return { key: s, label, detail, state };
  });
}

function Fact({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`min-w-0 rounded-xl bg-secondary/70 px-3 py-2 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-f-2xs text-muted-foreground">{label}</dt>
      <dd className="truncate text-f-xs font-bold text-foreground">{value}</dd>
    </div>
  );
}

function TrackItem({
  item,
  onOpenBooklet,
  onManage,
}: {
  item: OrderItem;
  onOpenBooklet?: ((id: string) => void) | undefined;
  onManage?: (() => void) | undefined;
}) {
  const del = item.delivery;
  const sub = item.subscription;
  return (
    <li className="card-soft min-w-0 rounded-2xl p-3.5 xs:p-4">
      <div className="flex items-center gap-3">
        <ProductThumb productId={item.product.id} name={item.product.name} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-f-sm font-extrabold text-foreground">{item.product.name}</h2>
          <p className="flex items-center gap-1 text-f-2xs text-muted-foreground">
            {item.digital ? (
              <Ticket className="h-3 w-3 shrink-0 text-brand" />
            ) : sub ? (
              <Repeat className="h-3 w-3 shrink-0 text-aqua" />
            ) : (
              <Truck className="h-3 w-3 shrink-0 text-brand" />
            )}
            <span className="truncate">
              {item.digital ? "Digital booklet" : sub ? `${durationText(sub)} subscription` : "One-time purchase"}, qty {item.quantity}
            </span>
          </p>
          <div className="mt-1.5">
            <StatusChip tone={itemTone(item)}>{itemStatusLabel(item)}</StatusChip>
          </div>
        </div>
      </div>

      {item.digital && (
        <div className="bg-aqua-soft mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5">
          <Ticket className="h-5 w-5 shrink-0 text-brand" />
          <div className="min-w-0">
            <p className="text-f-2xs text-muted-foreground">Issued instantly</p>
            <p className="text-f-sm font-extrabold text-brand">{formatDateTime(item.digital.issuedAt)} · nothing to deliver</p>
          </div>
        </div>
      )}
      <BookletLinks item={item} onOpenBooklet={onOpenBooklet} />

      {del && (
        <>
          <div className="bg-aqua-soft mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5">
            <CalendarDays className="h-5 w-5 shrink-0 text-brand" />
            <div className="min-w-0">
              <p className="text-f-2xs text-muted-foreground">
                {del.status === "DELIVERED" ? "Delivered" : "Expected delivery"}
              </p>
              <p className="text-f-sm font-extrabold text-brand">
                {del.status === "DELIVERED"
                  ? formatDateTime(del.statusHistory[del.statusHistory.length - 1]!.at)
                  : dayAndDate(del.expectedDate)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Timeline steps={deliverySteps(item)} label={`Delivery progress for ${item.product.name}`} />
          </div>
        </>
      )}

      {sub && (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-2 @xl:grid-cols-3">
            <Fact label="Plan" value={`${sub.frequency} delivery`} />
            <Fact label="Duration" value={durationText(sub)} />
            <Fact label="Status" value={SUBSCRIPTION_STATUS_LABEL[sub.status]} />
            <Fact label="Start" value={formatDate(sub.startDate)} />
            <Fact label="End" value={formatDate(sub.endDate)} />
            <Fact
              label="Next delivery"
              value={sub.nextDeliveryDate ? relativeDay(sub.nextDeliveryDate) : "None left"}
            />
            <Fact
              label="Deliveries made"
              value={`${sub.deliveriesCompleted} of ${sub.totalDeliveries}`}
              wide
            />
          </dl>
          <ScheduleBlock sub={sub} onManage={onManage} />
          <div className="mt-4">
            <Timeline steps={subscriptionSteps(sub)} label={`Subscription progress for ${item.product.name}`} />
          </div>
        </>
      )}

      <p className="mt-3 border-t border-border pt-2.5 text-f-2xs text-muted-foreground">
        Tracking no. <span className="font-mono font-semibold text-foreground">{item.trackingNumber}</span>
      </p>
    </li>
  );
}

export function TrackOrderScreen({
  order,
  onBack,
  onView,
  onOpenBooklet,
  onManageSubscription,
}: {
  order: Order;
  onBack: () => void;
  onView: () => void;
  onOpenBooklet?: (id: string) => void;
  onManageSubscription?: (itemId: string) => void;
}) {
  return (
    <section className="animate-rise @container">
      <BackLink label="My orders" onClick={onBack} />
      <div className="mt-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-f-xl font-extrabold tracking-tight text-foreground">Track #{order.id}</h1>
          <p className="text-f-xs text-muted-foreground">Placed {formatDate(order.createdAt)}. Each product is tracked on its own.</p>
        </div>
        <StatusChip tone={orderTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</StatusChip>
      </div>

      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 @3xl:grid-cols-2 @3xl:items-start">
        {order.items.map((item) => (
          <TrackItem
            key={item.id}
            item={item}
            onOpenBooklet={onOpenBooklet}
            onManage={onManageSubscription ? () => onManageSubscription(item.id) : undefined}
          />
        ))}
      </ul>

      <button
        onClick={onView}
        className="mt-5 w-full rounded-2xl border border-border bg-background py-3.5 text-f-sm font-bold text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
      >
        View order details
      </button>
    </section>
  );
}
