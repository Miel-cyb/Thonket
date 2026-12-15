'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Search,
    Filter,
    MoreHorizontal,
    CheckCircle2,
    AlertCircle,
    Package,
    Truck,
    Layers,
    Calendar,
    X,
    Clock,
    ClipboardList,
} from 'lucide-react';

import OrderDetailsModal from './OrderDetailsModal';

const STATUS = {
    All: {
        soft: 'bg-slate-100',
        text: 'text-slate-700',
        accent: 'bg-slate-400',
        icon: Package,
    },
    Pending: {
        soft: 'bg-amber-50',
        text: 'text-amber-700',
        accent: 'bg-amber-500',
        icon: Clock,
    },
    Approved: {
        soft: 'bg-indigo-50',
        text: 'text-indigo-700',
        accent: 'bg-indigo-500',
        icon: CheckCircle2,
    },
    Processing: {
        soft: 'bg-blue-50',
        text: 'text-blue-700',
        accent: 'bg-blue-500',
        icon: Truck,
    },
    Completed: {
        soft: 'bg-emerald-50',
        text: 'text-emerald-700',
        accent: 'bg-emerald-500',
        icon: CheckCircle2,
    },
    Issue: {
        soft: 'bg-red-50',
        text: 'text-red-700',
        accent: 'bg-red-500',
        icon: AlertCircle,
    },
};

const FULFILLMENT = {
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

const PRIORITY = {
    Critical: 'bg-red-500',
    High: 'bg-orange-500',
    Medium: 'bg-amber-500',
    Normal: 'bg-slate-400',
};

const TABS = Object.keys(STATUS);

const DATE_RANGES = [
    ['all', 'All Time'],
    ['today', 'Today'],
    ['week', 'Past 7 Days'],
];

const toNumber = (value) => {
    if (value == null) return 0;

    if (typeof value === 'object' && '$numberDecimal' in value) {
        return Number(value.$numberDecimal) || 0;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

const getDate = (value) => {
    if (!value) return null;

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const getInputDate = (value, end = false) => {
    if (!value) return null;

    const [year, month, day] = value.split('-').map(Number);

    return new Date(
        year,
        month - 1,
        day,
        end ? 23 : 0,
        end ? 59 : 0,
        end ? 59 : 0,
        end ? 999 : 0
    );
};

const formatDate = (value) => {
    const date = getDate(value);

    return date
        ? date.toLocaleDateString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
        : value
            ? String(value)
            : '—';
};

const formatNumber = (value) =>
    new Intl.NumberFormat('en-GH').format(toNumber(value));

const initials = (name = '') =>
    String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase() || '?';

const normalize = (value, fallback, map) =>
    map[String(value || '').trim().toUpperCase()] || fallback;

const normalizePriority = (value) =>
({
    CRITICAL: 'Critical',
    HIGH: 'High',
    MEDIUM: 'Medium',
    NORMAL: 'Normal',
}[String(value || '').trim().toUpperCase()] || 'Normal');

const normalizeOrder = (order) => {
    const items = Array.isArray(order?.items) ? order.items : [];

    const customer =
        order?.customer?.name ||
        order?.customer?.businessName ||
        order?.customer?.companyName ||
        order?.customerName ||
        order?.customerId ||
        'Unknown Customer';

    return {
        ...order,

        id: order?.purchaseCode || order?._id || '—',

        customer,

        customerType:
            String(order?.customerType || '')
                .trim()
                .toUpperCase() || '—',

        priority: normalizePriority(order?.priority),

        status: normalize(
            order?.purchaseState?.lifecycle?.status,
            'Pending',
            {
                PENDING: 'Pending',
                APPROVED: 'Approved',
                PROCESSING: 'Processing',
                COMPLETED: 'Completed',
                ISSUE: 'Issue',
                FAILED: 'Issue',
                CANCELLED: 'Issue',
                CANCELED: 'Issue',
            }
        ),

        paymentStatus: normalize(
            order?.purchaseState?.payment?.status,
            'Pending',
            {
                PENDING: 'Pending',
                PAID: 'Paid',
                PARTIAL: 'Partial',
                FAILED: 'Failed',
                REFUNDED: 'Refunded',
            }
        ),

        fulfillmentStatus: normalize(
            order?.purchaseState?.fulfillment?.status,
            'Not Started',
            {
                NOT_READY: 'Not Started',
                NOT_STARTED: 'Not Started',
                QUEUED: 'Queued',
                PROCESSING: 'Processing',
                DELIVERED: 'Delivered',
                COMPLETED: 'Delivered',
                BLOCKED: 'Blocked',
            }
        ),

        date:
            order?.requestedAt ||
            order?.createdAt ||
            order?.updatedAt,

        rawItems: items,
        items: items.length,

        totalQuantity: items.reduce(
            (sum, item) => sum + toNumber(item?.quantity),
            0
        ),

        totalAmount: toNumber(order?.totalAmount),
        subtotalAmount: toNumber(order?.subtotalAmount),
        taxAmount: toNumber(order?.taxAmount),
        discountAmount: toNumber(order?.discountAmount),
        processingAmount: toNumber(order?.processingAmount),

        currency: order?.currency || 'GHS',

        amountPaid: toNumber(
            order?.purchaseState?.payment?.amountPaid
        ),

        amountDue: toNumber(
            order?.purchaseState?.payment?.amountDue
        ),

        approvedAmount: toNumber(
            order?.purchaseState?.credit?.approvedAmount
        ),
    };
};

function StatusBadge({ status }) {
    const config = STATUS[status] || STATUS.Pending;
    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${config.soft} ${config.text}`}
        >
            <Icon size={14} />
            {status}
        </span>
    );
}

function FulfillmentBadge({ status }) {
    const config =
        FULFILLMENT[status] || FULFILLMENT['Not Started'];

    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${config.soft} ${config.text}`}
        >
            <Icon size={14} />
            {status}
        </span>
    );
}

function FilterMenu({
    range,
    setRange,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    onClose,
}) {
    return (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,.25)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">
                        Date range
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-400">
                        Refine the order view
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Close filters"
                >
                    <X size={17} />
                </button>
            </div>

            <div className="p-4">
                <div className="space-y-1">
                    {DATE_RANGES.map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => {
                                setRange(value);

                                if (value !== 'custom') {
                                    setStartDate('');
                                    setEndDate('');
                                }

                                onClose();
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${range === value
                                    ? 'bg-purple-50 text-purple-700'
                                    : 'text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            <span>{label}</span>

                            {range === value && (
                                <CheckCircle2 size={15} />
                            )}
                        </button>
                    ))}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Custom range
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                        <label className="text-xs font-semibold text-slate-500">
                            From

                            <input
                                type="date"
                                value={startDate}
                                max={endDate || undefined}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setRange('custom');
                                }}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10"
                            />
                        </label>

                        <label className="text-xs font-semibold text-slate-500">
                            To

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setRange('custom');
                                }}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10"
                            />
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}

