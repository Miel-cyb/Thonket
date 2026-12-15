'use client';

import {
    Building2,
    User,
    Phone,
    Mail,
    MapPin,
    ArrowUpRight,
} from 'lucide-react';

const getType = (customer) =>
    String(customer?.type || '').toUpperCase();

const formatCurrency = (value) =>
    `GH₵ ${Number(value || 0).toLocaleString('en-GH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function CustomerCard({
    customer,
    onViewOrders,
    onContact,
}) {
    const isBusiness = getType(customer) === 'BUSINESS';
    const branches = Array.isArray(customer?.branches)
        ? customer.branches
        : [];

    const active =
        String(customer?.status || '').toUpperCase() === 'ACTIVE';

    return (
        <div className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/60">

            {/* Type */}
            <div className="absolute right-0 top-0">
                <div
                    className={`rounded-bl-2xl px-4 py-2 text-[10px] font-semibold tracking-wide ${isBusiness
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                        }`}
                >
                    {isBusiness ? 'Business' : 'Individual'}
                </div>
            </div>

            {/* Customer Header */}
            <div className="flex items-center gap-4 pr-20">
                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${isBusiness
                        ? 'bg-slate-900 text-indigo-400'
                        : 'bg-slate-100 text-slate-500'
                        }`}
                >
                    {isBusiness ? (
                        <Building2 size={21} strokeWidth={1.8} />
                    ) : (
                        <User size={21} strokeWidth={1.8} />
                    )}
                </div>

                <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
                        {customer?.name || 'Unknown Customer'}
                    </h3>

                    <div className="mt-1 flex items-center gap-2">
                        <span className="truncate text-[11px] font-medium text-slate-400">
                            {customer?.customerCode || '—'}
                        </span>

                        <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                        <span
                            className={`text-[11px] font-medium ${active
                                ? 'text-emerald-600'
                                : 'text-slate-400'
                                }`}
                        >
                            {active ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Contact */}
            <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 px-3 py-3">
                    <div className="flex items-center gap-2 text-slate-400">
                        <Phone size={13} strokeWidth={1.8} />

                        <span className="text-[10px] font-medium">
                            Phone
                        </span>
                    </div>

                    <p className="mt-1.5 truncate text-[12px] font-medium text-slate-700">
                        {customer?.contactInfo?.phone || '—'}
                    </p>
                </div>

                <div className="rounded-xl bg-slate-50 px-3 py-3">
                    <div className="flex items-center gap-2 text-slate-400">
                        <Mail size={13} strokeWidth={1.8} />

                        <span className="text-[10px] font-medium">
                            Email
                        </span>
                    </div>

                    <p className="mt-1.5 truncate text-[12px] font-medium text-slate-700">
                        {customer?.contactInfo?.email || '—'}
                    </p>
                </div>
            </div>

            {/* Account */}
            <div className="mt-3 grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-100 bg-white">
                <div className="px-3.5 py-3.5">
                    <p className="text-[10px] font-medium text-slate-400">
                        Available Credit
                    </p>

                    <p className="mt-1 text-[14px] font-semibold text-slate-900">
                        {formatCurrency(customer?.availableCredit)}
                    </p>
                </div>

                <div className="px-3.5 py-3.5">
                    <p className="text-[10px] font-medium text-slate-400">
                        Payment Terms
                    </p>

                    <p className="mt-1 text-[14px] font-semibold capitalize text-slate-900">
                        {String(
                            customer?.paymentTerms || '—'
                        ).toLowerCase()}
                    </p>
                </div>
            </div>

            {/* Business Information */}
            {isBusiness && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-indigo-50/60 px-3.5 py-3">
                    <div className="flex items-center gap-2">
                        <MapPin
                            size={14}
                            className="text-indigo-500"
                            strokeWidth={1.8}
                        />

                        <span className="text-[11px] font-medium text-slate-600">
                            Business locations
                        </span>
                    </div>

                    <span className="text-[12px] font-semibold text-indigo-600">
                        {branches.length}{' '}
                        {branches.length === 1
                            ? 'branch'
                            : 'branches'}
                    </span>
                </div>
            )}

            {/* Action */}
            <button
                type="button"
                onClick={() => onViewOrders?.(customer)}
                className="mt-4 flex w-full items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-left text-white transition-all hover:bg-indigo-600 active:scale-[0.99]"
            >
                <span className="text-[12px] font-semibold">
                    View customer
                </span>

                <ArrowUpRight
                    size={16}
                    strokeWidth={1.8}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
            </button>
        </div>
    );
}