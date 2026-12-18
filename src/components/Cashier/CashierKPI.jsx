'use client';

import {
    LayoutDashboard,
    CheckCircle2,
    Clock3,
    AlertTriangle,
} from 'lucide-react';

// --------------------------------------
// CASHIER KPI
// --------------------------------------

export default function CashierKPI({
    metrics = {},
}) {
    const {
        transactions = 0,
        paid = 0,
        pendingPayment = 0,
        issues = 0,
        totalPaid = 0,
    } = metrics;

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

            <Metric
                label="Transactions"
                value={transactions}
                description="Last 7 days"
                icon={
                    <LayoutDashboard size={17} />
                }
            />

            <Metric
                label="Paid"
                value={paid}
                description={`${money(totalPaid)} processed`}
                icon={
                    <CheckCircle2 size={17} />
                }
                iconClass="bg-emerald-50 text-emerald-600"
            />

            <Metric
                label="Pending Payment"
                value={pendingPayment}
                description="Requires confirmation"
                icon={
                    <Clock3 size={17} />
                }
                iconClass="bg-amber-50 text-amber-600"
            />

            <Metric
                label="Issues"
                value={issues}
                description="Requires attention"
                icon={
                    <AlertTriangle size={17} />
                }
                iconClass="bg-rose-50 text-rose-600"
            />

        </div>
    );
}

// --------------------------------------
// METRIC
// --------------------------------------

function Metric({
    label,
    value,
    description,
    icon,
    iconClass = 'bg-slate-100 text-slate-700',
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">

            <div className="flex items-center justify-between gap-4">

                <div className="min-w-0">

                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                        {label}
                    </p>

                    <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
                        {value}
                    </p>

                    <p className="mt-0.5 truncate text-[9px] text-slate-400">
                        {description}
                    </p>

                </div>

                <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
                >
                    {icon}
                </div>

            </div>

        </div>
    );
}

// --------------------------------------
// MONEY FORMATTER
// --------------------------------------

function money(value) {
    return `GH₵${Number(value || 0).toLocaleString(
        'en-GH',
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }
    )}`;
}