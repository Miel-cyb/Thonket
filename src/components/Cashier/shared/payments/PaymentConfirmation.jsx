'use client';

import { useEffect } from 'react';

import {
    CreditCard,
    CheckCircle2,
    ChevronRight,
    UserRound,
    CalendarDays,
    Package,
    X,
    Check,
} from 'lucide-react';

import PanelSection from '../PanelSection';
import PaymentDetail from './PaymentDetail';

import { money } from '../../../../utils/cashier_utils';

export default function PaymentConfirmation({
    payments = [],
    selectedPayment,
    setSelectedPayment,
}) {
    const closeModal = () => {
        setSelectedPayment(null);
    };

    useEffect(() => {
        if (!selectedPayment) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                closeModal();
            }
        };

        document.addEventListener(
            'keydown',
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                'keydown',
                handleKeyDown
            );
        };
    }, [selectedPayment]);

    /*
     * Payment confirmation request.
     *
     * PaymentDetail collects the information.
     * This component performs the actual API request.
     */
    const confirmPayment = async (payload) => {
        const response = await fetch(
            '/api/purchases/payments/confirm',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            }
        );

        const result = await response.json();

        if (
            !response.ok ||
            result?.success === false
        ) {
            throw new Error(
                result?.message ||
                result?.error ||
                'Payment confirmation failed.'
            );
        }

        return result;
    };

    return (
        <>
            <div className="w-full">
                <PanelSection
                    title="Pending Purchase Payments"
                    description="Review each purchase, verify the payment details, and confirm the transaction."
                >
                    <div className="divide-y divide-slate-200">
                        {payments.length ? (
                            payments.map((payment) => (
                                <PaymentRow
                                    key={
                                        payment._id ||
                                        payment
                                            .purchaseRequestId
                                            ?._id
                                    }
                                    payment={payment}
                                    selected={
                                        selectedPayment ===
                                        payment
                                    }
                                    onClick={() =>
                                        setSelectedPayment(
                                            payment
                                        )
                                    }
                                />
                            ))
                        ) : (
                            <EmptyState />
                        )}
                    </div>
                </PanelSection>
            </div>

            {selectedPayment && (
                <PaymentModal
                    payment={selectedPayment}
                    onClose={closeModal}
                    onConfirm={confirmPayment}
                />
            )}
        </>
    );
}

