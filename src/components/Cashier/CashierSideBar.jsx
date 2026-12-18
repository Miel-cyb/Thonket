'use client';

import {
    LayoutDashboard,
    CreditCard,
    PackageCheck,
    RotateCcw,
    Banknote,
} from 'lucide-react';

// This component renders the sidebar for the Cashier section,
//  providing navigation links to different sections such as Overview, Payment Confirmation, Goods Tracking, and Refunds & Cancellations. It displays counts for pending payments and refunds, and includes a profile section for the cashier.
export default function CashierSidebar({
    activeSection,
    onSectionChange,
    pendingPaymentsCount,
    refundCount,
}) {
    const navigation = [
        {
            id: 'overview',
            label: 'Overview',
            icon: LayoutDashboard,
            count: null,
        },
        {
            id: 'payments',
            label: 'Payment Confirmation',
            icon: CreditCard,
            count: pendingPaymentsCount,
        },
        {
            id: 'goods',
            label: 'Goods Tracking',
            icon: PackageCheck,
            count: null,
        },
        {
            id: 'refunds',
            label: 'Refunds & Cancellations',
            icon: RotateCcw,
            count: refundCount,
        },
    ];

    const handleChange = (section) => {
        onSectionChange(section);
    };

    return (
        <aside className="flex w-[250px] shrink-0 flex-col border-r border-slate-200 bg-white">
            {/* BRAND */}
            <div className="border-b border-slate-100 px-6 py-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <Banknote size={20} />
                    </div>

                    <div>
                        <h1 className="text-base font-bold tracking-tight text-slate-900">
                            Cashier
                        </h1>

                        <p className="text-xs text-slate-400">
                            Distribution Operations
                        </p>
                    </div>
                </div>
            </div>

            {/* NAVIGATION */}
            <nav className="flex-1 space-y-1.5 p-4">
                {navigation.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => handleChange(item.id)}
                            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left transition ${active
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Icon size={18} />

                                <span className="text-sm font-semibold">
                                    {item.label}
                                </span>
                            </div>

                            {item.count !== null && (
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active
                                            ? 'bg-white/15 text-white'
                                            : 'bg-rose-50 text-rose-600'
                                        }`}
                                >
                                    {item.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* CASHIER PROFILE */}
            <div className="border-t border-slate-100 p-4">
                <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Cashier
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-800">
                        Maxwell Dan
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                    </div>
                </div>
            </div>
        </aside>
    );
}