'use client';

import { useMemo, useState } from 'react';
import CustomerCard from './CustomerCard';

import {
    Layers,
    Search,
    ChevronLeft,
    ChevronRight,
    X,
    User,
    Building2,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    MessageCircle,
    CalendarDays,
    Users,
    CheckCircle2,
    XCircle,
    ArrowLeft,
} from 'lucide-react';

const PAGE_SIZE = 12;

const FILTERS = [
    { label: 'All', value: 'All' },
    { label: 'Individual', value: 'INDIVIDUAL' },
    { label: 'Business', value: 'BUSINESS' },
];

const id = (c) => c?.id || c?._id || '';
const name = (c) => c?.name || 'Unknown Customer';
const code = (c) => c?.customerCode || '—';
const type = (c) => String(c?.type || '').toUpperCase();
const phone = (c) => c?.contactInfo?.phone || '—';
const email = (c) => c?.contactInfo?.email || '—';
const status = (c) => String(c?.status || 'UNKNOWN').toUpperCase();

const label = (value) =>
    value
        ? String(value)
            .toLowerCase()
            .split('_')
            .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
            .join(' ')
        : '—';

const date = (value, time = false) => {
    if (!value) return '—';

    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';

    return d.toLocaleString('en-GH', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(time && {
            hour: '2-digit',
            minute: '2-digit',
        }),
    });
};

