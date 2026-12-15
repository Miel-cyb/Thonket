'use client';

import {
    X,
    Receipt,
    ClipboardList,
    Package,
    User,
    Building2,
    Hash,
    CreditCard,
    Calendar,
    Truck,
    MapPin,
    Clock,
    CheckCircle2,
    AlertCircle,
    CircleDollarSign,
    ShoppingBag,
} from 'lucide-react';

/* =========================================================
   CONFIG
========================================================= */

const FULFILLMENT_CONFIG = {
    'Not Started': {
        soft: 'bg-slate-100',
        text: 'text-slate-600',
        icon: Clock,
    },
    Queued: {
        soft: 'bg-indigo-50',
        text: 'text-indigo-700',
        icon: Package,
    },
    Processing: {
        soft: 'bg-blue-50',
        text: 'text-blue-700',
        icon: Truck,
    },
    Delivered: {
        soft: 'bg-emerald-50',
        text: 'text-emerald-700',
        icon: CheckCircle2,
    },
    Blocked: {
        soft: 'bg-red-50',
        text: 'text-red-700',
        icon: AlertCircle,
    },
};

const STATUS_CONFIG = {
    Pending: {
        soft: 'bg-amber-50',
        text: 'text-amber-700',
    },
    Approved: {
        soft: 'bg-indigo-50',
        text: 'text-indigo-700',
    },
    Processing: {
        soft: 'bg-blue-50',
        text: 'text-blue-700',
    },
    Completed: {
        soft: 'bg-emerald-50',
        text: 'text-emerald-700',
    },
    Issue: {
        soft: 'bg-red-50',
        text: 'text-red-700',
    },
};

/* =========================================================
   HELPERS
========================================================= */

