import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    AlertCircle,
    ArrowRight,
    Check,
    CheckCircle2,
    CreditCard,
    Hash,
    Package,
    ShieldCheck,
    Wallet,
} from 'lucide-react';

import DecisionResult from '../DecisionResult';
import { API_ENDPOINTS } from '../../../../utils/urls';

export default function PaymentDetail({
    payment,
    onBack,
}) {
    const navigate = useNavigate();

    const purchase =
        payment?.purchaseRequestId || {};

    const state =
        payment?.payment || {};

    const items =
        Array.isArray(purchase.items)
            ? purchase.items
            : [];

    const organizationId =
        payment?.organizationId ||
        purchase?.organizationId;

    /*
     * Dummy cashier ID.
     * Replace this with the authenticated cashier's ID
     * when authentication is connected.
     */
    const requestedById =
        'cashier_default_67890';

    const total =
        decimal(purchase.totalAmount);

    const paid =
        decimal(state.amountPaid);

    const storedDue =
        state.amountDue != null
            ? decimal(state.amountDue)
            : null;

    const calculatedDue =
        Math.max(
            total - paid,
            0
        );

    const due =
        paid === 0 && total > 0
            ? total
            : storedDue > 0
                ? storedDue
                : calculatedDue;

    const [purchaseCode, setPurchaseCode] =
        useState('');

    const [error, setError] =
        useState('');

    const [loading, setLoading] =
        useState(false);

    const [decision, setDecision] =
        useState(null);

    const [confirmed, setConfirmed] =
        useState(null);

    const idempotencyKeyRef =
        useRef(null);

    /*
     * Full payment only.
     * The amount is always the outstanding balance.
     */
    const amount = due;

    const codeEntered =
        purchaseCode.trim().length > 0;

    const amountValid =
        due > 0 &&
        Number.isFinite(amount);

    const canConfirm =
        Boolean(organizationId) &&
        Boolean(requestedById) &&
        codeEntered &&
        amountValid &&
        !loading;

    useEffect(() => {
        setPurchaseCode('');
        setError('');
        setDecision(null);
        setConfirmed(null);
        setLoading(false);

        idempotencyKeyRef.current = null;
    }, [purchase?._id]);

    const changePurchaseCode = (e) => {
        if (loading) return;

        setPurchaseCode(
            e.target.value.toUpperCase()
        );

        setError('');

        /*
         * A different purchase code means
         * a new payment attempt.
         */
        idempotencyKeyRef.current = null;
    };

    const getIdempotencyKey = () => {
        if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current =
                typeof crypto !== 'undefined' &&
                    typeof crypto.randomUUID === 'function'
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2)}`;
        }

        return idempotencyKeyRef.current;
    };

    const confirm = async () => {
        if (loading) return;

        setError('');

        if (!organizationId) {
            setError(
                'Unable to identify the organization for this payment.'
            );
            return;
        }

        if (!requestedById) {
            setError(
                'Unable to identify the cashier making this payment.'
            );
            return;
        }

        const code =
            purchaseCode.trim();

        if (!code) {
            setError(
                'Enter the purchase code before confirming the payment.'
            );
            return;
        }

        if (!due || due <= 0) {
            setError(
                'This purchase has no outstanding balance.'
            );
            return;
        }

        if (!amountValid) {
            setError(
                'The outstanding balance is not available for payment.'
            );
            return;
        }

        const idempotencyKey =
            getIdempotencyKey();

        setLoading(true);

        try {
            /*
             * React application:
             *
             * POST
             * /payment/{organizationId}/confirm
             */
            const response = await fetch(
                `${API_ENDPOINTS.PAYMENT}/${encodeURIComponent(
                    organizationId
                )}/confirm`,
                {
                    method: 'POST',

                    headers: {
                        Accept:
                            'application/json',

                        'Content-Type':
                            'application/json',

                        'Idempotency-Key':
                            idempotencyKey,
                    },

                    body: JSON.stringify({
                        organizationId,

                        requestedById,

                        purchaseRequestId:
                            purchase?._id,

                        purchaseCode:
                            code,

                        amount,

                        paymentMode:
                            'FULL',

                        idempotencyKey,
                    }),
                }
            );

            let result = null;

            try {
                result =
                    await response.json();

                console.log(
                    'Payment confirmation response:',
                    result
                );
            } catch {
                result = null;
            }

            if (!response.ok) {
                throw new Error(
                    result?.message ||
                    result?.error ||
                    `Payment confirmation failed (${response.status}).`
                );
            }

            if (
                result?.success === false
            ) {
                throw new Error(
                    result?.message ||
                    result?.error ||
                    'Payment confirmation failed.'
                );
            }

            const data =
                result?.data || {};

            const confirmedAmount =
                data.amount != null
                    ? decimal(data.amount)
                    : amount;

            const confirmedRemaining =
                data.amountDue != null
                    ? decimal(
                        data.amountDue
                    )
                    : 0;

            setConfirmed({
                amount:
                    confirmedAmount,

                remaining:
                    confirmedRemaining,
            });

            setDecision(
                'confirmed'
            );

            /*
             * Payment is successfully confirmed.
             *
             * Navigate to the React cashier route.
             */
            setTimeout(() => {
                navigate('/cashier', {
                    replace: true,
                });
            }, 800);
        } catch (err) {
            setError(
                err?.message ||
                'Unable to confirm the payment. Please verify the purchase code and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const reject = () => {
        if (loading) return;

        setError('');
        setDecision('rejected');
    };

    if (decision) {
        const success =
            decision === 'confirmed';

        const displayAmount =
            confirmed?.amount ??
            amount;

        return (
            <DecisionResult
                success={success}
                title={
                    success
                        ? 'Full Payment Confirmed'
                        : 'Payment Rejected'
                }
                description={
                    success
                        ? `Payment of ${money(
                            displayAmount
                        )} has been confirmed successfully.`
                        : 'This payment has been rejected and returned for review.'
                }
                onBack={
                    success
                        ? () =>
                            navigate(
                                '/cashiers',
                                {
                                    replace: true,
                                }
                            )
                        : onBack
                }
            />
        );
    }

    return (
        <div className="w-full">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">

                {/* PURCHASE */}
                <section className="flex min-h-[500px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">

                    <SectionHeader
                        icon={Package}
                        title="Purchase Details"
                        subtitle={`${items.length} ${items.length === 1
                            ? 'item'
                            : 'items'
                            }`}
                        right={
                            <>
                                <span className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                                    Total
                                </span>

                                <span className="text-base font-bold text-slate-950">
                                    {money(total)}
                                </span>
                            </>
                        }
                    />

                    <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-slate-100">
                        {items.length ? (
                            items.map(
                                (item, index) => (
                                    <ItemRow
                                        key={
                                            item?.productVariantId ||
                                            item?.productId ||
                                            index
                                        }
                                        item={item}
                                    />
                                )
                            )
                        ) : (
                            <EmptyItems />
                        )}
                    </div>

                    <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-4">
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                            <Metric
                                label="Subtotal"
                                value={money(
                                    decimal(
                                        purchase.subtotalAmount
                                    )
                                )}
                            />

                            <Metric
                                label="Discount"
                                value={`-${money(
                                    decimal(
                                        purchase.discountAmount
                                    )
                                )}`}
                            />

                            <Metric
                                label="Tax"
                                value={money(
                                    decimal(
                                        purchase.taxAmount
                                    )
                                )}
                            />

                            <Metric
                                label="Paid"
                                value={money(paid)}
                                green
                            />
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">

                            <div>
                                <p className="text-[9px] font-bold uppercase tracking-wider text-blue-600">
                                    Outstanding Balance
                                </p>

                                <p className="mt-0.5 text-[10px] text-blue-500">
                                    Amount remaining to be paid
                                </p>
                            </div>

                            <span className="text-xl font-extrabold text-blue-700">
                                {money(due)}
                            </span>
                        </div>
                    </div>
                </section>

                {/* PAYMENT */}
                <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">

                    <SectionHeader
                        icon={CreditCard}
                        title="Record Payment"
                        subtitle="Verify and confirm"
                        iconBlue
                        right={
                            <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-emerald-600">
                                <ShieldCheck size={15} />
                                Secure
                            </span>
                        }
                    />

                    <div className="flex flex-1 flex-col p-4">

                        {/* OUTSTANDING */}
                        <div className="rounded-xl bg-slate-900 px-4 py-3.5">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                                        Amount Outstanding
                                    </p>

                                    <p className="mt-0.5 text-xl font-bold text-white">
                                        {money(due)}
                                    </p>
                                </div>

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">
                                    <Wallet
                                        size={18}
                                        className="text-slate-400"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* PAYMENT TYPE */}
                        <div className="mt-4">
                            <FieldLabel
                                text="Payment Type"
                                right="Full Payment"
                            />

                            <div className="flex min-h-[62px] items-center gap-3 rounded-lg border border-blue-500 bg-blue-50 px-3 ring-1 ring-blue-200">

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
                                    <CheckCircle2 size={15} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold text-slate-900">
                                        Full Payment
                                    </p>

                                    <p className="text-[9px] text-slate-500">
                                        Pay the entire outstanding balance
                                    </p>
                                </div>

                                <div className="ml-auto shrink-0">
                                    <span className="rounded-full bg-blue-100 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-blue-600">
                                        Required
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* AMOUNT */}
                        <div className="mt-4">
                            <FieldLabel
                                text="Amount Received"
                                right="Full balance"
                            />

                            <div className="relative">

                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                                    GH₵
                                </span>

                                <div className="flex h-12 w-full items-center rounded-lg border border-emerald-200 bg-emerald-50 pl-12 pr-12 text-lg font-bold text-emerald-700">

                                    {money(due)}

                                    <span className="ml-2 text-[9px] font-bold uppercase tracking-wider text-emerald-500">
                                        Full
                                    </span>
                                </div>

                                <CheckCircle2
                                    size={17}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500"
                                />
                            </div>

                            <p className="mt-1.5 text-[9px] text-slate-400">
                                The full outstanding balance will be recorded automatically.
                            </p>
                        </div>

                        {/* PURCHASE CODE */}
                        <div className="mt-4">
                            <FieldLabel
                                text="Purchase Code"
                                right={
                                    codeEntered
                                        ? 'Entered'
                                        : 'Required'
                                }
                            />

                            <div className="relative">

                                <Hash
                                    size={15}
                                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${codeEntered
                                        ? 'text-blue-500'
                                        : 'text-slate-400'
                                        }`}
                                />

                                <input
                                    type="text"
                                    value={
                                        purchaseCode
                                    }
                                    onChange={
                                        changePurchaseCode
                                    }
                                    placeholder="Enter purchase code"
                                    autoComplete="off"
                                    autoCapitalize="characters"
                                    spellCheck="false"
                                    disabled={
                                        loading
                                    }
                                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-10 font-mono text-sm font-bold uppercase tracking-wider text-slate-900 outline-none transition ${codeEntered
                                        ? 'border-blue-300 bg-blue-50/30'
                                        : 'border-slate-200'
                                        } focus:border-blue-400 focus:ring-4 focus:ring-blue-50`}
                                />

                                {codeEntered && (
                                    <Check
                                        size={16}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-500"
                                    />
                                )}
                            </div>

                            <p className="mt-1.5 text-[9px] text-slate-400">
                                The purchase code is verified by the server.
                            </p>
                        </div>

                        {error && (
                            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-[10px] font-semibold leading-relaxed text-rose-600">

                                <AlertCircle
                                    size={14}
                                    className="mt-0.5 shrink-0"
                                />

                                <span>
                                    {error}
                                </span>
                            </div>
                        )}

                        <div className="mt-auto border-t border-slate-100 pt-4">

                            <button
                                type="button"
                                onClick={confirm}
                                disabled={
                                    !canConfirm
                                }
                                className={`flex h-11 w-full items-center justify-center gap-2 rounded-lg text-xs font-bold transition ${canConfirm
                                    ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:bg-blue-800'
                                    : 'cursor-not-allowed bg-slate-100 text-slate-400'
                                    }`}
                            >
                                {loading ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                                        Verifying & Confirming...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2
                                            size={16}
                                        />

                                        Confirm Full Payment

                                        {canConfirm && (
                                            <ArrowRight
                                                size={14}
                                            />
                                        )}
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={reject}
                                disabled={
                                    loading
                                }
                                className="mt-1 h-8 w-full text-[10px] font-bold text-slate-400 transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Reject Payment
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

function SectionHeader({
    icon: Icon,
    title,
    subtitle,
    right,
    iconBlue = false,
}) {
    return (
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5">

            <div className="flex items-center gap-2.5">

                <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBlue
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                        }`}
                >
                    <Icon size={15} />
                </div>

                <div>
                    <h2 className="text-xs font-bold text-slate-900">
                        {title}
                    </h2>

                    <p className="text-[10px] text-slate-400">
                        {subtitle}
                    </p>
                </div>
            </div>

            {right && (
                <div className="flex flex-col items-end">
                    {right}
                </div>
            )}
        </div>
    );
}

