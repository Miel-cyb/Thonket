'use client';

import {
    ShoppingCart,
    Clock,
    Truck,
    AlertCircle,
} from 'lucide-react';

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

const kpiConfig = [
    {
        id: 'totalOrders',
        title: 'Total Orders',
        icon: ShoppingCart,
        iconBg: 'bg-purple-50',
        iconColor: 'text-purple-600',
    },
    {
        id: 'pendingApproval',
        title: 'Pending Approval',
        icon: Clock,
        iconBg: 'bg-amber-50',
        iconColor: 'text-amber-600',
    },
    {
        id: 'deliveredOrders',
        title: 'Delivered Orders',
        icon: Truck,
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-600',
    },
    {
        id: 'issuesReported',
        title: 'Issues Reported',
        icon: AlertCircle,
        iconBg: 'bg-red-50',
        iconColor: 'text-red-600',
    },
];

export default function KPISection({ metrics = {} }) {
    return (
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiConfig.map((kpi) => {
                const Icon = kpi.icon;
                const value = toNumber(metrics?.[kpi.id]);

                return (
                    <div
                        key={kpi.id}
                        className="flex min-w-0 w-full items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_2px_8px_-3px_rgba(15,23,42,0.02)]"
                    >
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${kpi.iconBg} ${kpi.iconColor}`}
                        >
                            <Icon
                                size={22}
                                className="stroke-[2.25]"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="block truncate text-[11px] font-bold uppercase leading-tight tracking-[0.08em] text-slate-400">
                                {kpi.title}
                            </p>

                            <p className="mt-1.5 block truncate text-2xl font-black leading-tight tracking-tight text-slate-900">
                                {value.toLocaleString('en-GH')}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}