function OrderRow({ order, onOpen, onMoreActions }) {
    const priority =
        PRIORITY[order.priority] || PRIORITY.Normal;

    const status = STATUS[order.status] || STATUS.Pending;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onOpen(order)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpen(order);
                }
            }}
            className="group relative grid cursor-pointer grid-cols-[170px_minmax(250px,1.5fr)_100px_minmax(170px,1fr)_150px_60px] items-center px-8 py-5 outline-none transition hover:bg-slate-50/70 focus:bg-slate-50/70"
            aria-label={`Open order ${order.id}`}
        >
            <div className="min-w-0 pr-4">
                <p className="font-mono text-[15px] font-bold text-slate-900">
                    {order.id}
                </p>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={12} />
                    <span>{formatDate(order.date)}</span>
                </div>
            </div>

            <div className="flex min-w-0 items-center gap-3 pr-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-sm font-bold text-purple-700 ring-1 ring-purple-100">
                    {initials(order.customer)}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-slate-800">
                        {order.customer}
                    </p>

                    <div className="mt-1.5 flex min-w-0 items-center gap-2">
                        <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${priority}`}
                        />

                        <span className="text-xs text-slate-400">
                            {order.priority}
                        </span>

                        <span className="text-slate-300">•</span>

                        <span className="truncate text-xs font-semibold text-slate-500">
                            {order.paymentStatus}
                        </span>
                    </div>
                </div>
            </div>

            <div>
                <p className="text-[15px] font-bold text-slate-800">
                    {order.items}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                    {order.items === 1 ? 'line' : 'lines'} •{' '}
                    {formatNumber(order.totalQuantity)} units
                </p>
            </div>

            <div>
                <FulfillmentBadge status={order.fulfillmentStatus} />
            </div>

            <div>
                <StatusBadge status={order.status} />
            </div>

            <div className="flex justify-end">
                {onMoreActions && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onMoreActions(order);
                        }}
                        className="rounded-xl p-2.5 text-slate-300 transition hover:bg-white hover:text-slate-700 hover:shadow-sm"
                        aria-label={`More actions for ${order.id}`}
                        title="More actions"
                    >
                        <MoreHorizontal size={18} />
                    </button>
                )}
            </div>

            <div
                className={`absolute bottom-2 left-0 top-2 w-1 rounded-r-full ${status.accent} opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100`}
            />
        </div>
    );
}

function EmptyState({ onClear, hasFilters }) {
    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 ring-1 ring-slate-100">
                <Layers size={27} className="text-slate-300" />
            </div>

            <h3 className="mt-5 text-base font-bold text-slate-800">
                {hasFilters ? 'No matching orders' : 'No orders yet'}
            </h3>

            <p className="mt-1.5 text-sm text-slate-400">
                {hasFilters
                    ? 'Try changing your search or filters.'
                    : 'Orders will appear here when they are created.'}
            </p>

            {hasFilters && (
                <button
                    type="button"
                    onClick={onClear}
                    className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-600"
                >
                    Clear filters
                </button>
            )}
        </div>
    );
}

export default function OrderPipeline({
    orders: ordersData = [],
    onViewOrder,
    onMoreActions,
}) {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [range, setRange] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const filterRef = useRef(null);

    const orders = useMemo(
        () =>
            Array.isArray(ordersData)
                ? ordersData.map(normalizeOrder)
                : [],
        [ordersData]
    );

    useEffect(() => {
        const close = (e) => {
            if (
                e.type === 'mousedown' &&
                !filterRef.current?.contains(e.target)
            ) {
                setFilterOpen(false);
            }

            if (e.type === 'keydown' && e.key === 'Escape') {
                setFilterOpen(false);
                setSelectedOrder(null);
            }
        };

        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', close);

        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', close);
        };
    }, []);

    useEffect(() => {
        if (!selectedOrder) return;

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previous;
        };
    }, [selectedOrder]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        const now = new Date();
        const today = new Date(now);

        today.setHours(23, 59, 59, 999);

        const weekStart = new Date(today);
        weekStart.setHours(0, 0, 0, 0);
        weekStart.setDate(weekStart.getDate() - 6);

        const start = getInputDate(startDate);
        const end = getInputDate(endDate, true);

        return orders.filter((order) => {
            const text = [
                order.id,
                order.customer,
                order.customerId,
                order.branchId,
                order.salesAgentId,
                order.status,
                order.fulfillmentStatus,
                order.paymentStatus,
                ...(order.rawItems || []).flatMap((item) => [
                    item?.productName,
                    item?.sku,
                ]),
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            if (query && !text.includes(query)) {
                return false;
            }

            const date = getDate(order.date);

            if (!date) {
                return range === 'all';
            }

            if (
                range === 'today' &&
                (date.getFullYear() !== today.getFullYear() ||
                    date.getMonth() !== today.getMonth() ||
                    date.getDate() !== today.getDate())
            ) {
                return false;
            }

            if (
                range === 'week' &&
                (date < weekStart || date > today)
            ) {
                return false;
            }

            if (
                range === 'custom' &&
                ((start && date < start) ||
                    (end && date > end))
            ) {
                return false;
            }

            return true;
        });
    }, [orders, search, range, startDate, endDate]);

    const counts = useMemo(() => {
        const result = Object.fromEntries(
            TABS.map((tab) => [tab, 0])
        );

        result.All = filtered.length;

        filtered.forEach((order) => {
            if (result[order.status] !== undefined) {
                result[order.status]++;
            }
        });

        return result;
    }, [filtered]);

    const visibleOrders =
        activeTab === 'All'
            ? filtered
            : filtered.filter(
                (order) => order.status === activeTab
            );

    const rangeLabel =
        range === 'today'
            ? 'Today'
            : range === 'week'
                ? 'Past 7 Days'
                : range === 'custom'
                    ? `${startDate ? formatDate(startDate) : 'Any'} – ${endDate ? formatDate(endDate) : 'Any'
                    }`
                    : 'All Time';

    const hasFilters =
        Boolean(search) ||
        activeTab !== 'All' ||
        range !== 'all' ||
        Boolean(startDate) ||
        Boolean(endDate);

    const clearFilters = () => {
        setSearch('');
        setActiveTab('All');
        setRange('all');
        setStartDate('');
        setEndDate('');
    };

    const openOrder = (order) => {
        setSelectedOrder(order);
        onViewOrder?.(order);
    };

    return (
        <>
            <div className="mx-auto flex min-h-[720px] w-full max-w-[1440px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_20px_60px_-30px_rgba(15,23,42,.25)]">
                <header className="shrink-0 bg-white">
                    <div className="px-6 pb-0 pt-7 md:px-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                                    <ClipboardList size={21} />
                                </div>

                                <div>
                                    <div className="flex items-center gap-2.5">
                                        <h1 className="text-[22px] font-bold tracking-tight text-slate-900">
                                            Order Pipeline
                                        </h1>

                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">
                                            {orders.length}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Track orders and fulfillment progress
                                    </p>
                                </div>
                            </div>

                            <div className="flex w-full gap-2.5 lg:w-auto">
                                <div className="relative flex-1 lg:w-[350px]">
                                    <Search
                                        size={18}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Search orders or customers..."
                                        aria-label="Search orders or customers"
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10"
                                    />

                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch('')}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                            aria-label="Clear search"
                                        >
                                            <X size={15} />
                                        </button>
                                    )}
                                </div>

                                <div ref={filterRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFilterOpen((open) => !open)
                                        }
                                        aria-expanded={filterOpen}
                                        aria-haspopup="menu"
                                        className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold transition ${filterOpen || range !== 'all'
                                                ? 'border-purple-200 bg-purple-50 text-purple-700'
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        <Filter size={16} />

                                        <span className="hidden sm:block">
                                            Filter
                                        </span>

                                        {range !== 'all' && (
                                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-purple-600 px-1 text-[10px] font-bold text-white">
                                                1
                                            </span>
                                        )}
                                    </button>

                                    {filterOpen && (
                                        <FilterMenu
                                            range={range}
                                            setRange={setRange}
                                            startDate={startDate}
                                            setStartDate={setStartDate}
                                            endDate={endDate}
                                            setEndDate={setEndDate}
                                            onClose={() =>
                                                setFilterOpen(false)
                                            }
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        <nav className="mt-6 flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {TABS.map((tab) => {
                                const config = STATUS[tab];
                                const Icon = config.icon;
                                const active = activeTab === tab;

                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setActiveTab(tab)}
                                        className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${active
                                                ? `${config.text} border-current`
                                                : 'border-transparent text-slate-400 hover:text-slate-700'
                                            }`}
                                    >
                                        <Icon size={16} />

                                        <span>{tab}</span>

                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active
                                                    ? 'bg-slate-100'
                                                    : 'bg-slate-50 text-slate-400'
                                                }`}
                                        >
                                            {counts[tab]}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex min-h-[50px] items-center justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-3 md:px-8">
                        <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-500">
                            <Calendar
                                size={15}
                                className="shrink-0 text-slate-400"
                            />

                            <span className="truncate">
                                {rangeLabel}
                            </span>

                            {activeTab !== 'All' && (
                                <>
                                    <span className="text-slate-300">•</span>

                                    <strong className="text-slate-800">
                                        {activeTab}
                                    </strong>
                                </>
                            )}
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                            {hasFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="hidden text-xs font-bold text-slate-400 transition hover:text-purple-600 sm:block"
                                >
                                    Clear
                                </button>
                            )}

                            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                                {visibleOrders.length}{' '}
                                {visibleOrders.length === 1
                                    ? 'order'
                                    : 'orders'}
                            </span>
                        </div>
                    </div>
                </header>

                <div className="min-h-0 flex-1 overflow-auto">
                    <div className="min-w-[1050px]">
                        <div className="sticky top-0 z-10 grid grid-cols-[170px_minmax(250px,1.5fr)_100px_minmax(170px,1fr)_150px_60px] items-center border-b border-slate-200 bg-white/95 px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 backdrop-blur">
                            <div>Order</div>
                            <div>Customer</div>
                            <div>Items</div>
                            <div>Fulfillment</div>
                            <div>Status</div>
                            <div />
                        </div>

                        {visibleOrders.length ? (
                            <div className="divide-y divide-slate-100">
                                {visibleOrders.map((order) => (
                                    <OrderRow
                                        key={order._id || order.id}
                                        order={order}
                                        onOpen={openOrder}
                                        onMoreActions={onMoreActions}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                onClear={clearFilters}
                                hasFilters={hasFilters}
                            />
                        )}
                    </div>
                </div>

                <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 md:px-8">
                    <span className="text-xs font-medium text-slate-400">
                        Showing{' '}
                        <strong className="font-bold text-slate-700">
                            {visibleOrders.length}
                        </strong>{' '}
                        of{' '}
                        <strong className="font-bold text-slate-700">
                            {filtered.length}
                        </strong>{' '}
                        matching orders
                    </span>

                    <span className="hidden text-xs font-medium text-slate-300 sm:block">
                        Order Pipeline
                    </span>
                </footer>
            </div>

            <OrderDetailsModal
                order={selectedOrder}
                onClose={() => setSelectedOrder(null)}
            />
        </>
    );
}