function ItemRow({ item }) {
    const quantity =
        Number(item?.quantity) || 0;

    const price =
        decimal(item?.price);

    const total =
        decimal(item?.lineTotal);

    return (
        <div className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <Package size={14} />
            </div>

            <div className="min-w-0 flex-1">

                <p className="truncate text-xs font-bold text-slate-900">
                    {item?.productName ||
                        'Product'}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                    {item?.sku &&
                        `SKU ${item.sku} · `}

                    {quantity.toLocaleString()} units ·{' '}
                    {money(price)} / unit
                </p>
            </div>

            <p className="shrink-0 text-xs font-bold text-slate-900">
                {money(total)}
            </p>
        </div>
    );
}

function EmptyItems() {
    return (
        <div className="flex min-h-[250px] items-center justify-center">

            <div className="text-center">

                <Package
                    size={24}
                    className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-xs font-semibold text-slate-400">
                    No purchase items found
                </p>
            </div>
        </div>
    );
}

function FieldLabel({
    text,
    right,
}) {
    return (
        <div className="mb-1.5 flex items-center justify-between">

            <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                {text}
            </label>

            {right && (
                <span
                    className={`text-[9px] font-bold ${right === 'Entered'
                        ? 'text-blue-500'
                        : 'text-slate-400'
                        }`}
                >
                    {right}
                </span>
            )}
        </div>
    );
}

function Metric({
    label,
    value,
    green,
}) {
    return (
        <div>

            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">
                {label}
            </p>

            <p
                className={`mt-0.5 text-xs font-bold ${green
                    ? 'text-emerald-600'
                    : 'text-slate-700'
                    }`}
            >
                {value}
            </p>
        </div>
    );
}

function decimal(value) {
    if (value == null) return 0;

    if (
        typeof value === 'object' &&
        value.$numberDecimal != null
    ) {
        value =
            value.$numberDecimal;
    }

    const number =
        Number(value);

    return Number.isFinite(number)
        ? number
        : 0;
}

function money(value) {
    return `GH₵${Number(
        value || 0
    ).toLocaleString('en-GH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}