'use client';

import {
    Search,
    ChevronRight,
    CheckCircle2,
    Clock3,
    AlertTriangle,
} from 'lucide-react';

export default function CashierOverview({
    transactions = [],
    search,
    setSearch,
    onOpen,
}) {
    return (
        <div className="w-full p-6 md:p-8">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* HEADER */}

                <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h3 className="text-base font-bold tracking-tight text-slate-900">
                            Recent Transactions
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            All cashier transactions from the last 7 days
                        </p>
                    </div>

                    <div className="flex h-10 w-full max-w-[290px] items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
                        <Search
                            size={16}
                            className="shrink-0 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search purchase or customer..."
                            className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* TABLE */}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px]">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/70">
                                <TableHead>Purchase</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Goods</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead />
                            </tr>
                        </thead>

                        <tbody>
                            {transactions.map((transaction) => (
                                <tr
                                    key={transaction.id}
                                    className="group border-b border-slate-100 transition-all last:border-0 hover:bg-blue-50/50 hover:shadow-[inset_0_0_0_1px_rgb(219_234_254)]"
                                >
                                    {/* PURCHASE */}

                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-sm">
                                                <span className="text-sm font-bold">
                                                    #
                                                </span>
                                            </div>

                                            <div>
                                                <p className="text-sm font-bold text-slate-800 transition group-hover:text-blue-950">
                                                    {transaction.id}
                                                </p>

                                                <p className="mt-1 text-xs font-medium text-slate-400">
                                                    {transaction.items}{' '}
                                                    {transaction.items === 1
                                                        ? 'item'
                                                        : 'items'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* CUSTOMER */}

                                    <td className="px-6 py-5">
                                        <p className="text-sm font-semibold text-slate-700 transition group-hover:text-slate-950">
                                            {transaction.customer}
                                        </p>

                                        <p className="mt-1 text-xs font-medium text-slate-400">
                                            {transaction.customerCode}
                                        </p>
                                    </td>

                                    {/* AMOUNT */}

                                    <td className="px-6 py-5">
                                        <p className="text-base font-bold tracking-tight text-slate-900">
                                            {money(transaction.amount)}
                                        </p>

                                        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                            Transaction total
                                        </p>
                                    </td>

                                    {/* PAYMENT */}

                                    <td className="px-6 py-5">
                                        <PaymentBadge
                                            status={transaction.payment}
                                        />
                                    </td>

                                    {/* GOODS */}

                                    <td className="px-6 py-5">
                                        <GoodsBadge
                                            status={transaction.goods}
                                        />
                                    </td>

                                    {/* DATE */}

                                    <td className="px-6 py-5">
                                        <p className="text-sm font-medium text-slate-600">
                                            {transaction.date}
                                        </p>

                                        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                            Purchase date
                                        </p>
                                    </td>

                                    {/* ACTION */}

                                    <td className="px-6 py-5 text-right">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onOpen(transaction)
                                            }
                                            className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-500 shadow-sm transition-all hover:border-blue-200 hover:bg-blue-600 hover:text-white hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-offset-1"
                                        >
                                            View

                                            <ChevronRight
                                                size={15}
                                                className="transition-transform group-hover:translate-x-0.5"
                                            />
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {transactions.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-6 py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                                <Search size={18} />
                                            </div>

                                            <p className="mt-4 text-sm font-semibold text-slate-700">
                                                No transactions found
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                Try a different purchase or
                                                customer.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

function TableHead({ children }) {
    return (
        <th className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
            {children}
        </th>
    );
}

function PaymentBadge({ status }) {
    const config = {
        PAID: {
            bg: 'bg-emerald-50 ring-1 ring-emerald-100',
            text: 'text-emerald-600',
            icon: <CheckCircle2 size={12} />,
        },
        PENDING: {
            bg: 'bg-amber-50 ring-1 ring-amber-100',
            text: 'text-amber-600',
            icon: <Clock3 size={12} />,
        },
        REFUNDED: {
            bg: 'bg-slate-100 ring-1 ring-slate-200',
            text: 'text-slate-600',
            icon: <AlertTriangle size={12} />,
        },
    };

    const item = config[status] || config.PENDING;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${item.bg} ${item.text}`}
        >
            {item.icon}
            {status}
        </span>
    );
}

function GoodsBadge({ status }) {
    const config = {
        DELIVERED:
            'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
        READY:
            'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
        DISPATCHED:
            'bg-purple-50 text-purple-600 ring-1 ring-purple-100',
        PROCESSING:
            'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
        'WAITING PAYMENT':
            'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
        ISSUE:
            'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
        CANCELLED:
            'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${config[status] ||
                'bg-slate-100 text-slate-500 ring-1 ring-slate-200'
                }`}
        >
            {status}
        </span>
    );
}

function money(value) {
    return `GH₵${Number(value || 0).toLocaleString('en-GH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}