function PaymentRow({
    payment,
    selected,
    onClick,
}) {
    const purchase =
        payment?.purchaseRequestId || {};

    const paymentState =
        payment?.payment || {};

    const customer =
        purchase?.customer || {};

    const items = Array.isArray(
        purchase?.items
    )
        ? purchase.items
        : [];

    const customerName =
        customer?.name || 'Customer';

    const customerType =
        customer?.type ||
        purchase?.customerType ||
        '—';

    const paymentStatus =
        paymentState?.status || 'PENDING';

    const paymentType =
        purchase?.paymentType || 'CASH';

    const totalAmount =
        getDecimalValue(
            purchase?.totalAmount
        ) ?? 0;

    const amountPaid =
        getDecimalValue(
            paymentState?.amountPaid
        ) ?? 0;

    const amountDue =
        getDecimalValue(
            paymentState?.amountDue
        );

    const displayAmountDue =
        amountDue !== null
            ? amountDue
            : Math.max(
                totalAmount - amountPaid,
                0
            );

    const purchaseDate =
        purchase?.createdAt ||
        payment?.createdAt;

    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={selected}
            className={`
                group relative block w-full
                border-l-4 px-5 py-5 text-left
                transition-all duration-200
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-inset
                focus-visible:ring-blue-300
                ${selected
                    ? 'border-l-blue-600 bg-blue-50'
                    : 'border-l-transparent bg-white hover:border-l-blue-400 hover:bg-blue-50/40'
                }
            `}
        >
            <div className="flex w-full items-center gap-6">
                <div
                    className={`
                        flex h-11 w-11 shrink-0 items-center
                        justify-center rounded-xl transition
                        ${selected
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600'
                        }
                    `}
                >
                    {selected ? (
                        <Check
                            size={19}
                            strokeWidth={2.5}
                        />
                    ) : (
                        <CreditCard size={19} />
                    )}
                </div>

                <div className="min-w-0 flex-[1.5]">
                    <div className="flex items-center gap-2">
                        <UserRound
                            size={14}
                            className={
                                selected
                                    ? 'text-blue-600'
                                    : 'text-slate-400 group-hover:text-blue-500'
                            }
                        />

                        <p
                            className={`
                                text-[11px] font-bold uppercase
                                tracking-[0.07em]
                                ${selected
                                    ? 'text-blue-700'
                                    : 'text-slate-500'
                                }
                            `}
                        >
                            Customer
                        </p>
                    </div>

                    <p
                        className={`
                            mt-1.5 truncate text-[15px]
                            font-bold leading-tight
                            ${selected
                                ? 'text-blue-950'
                                : 'text-slate-900 group-hover:text-blue-950'
                            }
                        `}
                    >
                        {customerName}
                    </p>

                    {selected && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-blue-600">
                            <Check
                                size={12}
                                strokeWidth={3}
                            />
                            Selected for verification
                        </p>
                    )}
                </div>

                <div className="hidden min-w-[115px] flex-1 sm:block">
                    <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                        Customer type
                    </p>

                    <p className="mt-1.5 text-[13px] font-semibold text-slate-800">
                        {formatCustomerType(
                            customerType
                        )}
                    </p>
                </div>

                <div className="hidden min-w-[170px] flex-1 md:block">
                    <div className="flex items-center gap-2">
                        <CalendarDays
                            size={14}
                            className="text-slate-400"
                        />

                        <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                            Purchase date
                        </p>
                    </div>

                    <p className="mt-1.5 text-[13px] font-medium text-slate-800">
                        {formatDate(
                            purchaseDate
                        )}
                    </p>
                </div>

                <div className="hidden min-w-[85px] flex-1 lg:block">
                    <div className="flex items-center gap-2">
                        <Package
                            size={14}
                            className="text-slate-400"
                        />

                        <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                            Items
                        </p>
                    </div>

                    <p className="mt-1.5 text-[13px] font-semibold text-slate-800">
                        {items.length}{' '}
                        {items.length === 1
                            ? 'item'
                            : 'items'}
                    </p>
                </div>

                <div className="hidden min-w-[130px] flex-1 lg:block">
                    <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                        Payment
                    </p>

                    <div className="mt-1.5 flex items-center gap-2">
                        <span className="text-[12px] font-bold uppercase text-slate-800">
                            {paymentType}
                        </span>

                        <PaymentStatus
                            status={
                                paymentStatus
                            }
                        />
                    </div>
                </div>

                <div className="min-w-[155px] shrink-0 text-right">
                    <p
                        className={`
                            text-[17px] font-extrabold tracking-tight
                            ${selected
                                ? 'text-blue-950'
                                : 'text-slate-900'
                            }
                        `}
                    >
                        {money(totalAmount)}
                    </p>

                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        Purchase total
                    </p>

                    {displayAmountDue > 0 && (
                        <p className="mt-1.5 text-[11px] font-bold text-amber-600">
                            {money(
                                displayAmountDue
                            )}{' '}
                            due
                        </p>
                    )}
                </div>

                <div
                    className={`
                        flex h-10 w-10 shrink-0 items-center
                        justify-center rounded-lg transition-all
                        ${selected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-400 group-hover:bg-blue-600 group-hover:text-white'
                        }
                    `}
                >
                    {selected ? (
                        <Check
                            size={18}
                            strokeWidth={2.5}
                        />
                    ) : (
                        <ChevronRight
                            size={19}
                            className="transition-transform group-hover:translate-x-0.5"
                        />
                    )}
                </div>
            </div>

            <div className="mt-4 ml-[59px] flex flex-wrap items-center gap-x-5 gap-y-2 sm:hidden">
                <MobileMeta
                    label="Type"
                    value={formatCustomerType(
                        customerType
                    )}
                />

                <MobileMeta
                    label="Items"
                    value={`${items.length} ${items.length === 1
                            ? 'item'
                            : 'items'
                        }`}
                />

                <MobileMeta
                    label="Date"
                    value={formatDate(
                        purchaseDate
                    )}
                />

                <MobileMeta
                    label="Payment"
                    value={paymentType}
                />

                <PaymentStatus
                    status={paymentStatus}
                />
            </div>
        </button>
    );
}

function MobileMeta({ label, value }) {
    return (
        <div>
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {label}
            </span>

            <span className="ml-1.5 text-[11px] font-semibold text-slate-800">
                {value}
            </span>
        </div>
    );
}