const toNumber = (value) => {
    if (value == null) return 0;

    if (
        typeof value === 'object' &&
        '$numberDecimal' in value
    ) {
        return Number(value.$numberDecimal) || 0;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : 0;
};

const formatMoney = (value, currency = 'GHS') =>
    new Intl.NumberFormat('en-GH', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(toNumber(value));

const formatNumber = (value) =>
    new Intl.NumberFormat('en-GH').format(
        toNumber(value)
    );

const getDate = (value) => {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;
};

const formatDateTime = (value) => {
    const date = getDate(value);

    if (!date) {
        return value ? String(value) : '—';
    }

    return date.toLocaleString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getFulfillmentConfig = (status) =>
    FULFILLMENT_CONFIG[status] ||
    FULFILLMENT_CONFIG['Not Started'];

const getStatusConfig = (status) =>
    STATUS_CONFIG[status] ||
    STATUS_CONFIG.Pending;

/* =========================================================
   SMALL COMPONENTS
========================================================= */

function StatusBadge({ status }) {
    const config = getStatusConfig(status);

    return (
        <span
            className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-bold ${config.soft} ${config.text}`}
        >
            {status}
        </span>
    );
}

function SectionHeader({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                    {title}
                </h3>

                {description && (
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function DetailRow({
    label,
    value,
    icon: Icon,
    mono = false,
}) {
    return (
        <div className="flex items-start justify-between gap-6 border-b border-slate-100 py-3 last:border-0">
            <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
                {Icon && (
                    <Icon
                        size={15}
                        className="shrink-0 text-slate-400"
                    />
                )}

                <span>{label}</span>
            </div>

            <span
                className={`max-w-[62%] break-all text-right text-sm font-semibold text-slate-800 ${mono ? 'font-mono text-xs' : ''
                    }`}
            >
                {value ?? '—'}
            </span>
        </div>
    );
}

function Panel({ children, className = '' }) {
    return (
        <section
            className={`rounded-2xl border border-slate-200 bg-white p-5 ${className}`}
        >
            {children}
        </section>
    );
}

/* =========================================================
   OVERVIEW
========================================================= */

function OverviewCard({ order }) {
    const items = [
        {
            label: 'Customer',
            value: order.customer,
            icon:
                order.customerType === 'BUSINESS'
                    ? Building2
                    : User,
        },
        {
            label: 'Branch',
            value: order.branchId,
            icon: Building2,
        },
        {
            label: 'Payment',
            value: order.paymentType,
            icon: CreditCard,
        },
        {
            label: 'Fulfillment',
            value: order.fulfillmentStatus,
            icon: Truck,
        },
    ];

    return (
        <div className="grid grid-cols-2 divide-x divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-4">
            {items.map(
                ({ label, value, icon: Icon }) => (
                    <div
                        key={label}
                        className="min-w-0 p-4"
                    >
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                            <Icon size={14} />
                            <span>{label}</span>
                        </div>

                        <p className="mt-2 truncate text-sm font-bold text-slate-800">
                            {value || '—'}
                        </p>
                    </div>
                )
            )}
        </div>
    );
}

/* =========================================================
   ITEMS
========================================================= */

function PurchaseItems({ order }) {
    const items = Array.isArray(order.rawItems)
        ? order.rawItems
        : [];

    return (
        <Panel className="overflow-hidden p-0">
            <div className="p-5 pb-4">
                <SectionHeader
                    icon={ShoppingBag}
                    title="Order Items"
                    description={`${formatNumber(
                        order.totalQuantity
                    )} units across ${items.length} ${items.length === 1
                        ? 'line item'
                        : 'line items'
                        }`}
                />
            </div>

            {items.length ? (
                <div className="border-t border-slate-100">
                    <div className="grid grid-cols-[minmax(260px,1fr)_110px_130px_130px_150px] items-center gap-4 bg-slate-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <span>Product</span>
                        <span>Quantity</span>
                        <span className="text-right">
                            Unit Price
                        </span>
                        <span className="text-right">
                            Discount
                        </span>
                        <span className="text-right">
                            Line Total
                        </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {items.map((item, index) => (
                            <PurchaseItem
                                key={`${item?.productVariantId || item?.productId || 'item'}-${index}`}
                                item={item}
                                currency={order.currency}
                            />
                        ))}
                    </div>
                </div>
            ) : (
                <div className="border-t border-slate-100 px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50">
                        <Package
                            size={22}
                            className="text-slate-300"
                        />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-600">
                        No items found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        This purchase does not contain
                        any line items.
                    </p>
                </div>
            )}
        </Panel>
    );
}

function PurchaseItem({ item, currency }) {
    const quantity = toNumber(item?.quantity);
    const price = toNumber(item?.price);
    const lineTotal = toNumber(item?.lineTotal);

    const calculatedDiscount = Math.max(
        0,
        quantity * price - lineTotal
    );

    const appliedDiscount = toNumber(
        item?.appliedDiscount?.discountValue
    );

    const discount =
        appliedDiscount > 0
            ? appliedDiscount
            : calculatedDiscount;

    return (
        <div className="grid grid-cols-[minmax(260px,1fr)_110px_130px_130px_150px] items-center gap-4 px-5 py-4 transition hover:bg-slate-50/70">
            <div className="min-w-0">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Package size={17} />
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                            {item?.productName || 'Unnamed Product'}
                        </p>

                        <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-slate-400">
                            <span className="shrink-0 font-mono">
                                {item?.sku || 'No SKU'}
                            </span>

                            {item?.productVariantId && (
                                <>
                                    <span className="shrink-0 text-slate-300">
                                        •
                                    </span>

                                    <span className="truncate">
                                        Variant {item.productVariantId}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div>
                <span className="inline-flex min-w-[54px] items-center justify-center rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
                    {formatNumber(quantity)}
                </span>
            </div>

            <div className="text-right">
                <p className="text-sm font-semibold text-slate-700">
                    {formatMoney(price, currency)}
                </p>
            </div>

            <div className="text-right">
                {discount > 0 ? (
                    <span className="text-sm font-semibold text-emerald-600">
                        - {formatMoney(discount, currency)}
                    </span>
                ) : (
                    <span className="text-sm text-slate-400">
                        —
                    </span>
                )}
            </div>

            <div className="text-right">
                <p className="text-sm font-bold text-slate-900">
                    {formatMoney(lineTotal, currency)}
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   PURCHASE INFORMATION
========================================================= */

function PurchaseInformation({ order }) {
    const rows = [
        ['Purchase Code', order.id, Hash, true],
        ['Customer Type', order.customerType, User],
        ['Customer ID', order.customerId, Hash, true],
        ['Sales Agent', order.salesAgentId, User, true],
        ['Source', order.source, ClipboardList],
        ['Payment Type', order.paymentType, CreditCard],
        [
            'Requested',
            formatDateTime(order.requestedAt),
            Calendar,
        ],
        [
            'Organization',
            order.organizationId,
            Building2,
            true,
        ],
    ];

    return (
        <Panel>
            <SectionHeader
                icon={ClipboardList}
                title="Purchase Information"
                description="Core information associated with this purchase"
            />

            <div className="grid gap-x-8 md:grid-cols-2">
                {rows.map(
                    ([
                        label,
                        value,
                        Icon,
                        mono,
                    ]) => (
                        <DetailRow
                            key={label}
                            label={label}
                            value={value}
                            icon={Icon}
                            mono={mono}
                        />
                    )
                )}
            </div>
        </Panel>
    );
}

/* =========================================================
   FULFILLMENT INFORMATION
========================================================= */

function FulfillmentCard({ order }) {
    const config = getFulfillmentConfig(
        order.fulfillmentStatus
    );

    const Icon = config.icon;
    const coordinates =
        order.coordinates?.coordinates;

    return (
        <Panel>
            <SectionHeader
                icon={Truck}
                title="Fulfillment Information"
                description="Current delivery and fulfillment details"
            />

            <div
                className={`mb-4 flex items-center gap-3 rounded-xl px-4 py-3 ${config.soft} ${config.text}`}
            >
                <Icon size={18} />

                <div className="min-w-0">
                    <p className="text-sm font-bold">
                        {order.fulfillmentStatus}
                    </p>

                    <p className="mt-0.5 text-xs opacity-70">
                        Current fulfillment state
                    </p>
                </div>
            </div>

            <div className="grid gap-x-8 md:grid-cols-2">
                <DetailRow
                    label="Branch"
                    value={order.branchId}
                    icon={Building2}
                    mono
                />

                {Array.isArray(coordinates) &&
                    coordinates.length >= 2 && (
                        <DetailRow
                            label="Coordinates"
                            value={`${coordinates[1]}, ${coordinates[0]}`}
                            icon={MapPin}
                            mono
                        />
                    )}
            </div>
        </Panel>
    );
}

/* =========================================================
   TOTAL
========================================================= */

function TotalCard({ order }) {
    const totals = [
        ['Subtotal', order.subtotalAmount],
        [
            'Discount',
            order.discountAmount,
            true,
        ],
        ['Tax', order.taxAmount],
        ['Processing', order.processingAmount],
    ];

    return (
        <section className="overflow-hidden rounded-2xl bg-slate-900 text-white shadow-sm">
            <div className="p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <CircleDollarSign size={15} />
                    <span>Total Amount</span>
                </div>

                <p className="mt-3 text-3xl font-bold tracking-tight">
                    {formatMoney(
                        order.totalAmount,
                        order.currency
                    )}
                </p>
            </div>

            <div className="space-y-3 border-t border-white/10 bg-white/[0.03] px-5 py-4">
                {totals.map(
                    ([label, value, negative]) => (
                        <div
                            key={label}
                            className="flex items-center justify-between gap-4 text-sm"
                        >
                            <span className="text-slate-400">
                                {label}
                            </span>

                            <span
                                className={
                                    negative
                                        ? 'font-semibold text-emerald-400'
                                        : 'font-semibold text-white'
                                }
                            >
                                {negative ? '- ' : ''}
                                {formatMoney(
                                    value,
                                    order.currency
                                )}
                            </span>
                        </div>
                    )
                )}
            </div>
        </section>
    );
}

/* =========================================================
   PAYMENT
========================================================= */

function PaymentCard({ order }) {
    return (
        <Panel>
            <SectionHeader
                icon={CreditCard}
                title="Payment"
            />

            <DetailRow
                label="Method"
                value={order.paymentType}
            />

            <DetailRow
                label="Status"
                value={order.paymentStatus}
            />

            <DetailRow
                label="Amount Paid"
                value={formatMoney(
                    order.amountPaid,
                    order.currency
                )}
            />

            <DetailRow
                label="Amount Due"
                value={formatMoney(
                    order.amountDue,
                    order.currency
                )}
            />
        </Panel>
    );
}

/* =========================================================
   CREDIT
========================================================= */

function CreditPanel({ order }) {
    return (
        <Panel>
            <SectionHeader
                icon={CreditCard}
                title="Credit"
            />

            <DetailRow
                label="Status"
                value={
                    order?.purchaseState?.credit
                        ?.status || '—'
                }
            />

            <DetailRow
                label="Approved Amount"
                value={formatMoney(
                    order.approvedAmount,
                    order.currency
                )}
            />
        </Panel>
    );
}

/* =========================================================
   MODAL
========================================================= */

export default function OrderDetailsModal({
    order,
    onClose,
}) {
    if (!order) return null;

    const status = order.status || 'Pending';

    console.log('this is the order data in the overview card', order);

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (
                    event.target ===
                    event.currentTarget
                ) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[94vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-[1.5rem] bg-slate-50 shadow-2xl">

                {/* HEADER */}
                <header className="shrink-0 border-b border-slate-200 bg-white px-6 py-5">
                    <div className="flex items-center justify-between gap-6">
                        <div className="flex min-w-0 items-center gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                                <Receipt size={20} />
                            </div>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="truncate font-mono text-lg font-bold text-slate-900">
                                        {order.id}
                                    </h2>

                                    <StatusBadge
                                        status={status}
                                    />
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                    <span>
                                        Purchase request
                                    </span>

                                    <span className="text-slate-300">
                                        •
                                    </span>

                                    <span>
                                        Created{' '}
                                        {formatDateTime(
                                            order.createdAt ||
                                            order.date
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="shrink-0 rounded-xl p-2.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Close order details"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </header>

                {/* CONTENT */}
                <main className="min-h-0 flex-1 overflow-y-auto">
                    <div className="space-y-6 p-5 md:p-6">

                        {/* OVERVIEW */}
                        <OverviewCard order={order} />

                        {/* MAIN GRID */}
                        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">

                            {/* LEFT */}
                            <div className="min-w-0 space-y-6">
                                <PurchaseItems
                                    order={order}
                                />

                                <PurchaseInformation
                                    order={order}
                                />

                                <FulfillmentCard
                                    order={order}
                                />
                            </div>

                            {/* RIGHT */}
                            <aside className="space-y-6">
                                <TotalCard
                                    order={order}
                                />

                                <PaymentCard
                                    order={order}
                                />

                                <CreditPanel
                                    order={order}
                                />
                            </aside>
                        </div>
                    </div>
                </main>

                {/* FOOTER */}
                <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-white px-6 py-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Package size={14} />

                        <span>
                            {order.items}{' '}
                            {order.items === 1
                                ? 'line item'
                                : 'line items'}
                        </span>

                        <span className="text-slate-300">
                            •
                        </span>

                        <span>
                            {formatNumber(
                                order.totalQuantity
                            )}{' '}
                            total units
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-600"
                    >
                        Close
                    </button>
                </footer>
            </div>
        </div>
    );
}