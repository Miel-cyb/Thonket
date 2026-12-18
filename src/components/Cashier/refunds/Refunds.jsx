import {
    RotateCcw,
    CheckCircle2,
    ChevronRight,
} from 'lucide-react';

import PanelSection from '../shared/PanelSection';

import { refundRequests } from '../../../data/cashier_data';
import { money } from '../../../utils/cashier_utils';

import RefundDetail from './RefundDetail';

export default function Refunds({
    selectedRefund,
    setSelectedRefund,
    onBack,
}) {
    if (selectedRefund) {
        return (
            <RefundDetail
                refund={selectedRefund}
                onBack={onBack}
            />
        );
    }

    return (
        <div className="w-full p-6 md:p-8">
            <PanelSection
                title="Refund & Cancellation Requests"
                description="Review paid purchases and decide what action should be taken."
            >
                <div className="divide-y divide-slate-100">
                    {refundRequests.length > 0 ? (
                        refundRequests.map((refund) => (
                            <RefundRow
                                key={refund.id}
                                refund={refund}
                                onClick={() =>
                                    setSelectedRefund(refund)
                                }
                            />
                        ))
                    ) : (
                        <EmptyState />
                    )}
                </div>
            </PanelSection>
        </div>
    );
}

/* ---------------------------------- */
/* REFUND ROW */
/* ---------------------------------- */

function RefundRow({ refund, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="group flex w-full items-center justify-between gap-6 px-5 py-4 text-left transition hover:bg-slate-50/70"
        >
            {/* Request Information */}
            <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <RotateCcw size={17} />
                </div>

                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold text-slate-800">
                            {refund.purchaseId}
                        </p>

                        <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-600">
                            Pending
                        </span>
                    </div>

                    <p className="mt-1 truncate text-xs font-medium text-slate-600">
                        {refund.customer}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                        {refund.type} · {refund.requested}
                    </p>
                </div>
            </div>

            {/* Amount & Action */}
            <div className="flex shrink-0 items-center gap-5">
                <div className="hidden text-right sm:block">
                    <p className="text-xs font-bold text-slate-800">
                        {money(refund.amount)}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                        {refund.items}
                    </p>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-300 transition group-hover:border-slate-300 group-hover:text-slate-600">
                    <ChevronRight size={15} />
                </div>
            </div>
        </button>
    );
}

/* ---------------------------------- */
/* EMPTY STATE */
/* ---------------------------------- */

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <CheckCircle2 size={18} />
            </div>

            <p className="mt-3 text-xs font-semibold text-slate-700">
                No pending requests
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
                There are no refund or cancellation requests awaiting review.
            </p>
        </div>
    );
}