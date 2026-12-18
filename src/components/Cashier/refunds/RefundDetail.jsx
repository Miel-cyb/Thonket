'use client';

import { useState } from 'react';
import { Eye } from 'lucide-react';

import BackButton from '../shared/BackButton';
import InfoBox from '../shared/InfoBox';
import SectionLabel from '../shared/SectionLabel';
import DecisionResult from '../shared/DecisionResult';

import { money } from '../../../utils/cashier_utils';

export default function RefundDetail({
    refund,
    onBack,
}) {
    const [decision, setDecision] = useState(null);

    if (decision) {
        return (
            <DecisionResult
                success={decision === 'approved'}
                title={
                    decision === 'approved'
                        ? 'Refund Approved'
                        : 'Request Rejected'
                }
                description={
                    decision === 'approved'
                        ? `${money(refund.amount)} will be refunded to ${refund.customer}.`
                        : `The request for ${refund.purchaseId} has been rejected.`
                }
                onBack={onBack}
            />
        );
    }

    return (
        <div className="w-full p-7">
            <div className="mx-auto max-w-4xl">
                <BackButton onClick={onBack}>
                    Back to refunds
                </BackButton>

                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="flex items-start justify-between border-b border-slate-100 p-6">
                        <div>
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-600">
                                DECISION REQUIRED
                            </span>

                            <h4 className="mt-3 text-lg font-bold">
                                {refund.purchaseId}
                            </h4>

                            <p className="mt-1 text-xs text-slate-400">
                                {refund.customer}
                            </p>
                        </div>

                        <div className="text-right">
                            <SectionLabel>
                                Requested Refund
                            </SectionLabel>

                            <p className="mt-1 text-2xl font-bold">
                                {money(refund.amount)}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-px bg-slate-100">
                        <InfoBox
                            label="Request Type"
                            value={refund.type}
                        />

                        <InfoBox
                            label="Affected Items"
                            value={refund.items}
                        />
                    </div>

                    <div className="p-6">
                        <SectionLabel>
                            Reason & Evidence
                        </SectionLabel>

                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                            <p className="text-sm font-semibold text-slate-700">
                                {refund.type}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                Customer reported an issue with the
                                purchased goods. The request has been
                                submitted for cashier review.
                            </p>

                            <button
                                type="button"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600"
                            >
                                <Eye size={13} />
                                View Evidence
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/50 p-6">
                        <button
                            type="button"
                            onClick={() =>
                                setDecision('rejected')
                            }
                            className="rounded-xl border border-rose-200 bg-white px-5 py-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
                        >
                            Reject Request
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setDecision('approved')
                            }
                            className="rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white hover:bg-slate-800"
                        >
                            Approve Refund
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}