const money = (value) =>
    `GH₵ ${Number(value || 0).toLocaleString('en-GH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

function InfoCard({ icon: Icon, title, subtitle, children, className = '' }) {
    return (
        <section
            className={`rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm ${className}`}
        >
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-indigo-600">
                    <Icon size={18} />
                </div>

                <div>
                    <h3 className="text-sm font-black text-slate-900">
                        {title}
                    </h3>

                    {subtitle && (
                        <p className="text-xs text-slate-400">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {children}
        </section>
    );
}

function CustomerDetails({ customer, onBack }) {
    const business = type(customer) === 'BUSINESS';
    const active = status(customer) === 'ACTIVE';
    const contact = customer?.contactInfo || {};
    const communication = customer?.communicationPreferences || {};
    const assignment = customer?.salesAssignment || {};
    const branches = Array.isArray(customer?.branches)
        ? customer.branches
        : [];

    return (
        <div className="flex h-full min-h-0 flex-col gap-5">
            <div className="shrink-0 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-7">
                <div className="flex items-start gap-4">
                    <button
                        type="button"
                        onClick={onBack}
                        className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-indigo-400">
                        {business ? (
                            <Building2 size={23} />
                        ) : (
                            <User size={23} />
                        )}
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-xl font-black text-slate-900">
                                {name(customer)}
                            </h2>

                            <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${active
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                    }`}
                            >
                                {status(customer)}
                            </span>
                        </div>

                        <div className="mt-1 flex items-center gap-3 text-xs font-semibold text-slate-400">
                            <span>{code(customer)}</span>
                            <span className="h-1 w-1 rounded-full bg-slate-300" />
                            <span>
                                {business
                                    ? 'Business Customer'
                                    : 'Individual Customer'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                    <InfoCard
                        icon={Phone}
                        title="Contact Information"
                        subtitle="Customer contact details"
                    >
                        <div className="mt-6 space-y-4">
                            <div className="flex gap-3">
                                <Phone
                                    size={16}
                                    className="mt-0.5 text-slate-400"
                                />

                                <div>
                                    <p className="text-[10px] font-bold uppercase text-slate-400">
                                        Phone
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-slate-800">
                                        {contact.phone || '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Mail
                                    size={16}
                                    className="mt-0.5 text-slate-400"
                                />

                                <div>
                                    <p className="text-[10px] font-bold uppercase text-slate-400">
                                        Email
                                    </p>

                                    <p className="mt-1 break-all text-sm font-bold text-slate-800">
                                        {contact.email || '—'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </InfoCard>

                    <InfoCard
                        icon={CreditCard}
                        title="Account & Payment"
                        subtitle="Credit and payment settings"
                    >
                        <div className="mt-6 grid grid-cols-2 gap-4">
                            {[
                                [
                                    'Payment Terms',
                                    label(customer.paymentTerms),
                                ],
                                [
                                    'Credit Eligible',
                                    customer.creditEligible ? 'Yes' : 'No',
                                ],
                                ['Credit Limit', money(customer.creditLimit)],
                                ['Credit Used', money(customer.creditUsed)],
                            ].map(([title, value]) => (
                                <div
                                    key={title}
                                    className="rounded-xl bg-slate-50 p-3"
                                >
                                    <p className="text-[10px] font-bold uppercase text-slate-400">
                                        {title}
                                    </p>

                                    <p className="mt-1 text-sm font-black text-slate-800">
                                        {title === 'Credit Eligible' ? (
                                            <span className="flex items-center gap-1.5">
                                                {customer.creditEligible ? (
                                                    <CheckCircle2
                                                        size={15}
                                                        className="text-emerald-500"
                                                    />
                                                ) : (
                                                    <XCircle
                                                        size={15}
                                                        className="text-slate-400"
                                                    />
                                                )}

                                                {value}
                                            </span>
                                        ) : (
                                            value
                                        )}
                                    </p>
                                </div>
                            ))}

                            <div className="col-span-2 rounded-xl bg-indigo-50 p-3">
                                <p className="text-[10px] font-bold uppercase text-indigo-400">
                                    Available Credit
                                </p>

                                <p className="mt-1 text-lg font-black text-indigo-700">
                                    {money(customer.availableCredit)}
                                </p>
                            </div>
                        </div>
                    </InfoCard>

                    <InfoCard
                        icon={MessageCircle}
                        title="Communication"
                        subtitle="Communication preferences"
                    >
                        <div className="mt-6 space-y-4">
                            <div className="rounded-xl bg-slate-50 p-3">
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Preferred Channel
                                </p>

                                <p className="mt-1 text-sm font-black text-slate-800">
                                    {label(communication.channel)}
                                </p>
                            </div>

                            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                                <span className="text-xs font-bold text-slate-600">
                                    Automated Notifications
                                </span>

                                <span
                                    className={`flex items-center gap-1 text-xs font-black ${communication.allowAutomatedNotifications
                                        ? 'text-emerald-600'
                                        : 'text-slate-400'
                                        }`}
                                >
                                    {communication.allowAutomatedNotifications ? (
                                        <CheckCircle2 size={14} />
                                    ) : (
                                        <XCircle size={14} />
                                    )}

                                    {communication.allowAutomatedNotifications
                                        ? 'Enabled'
                                        : 'Disabled'}
                                </span>
                            </div>
                        </div>
                    </InfoCard>

                    {business && (
                        <InfoCard
                            icon={MapPin}
                            title="Branches"
                            subtitle="Business locations"
                            className="xl:col-span-2"
                        >
                            {branches.length ? (
                                <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                                    {branches.map((branch, index) => {
                                        const branchId =
                                            branch?.id ||
                                            branch?._id ||
                                            branch?.branchId ||
                                            index;

                                        const isDefault =
                                            String(branchId) ===
                                            String(customer.defaultBranchId);

                                        return (
                                            <div
                                                key={branchId}
                                                className={`rounded-2xl border p-4 ${isDefault
                                                    ? 'border-indigo-200 bg-indigo-50/50'
                                                    : 'border-slate-100 bg-slate-50'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900">
                                                            {branch?.name ||
                                                                `Branch ${index + 1
                                                                }`}
                                                        </p>

                                                        {branch?.address && (
                                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                                {branch.address}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {isDefault && (
                                                        <span className="rounded-full bg-indigo-100 px-2 py-1 text-[9px] font-black uppercase text-indigo-600">
                                                            Default
                                                        </span>
                                                    )}
                                                </div>

                                                {branch?.employees?.length >
                                                    0 && (
                                                        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-400">
                                                            <Users size={14} />

                                                            {
                                                                branch.employees
                                                                    .length
                                                            }{' '}
                                                            employee
                                                            {branch.employees
                                                                .length !== 1
                                                                ? 's'
                                                                : ''}
                                                        </div>
                                                    )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-400">
                                    No branches recorded.
                                </div>
                            )}
                        </InfoCard>
                    )}

                    <InfoCard
                        icon={Users}
                        title="Sales Assignment"
                        subtitle="Assigned sales representative"
                    >
                        <div className="mt-6 space-y-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Sales Agent
                                </p>

                                <p className="mt-1 text-sm font-black text-slate-800">
                                    {assignment.salesAgentId || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Status
                                </p>

                                <p className="mt-1 text-sm font-black text-slate-800">
                                    {assignment.isActive
                                        ? 'Active'
                                        : 'Inactive'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Assigned At
                                </p>

                                <p className="mt-1 text-sm font-semibold text-slate-600">
                                    {date(assignment.assignedAt, true)}
                                </p>
                            </div>
                        </div>
                    </InfoCard>

                    <InfoCard
                        icon={CalendarDays}
                        title="Additional Information"
                        className="xl:col-span-3"
                    >
                        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Notes
                                </p>

                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {customer.notes || 'No notes.'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Created
                                </p>

                                <p className="mt-2 text-sm font-bold text-slate-700">
                                    {date(customer.createdAt)}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase text-slate-400">
                                    Last Updated
                                </p>

                                <p className="mt-2 text-sm font-bold text-slate-700">
                                    {date(customer.updatedAt)}
                                </p>
                            </div>
                        </div>
                    </InfoCard>
                </div>
            </div>
        </div>
    );
}

export default function CustomerListCard({
    customers = [],
    loading = false,
    error = null,
    onRetry,
}) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');
    const [page, setPage] = useState(1);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const list = Array.isArray(customers) ? customers : [];

    const counts = useMemo(
        () => ({
            All: list.length,
            INDIVIDUAL: list.filter((c) => type(c) === 'INDIVIDUAL').length,
            BUSINESS: list.filter((c) => type(c) === 'BUSINESS').length,
        }),
        [list]
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();

        return list.filter((customer) => {
            const branches = Array.isArray(customer?.branches)
                ? customer.branches
                : [];

            const searchable = [
                name(customer),
                code(customer),
                phone(customer),
                email(customer),
                customer?.paymentTerms,
                customer?.salesAssignment?.salesAgentId,
                ...branches.flatMap((branch) => [
                    branch?.name,
                    branch?.address,
                ]),
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return (
                (!q || searchable.includes(q)) &&
                (filter === 'All' || type(customer) === filter)
            );
        });
    }, [list, search, filter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filtered.length / PAGE_SIZE)
    );

    const currentPage = Math.min(page, totalPages);

    const paginated = useMemo(
        () =>
            filtered.slice(
                (currentPage - 1) * PAGE_SIZE,
                currentPage * PAGE_SIZE
            ),
        [filtered, currentPage]
    );

    const changeSearch = (value) => {
        setSearch(value);
        setPage(1);
    };

    const changeFilter = (value) => {
        setFilter(value);
        setPage(1);
    };

    const clearFilters = () => {
        setSearch('');
        setFilter('All');
        setPage(1);
    };

    if (selectedCustomer) {
        return (
            <CustomerDetails
                customer={selectedCustomer}
                onBack={() => setSelectedCustomer(null)}
            />
        );
    }

    const start =
        filtered.length === 0
            ? 0
            : (currentPage - 1) * PAGE_SIZE + 1;

    const end = Math.min(
        currentPage * PAGE_SIZE,
        filtered.length
    );

    return (
        <div className="flex h-full min-h-0 flex-col gap-5">
            <div className="shrink-0 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-7">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-indigo-400">
                            <Layers size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-black tracking-tight text-slate-900">
                                Customer Directory
                            </h2>

                            <p className="mt-1 text-xs font-semibold text-slate-400">
                                {search
                                    ? `${filtered.length.toLocaleString(
                                        'en-GH'
                                    )} matching customers`
                                    : `${list.length.toLocaleString(
                                        'en-GH'
                                    )} customers`}
                            </p>
                        </div>
                    </div>

                    <div className="relative w-full xl:w-[420px]">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) =>
                                changeSearch(e.target.value)
                            }
                            placeholder="Search customers..."
                            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-11 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                        />

                        {search ? (
                            <button
                                type="button"
                                onClick={() => changeSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={15} />
                            </button>
                        ) : (
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-300">
                                SEARCH
                            </span>
                        )}
                    </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                    {FILTERS.map((item) => {
                        const active = filter === item.value;
                        const count = counts[item.value];

                        return (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() =>
                                    changeFilter(item.value)
                                }
                                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${active
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                    }`}
                            >
                                {item.label}

                                <span
                                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${active
                                        ? 'bg-white/10 text-white'
                                        : 'bg-slate-100 text-slate-400'
                                        }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {(search || filter !== 'All') && (
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-indigo-50/60 px-3.5 py-2.5">
                        <p className="text-xs font-medium text-indigo-700">
                            {filtered.length} customer
                            {filtered.length !== 1 ? 's' : ''} found
                            {search && (
                                <>
                                    {' '}
                                    for{' '}
                                    <span className="font-bold">
                                        "{search}"
                                    </span>
                                </>
                            )}
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                        >
                            Clear
                        </button>
                    </div>
                )}
            </div>

            <div className="min-h-0 flex-1">
                {loading && (
                    <div className="flex h-full min-h-[360px] items-center justify-center rounded-[2rem] border border-slate-200 bg-white text-sm font-medium text-slate-400">
                        Loading customers...
                    </div>
                )}

                {!loading && error && (
                    <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white text-center">
                        <h3 className="font-bold text-slate-800">
                            Unable to load customers
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            {error}
                        </p>

                        {onRetry && (
                            <button
                                type="button"
                                onClick={onRetry}
                                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-600"
                            >
                                Try again
                            </button>
                        )}
                    </div>
                )}

                {!loading &&
                    !error &&
                    paginated.length > 0 && (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {paginated.map((customer) => (
                                <div
                                    key={
                                        id(customer) ||
                                        code(customer)
                                    }
                                    onClick={() =>
                                        setSelectedCustomer(customer)
                                    }
                                    className="min-w-0 cursor-pointer"
                                >
                                    <CustomerCard customer={customer} />
                                </div>
                            ))}
                        </div>
                    )}

                {!loading &&
                    !error &&
                    paginated.length === 0 && (
                        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-slate-200 bg-white text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50">
                                <Search
                                    size={24}
                                    className="text-slate-300"
                                />
                            </div>

                            <h3 className="mt-4 font-bold text-slate-800">
                                No customers found
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-slate-400">
                                {search
                                    ? 'Try another name, phone number, email, customer code, branch or sales agent.'
                                    : 'There are no customers in this category.'}
                            </p>

                            {(search || filter !== 'All') && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-600"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    )}
            </div>

            {!loading && !error && filtered.length > 0 && (
                <div className="flex shrink-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs font-semibold text-slate-400">
                        Showing{' '}
                        <strong className="text-slate-700">
                            {start}–{end}
                        </strong>{' '}
                        of{' '}
                        <strong className="text-slate-700">
                            {filtered.length}
                        </strong>
                    </span>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() =>
                                setPage((p) =>
                                    Math.max(1, p - 1)
                                )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <span className="min-w-16 text-center text-xs font-bold text-slate-600">
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() =>
                                setPage((p) =>
                                    Math.min(
                                        totalPages,
                                        p + 1
                                    )
                                )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}