function PaymentStatus({ status }) {
    const styles = {
        PENDING:
            'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
        PARTIALLY_PAID:
            'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
        PAID:
            'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
        FAILED:
            'bg-red-50 text-red-700 ring-1 ring-red-200',
        REFUNDED:
            'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    };

    const normalized =
        String(status || 'PENDING').toUpperCase();

    return (
        <span
            className={`
                rounded-full px-2.5 py-1
                text-[9px] font-bold uppercase tracking-wide
                ${styles[normalized] ||
                'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                }
            `}
        >
            {normalized.replace(/_/g, ' ')}
        </span>
    );
}

function PaymentModal({
    payment,
    onClose,
    onConfirm,
}) {
    const handleBackdropClick = (event) => {
        if (
            event.target ===
            event.currentTarget
        ) {
            onClose();
        }
    };

    const purchase =
        payment?.purchaseRequestId || {};

    const customer =
        purchase?.customer || {};

    const items = Array.isArray(
        purchase?.items
    )
        ? purchase.items
        : [];

    const customerName =
        customer?.name || 'Customer';

    const customerType =
        customer?.type ||
        purchase?.customerType ||
        '—';

    const totalAmount =
        getDecimalValue(
            purchase?.totalAmount
        ) ?? 0;

    const paymentStatus =
        payment?.payment?.status ||
        'PENDING';

    const paymentType =
        purchase?.paymentType || 'CASH';

    const purchaseDate =
        purchase?.createdAt ||
        payment?.createdAt;

    return (
        <div
            className="
                fixed inset-0 z-50
                flex items-center justify-center
                bg-slate-950/50
                p-3
                backdrop-blur-[3px]
                sm:p-5
                lg:p-6
            "
            onMouseDown={handleBackdropClick}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="
                    flex
                    h-[94vh]
                    w-[calc(100vw-24px)]
                    max-w-[1400px]
                    flex-col
                    overflow-hidden
                    rounded-2xl
                    border border-slate-200
                    bg-white
                    shadow-2xl
                    sm:w-[calc(100vw-40px)]
                    lg:w-[94vw]
                    xl:w-[92vw]
                "
            >
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5 lg:px-8">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                            <CreditCard size={21} />
                        </div>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                                    Payment Verification
                                </h3>

                                <PaymentStatus
                                    status={
                                        paymentStatus
                                    }
                                />
                            </div>

                            <p className="mt-1 text-sm font-medium text-slate-500">
                                Review this purchase before confirming the payment.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close payment verification"
                        className="
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-lg
                            text-slate-400
                            transition
                            hover:bg-slate-100
                            hover:text-slate-800
                        "
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="shrink-0 border-b border-slate-200 bg-slate-50 px-6 py-6 lg:px-8">
                    <div className="mb-5 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check
                                size={13}
                                strokeWidth={3}
                            />
                        </span>

                        <p className="text-xs font-bold uppercase tracking-[0.1em] text-blue-700">
                            Selected purchase
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                        <SummaryItem
                            label="Customer"
                            value={customerName}
                        />

                        <SummaryItem
                            label="Customer type"
                            value={formatCustomerType(
                                customerType
                            )}
                        />

                        <SummaryItem
                            label="Purchase date"
                            value={formatDate(
                                purchaseDate
                            )}
                        />

                        <SummaryItem
                            label="Items"
                            value={`${items.length} ${items.length === 1
                                    ? 'item'
                                    : 'items'
                                }`}
                        />

                        <SummaryItem
                            label="Purchase total"
                            value={money(
                                totalAmount
                            )}
                            emphasize
                        />
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                        <div className="flex items-center gap-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                Payment method
                            </span>

                            <span className="rounded-md bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase text-slate-700 ring-1 ring-slate-200">
                                {paymentType}
                            </span>
                        </div>

                        <span className="text-xs font-semibold text-blue-600">
                            This purchase is currently selected
                        </span>
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="px-6 py-6 lg:px-8 lg:py-7">
                        <PaymentDetail
                            payment={payment}
                            onBack={onClose}
                            onConfirm={onConfirm}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function SummaryItem({
    label,
    value,
    emphasize = false,
}) {
    return (
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {label}
            </p>

            <p
                className={`
                    mt-1.5 truncate
                    ${emphasize
                        ? 'text-base font-extrabold tracking-tight text-slate-950'
                        : 'text-sm font-semibold text-slate-800'
                    }
                `}
            >
                {value || '—'}
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={21} />
            </div>

            <p className="mt-4 text-sm font-bold text-slate-800">
                No pending payments
            </p>

            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                All purchase payments have been verified and processed.
            </p>
        </div>
    );
}

function getDecimalValue(value) {
    if (
        value === undefined ||
        value === null
    ) {
        return null;
    }

    if (
        typeof value === 'object' &&
        value.$numberDecimal !== undefined
    ) {
        const number = Number(
            value.$numberDecimal
        );

        return Number.isNaN(number)
            ? null
            : number;
    }

    const number = Number(value);

    return Number.isNaN(number)
        ? null
        : number;
}

function formatCustomerType(type) {
    if (!type) return '—';

    const normalized =
        String(type).toUpperCase();

    if (normalized === 'BUSINESS') {
        return 'Business';
    }

    if (normalized === 'INDIVIDUAL') {
        return 'Individual';
    }

    return normalized
        .replace(/_/g, ' ')
        .replace(
            /\b\w/g,
            (letter) =>
                letter.toUpperCase()
        );
}

function formatDate(value) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat(
        'en-GH',
        {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }
    ).format(date);
}