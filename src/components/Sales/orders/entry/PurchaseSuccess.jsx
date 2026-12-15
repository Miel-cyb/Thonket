import React, { useMemo } from 'react';
import {
    ArrowLeft,
    CheckCircle2,
    CreditCard,
    Loader2,
    MessageSquare,
    Package,
    Phone,
    Printer,
    Receipt,
    User
} from 'lucide-react';

const COMPANY_NAME = 'Thonket Company Ltd';

const money = value => {
    const number = Number(value);

    return Number.isFinite(number)
        ? new Intl.NumberFormat('en-GH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(number)
        : '0.00';
};

export default function PurchaseSuccess({
    purchase,
    purchaseCode,
    isLoading,
    isSendingSms,
    smsSent,
    error,
    onRetry,
    onSendSms,
    onPrint,
    onNewPurchase
}) {
    const request = purchase?.purchaseRequest;
    const state = purchase?.purchaseState;

    const items = useMemo(
        () => request?.items || [],
        [request]
    );

    const customer = request?.customer || {};
    const code = request?.purchaseCode || purchaseCode;
    const currency = request?.currency || 'GHS';

    const payment = state?.payment || {};

    if (isLoading) {
        return (
            <div className="flex min-h-full items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader2
                        size={30}
                        className="mx-auto animate-spin text-slate-400"
                    />

                    <p className="mt-4 text-sm font-semibold text-slate-700">
                        Retrieving purchase...
                    </p>

                    <p className="mt-1 font-mono text-xs text-slate-400">
                        {purchaseCode || '—'}
                    </p>
                </div>
            </div>
        );
    }

    if (!request) {
        return (
            <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <Receipt
                        size={34}
                        className="mx-auto text-rose-500"
                    />

                    <h2 className="mt-4 text-lg font-bold text-slate-900">
                        Purchase unavailable
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        {error ||
                            'The purchase could not be retrieved.'}
                    </p>

                    <button
                        type="button"
                        onClick={onRetry}
                        className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold uppercase tracking-wide text-white hover:bg-slate-800"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const paymentStatus =
        payment.status || 'PENDING';

    const amountDue =
        payment.amountDue ??
        request.totalAmount;

    return (
        <>
            <main className="min-h-full overflow-y-auto bg-slate-50 print:hidden">
                <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-10">

                    {/* =====================================================
                        SUCCESS HEADER
                    ====================================================== */}
                    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div className="p-6 sm:p-8">
                            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
                                        <CheckCircle2
                                            size={30}
                                            className="text-emerald-600"
                                        />
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600">
                                            Purchase Created
                                        </p>

                                        <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                                            Purchase created successfully
                                        </h1>

                                        <p className="mt-1 text-sm text-slate-500">
                                            The customer can now proceed to payment.
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-2xl bg-slate-900 px-6 py-4 text-center sm:min-w-[220px]">
                                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                                        Purchase Code
                                    </p>

                                    <p className="mt-1 font-mono text-xl font-bold tracking-wide text-white">
                                        {code}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid border-t border-slate-100 sm:grid-cols-2">
                            <div className="p-5 sm:px-8">
                                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                                    Payment Status
                                </p>

                                <div className="mt-2 flex items-center gap-2">
                                    <span
                                        className={`h-2.5 w-2.5 rounded-full ${paymentStatus === 'PAID'
                                            ? 'bg-emerald-500'
                                            : 'bg-amber-500'
                                            }`}
                                    />

                                    <span className="text-sm font-bold uppercase text-slate-800">
                                        {paymentStatus}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 p-5 sm:border-l sm:border-t-0 sm:px-8">
                                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                                    Amount Due
                                </p>

                                <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                                    {money(amountDue)} {currency}
                                </p>
                            </div>
                        </div>
                    </section>

                    {error && (
                        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                            {error}
                        </div>
                    )}

                    {/* =====================================================
                        CUSTOMER + HANDOFF
                    ====================================================== */}
                    <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
                                    <User
                                        size={19}
                                        className="text-slate-600"
                                    />
                                </div>

                                <div>
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                        Customer
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-slate-900">
                                        {customer.name || 'Customer'}
                                    </p>

                                    {customer.phone && (
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                            <Phone size={12} />
                                            {customer.phone}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 rounded-2xl bg-slate-50 p-5">
                                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                                    <div>
                                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                            Customer Payment Reference
                                        </p>

                                        <p className="mt-2 font-mono text-2xl font-bold tracking-wide text-slate-900">
                                            {code}
                                        </p>
                                    </div>

                                    <div className="sm:text-right">
                                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                            Payment Type
                                        </p>

                                        <p className="mt-1 text-sm font-bold uppercase text-slate-800">
                                            {request.paymentType}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CUSTOMER HANDOFF */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-2">
                                <Receipt
                                    size={16}
                                    className="text-slate-500"
                                />

                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                    Customer Handoff
                                </p>
                            </div>

                            <p className="mt-3 text-sm leading-5 text-slate-500">
                                Give the customer the purchase code
                                or a printed payment slip.
                            </p>

                            <div className="mt-5 space-y-3">
                                <button
                                    type="button"
                                    onClick={onSendSms}
                                    disabled={
                                        isSendingSms ||
                                        smsSent ||
                                        !customer.phone
                                    }
                                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                                >
                                    {isSendingSms ? (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <MessageSquare size={16} />
                                    )}

                                    {smsSent
                                        ? 'Purchase Code Sent'
                                        : 'Send Purchase Code'}
                                </button>

                                <button
                                    type="button"
                                    onClick={onPrint}
                                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold uppercase tracking-wide text-slate-700 transition hover:bg-slate-50"
                                >
                                    <Printer size={16} />
                                    Print Payment Slip
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* =====================================================
                        PAYMENT DETAILS
                    ====================================================== */}
                    <section className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <SectionHeader
                            icon={CreditCard}
                            title="Payment Details"
                        />

                        <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
                            <Detail
                                label="Payment Type"
                                value={request.paymentType}
                            />

                            <Detail
                                label="Currency"
                                value={currency}
                            />

                            <Detail
                                label="Amount Paid"
                                value={`${money(
                                    payment.amountPaid
                                )} ${currency}`}
                            />

                            <Detail
                                label="Amount Due"
                                value={`${money(
                                    amountDue
                                )} ${currency}`}
                            />
                        </div>
                    </section>

                    {/* =====================================================
                        PURCHASE ITEMS
                    ====================================================== */}
                    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <SectionHeader
                            icon={Package}
                            title="Purchase Items"
                        />

                        <div className="overflow-x-auto">
                            <div className="min-w-[600px]">
                                <div className="grid grid-cols-[1fr_80px_150px] bg-slate-50 px-6 py-3 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                    <span>Product</span>
                                    <span className="text-right">
                                        Qty
                                    </span>
                                    <span className="text-right">
                                        Amount
                                    </span>
                                </div>

                                {items.map((item, index) => (
                                    <div
                                        key={
                                            item._id ||
                                            item.productVariantId ||
                                            index
                                        }
                                        className="grid grid-cols-[1fr_80px_150px] border-t border-slate-100 px-6 py-4"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {item.productName}
                                            </p>

                                            {item.sku && (
                                                <p className="mt-1 font-mono text-[10px] text-slate-400">
                                                    {item.sku}
                                                </p>
                                            )}
                                        </div>

                                        <p className="text-right text-sm font-semibold text-slate-700">
                                            {item.quantity}
                                        </p>

                                        <p className="text-right font-mono text-sm font-bold text-slate-900">
                                            {money(item.lineTotal)}{' '}
                                            {currency}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* =====================================================
                        TOTALS
                    ====================================================== */}
                    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="ml-auto max-w-md space-y-3">
                            <AmountRow
                                label="Subtotal"
                                value={request.subtotalAmount}
                                currency={currency}
                            />

                            <AmountRow
                                label="Discount"
                                value={request.discountAmount}
                                currency={currency}
                                negative
                            />

                            <AmountRow
                                label="Tax"
                                value={request.taxAmount}
                                currency={currency}
                            />

                            <AmountRow
                                label="Processing"
                                value={request.processingAmount}
                                currency={currency}
                            />

                            <div className="mt-4 flex items-end justify-between border-t border-slate-200 pt-5">
                                <div>
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                        Total Payment Due
                                    </p>

                                    <p className="mt-1 text-sm font-bold uppercase text-slate-900">
                                        {request.paymentType}
                                    </p>
                                </div>

                                <p className="font-mono text-2xl font-bold text-slate-900">
                                    {money(request.totalAmount)}{' '}
                                    {currency}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* =====================================================
                        ACTIONS
                    ====================================================== */}
                    <div className="flex flex-col-reverse gap-3 py-6 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onNewPurchase}
                            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold uppercase tracking-wide text-slate-700 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={16} />
                            New Purchase
                        </button>

                        <button
                            type="button"
                            onClick={onPrint}
                            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-slate-800"
                        >
                            <Printer size={16} />
                            Print Payment Slip
                        </button>
                    </div>
                </div>
            </main>

            <CustomerPaymentSlip
                request={request}
                customer={customer}
                items={items}
            />
        </>
    );
}

/* ================================================================
   PRINTABLE CUSTOMER PAYMENT SLIP
   ================================================================ */

function CustomerPaymentSlip({
    request,
    customer,
    items
}) {
    const currency = request.currency || 'GHS';

    return (
        <div className="hidden print:block">
            <div className="mx-auto w-full max-w-[760px] px-8 py-6 font-mono text-[11px] leading-tight text-black">

                {/* COMPANY */}
                <div className="text-center">
                    <h1 className="text-[22px] font-bold tracking-tight">
                        {COMPANY_NAME}
                    </h1>

                    <p className="mt-1 text-[14px] font-bold uppercase tracking-wide">
                        Customer Purchase & Payment Slip
                    </p>

                    <p className="mt-1 text-[10px] uppercase tracking-widest">
                        Official Payment Document
                    </p>
                </div>

                <PrintDivider />

                {/* PURCHASE INFORMATION */}
                <div className="grid grid-cols-2 gap-x-10 gap-y-2">
                    <PrintRow
                        label="Purchase Code"
                        value={request.purchaseCode}
                    />

                    <PrintRow
                        label="Payment Type"
                        value={request.paymentType}
                    />

                    <PrintRow
                        label="Customer"
                        value={customer.name || 'Customer'}
                    />

                    <PrintRow
                        label="Phone"
                        value={customer.phone || 'N/A'}
                    />

                    <PrintRow
                        label="Date"
                        value={
                            request.requestedAt
                                ? new Date(
                                    request.requestedAt
                                ).toLocaleDateString('en-GH')
                                : 'N/A'
                        }
                    />

                    <PrintRow
                        label="Currency"
                        value={currency}
                    />
                </div>

                <PrintDivider />

                {/* ITEMS */}
                <p className="mb-2 text-[11px] font-bold uppercase">
                    Purchase Items
                </p>

                <div className="grid grid-cols-[1fr_60px_140px] border-b border-black pb-1 text-[10px] font-bold uppercase">
                    <span>Product</span>
                    <span className="text-right">
                        Qty
                    </span>
                    <span className="text-right">
                        Amount
                    </span>
                </div>

                {items.map((item, index) => (
                    <div
                        key={
                            item._id ||
                            item.productVariantId ||
                            index
                        }
                        className="grid grid-cols-[1fr_60px_140px] py-1.5"
                    >
                        <span className="pr-3">
                            {item.productName}

                            {item.sku && (
                                <span className="ml-2 text-[9px]">
                                    ({item.sku})
                                </span>
                            )}
                        </span>

                        <span className="text-right">
                            {item.quantity}
                        </span>

                        <span className="text-right">
                            {money(item.lineTotal)} {currency}
                        </span>
                    </div>
                ))}

                <PrintDivider />

                {/* TOTAL */}
                <div className="flex items-center justify-between text-[17px] font-bold">
                    <span>TOTAL DUE</span>

                    <span>
                        {money(request.totalAmount)} {currency}
                    </span>
                </div>

                <PrintDivider />

                {/* CASHIER CONFIRMATION */}
                <div className="rounded border-2 border-black p-4">
                    <div className="text-center">
                        <p className="text-[13px] font-bold uppercase">
                            Cashier Payment Confirmation
                        </p>

                        <p className="mt-1 text-[10px]">
                            Complete this section when payment is received.
                        </p>
                    </div>

                    <div className="mt-4 flex justify-center">
                        <div className="flex h-16 w-44 items-center justify-center border-2 border-dashed border-black text-center">
                            <span className="text-[11px] font-bold">
                                PAID
                                <br />
                                CASHIER STAMP / SIGNATURE
                            </span>
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4">
                        <PrintLine label="Cashier" />
                        <PrintLine label="Payment Ref." />
                        <PrintLine label="Date" />
                        <PrintLine label="Time" />
                    </div>
                </div>

                <div className="mt-5 text-center">
                    <p className="text-[10px] font-semibold">
                        {COMPANY_NAME}
                    </p>

                    <p className="mt-1 text-[10px]">
                        This document confirms the purchase and
                        payment transaction.
                    </p>
                </div>
            </div>
        </div>
    );
}

/* ================================================================
   UI HELPERS
   ================================================================ */

function SectionHeader({
    icon: Icon,
    title
}) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                <Icon
                    size={17}
                    className="text-slate-600"
                />
            </div>

            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                {title}
            </h2>
        </div>
    );
}

function Detail({
    label,
    value
}) {
    return (
        <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                {label}
            </p>

            <p className="mt-1 break-all text-xs font-semibold text-slate-700">
                {value || 'N/A'}
            </p>
        </div>
    );
}

function AmountRow({
    label,
    value,
    currency,
    negative = false
}) {
    return (
        <div className="flex justify-between gap-6 text-xs">
            <span className="text-slate-500">
                {label}
            </span>

            <span
                className={`font-mono font-semibold ${negative
                    ? 'text-rose-600'
                    : 'text-slate-800'
                    }`}
            >
                {negative ? '-' : ''}
                {money(value)} {currency}
            </span>
        </div>
    );
}

function PrintDivider() {
    return (
        <div className="my-4 border-t border-dashed border-black" />
    );
}

function PrintRow({
    label,
    value
}) {
    return (
        <div className="flex justify-between gap-4">
            <span>{label}</span>

            <strong className="text-right">
                {value || 'N/A'}
            </strong>
        </div>
    );
}

function PrintLine({ label }) {
    return (
        <div className="flex items-end gap-2">
            <span className="whitespace-nowrap text-[10px]">
                {label}
            </span>

            <span className="flex-1 border-b border-black" />
        </div>
    );
}