'use client';

import {
    ChevronDown,
    Minus,
    Package,
    Plus,
    Tag,
    Trash2
} from 'lucide-react';

import { money } from './CARTUTILS';

export default function CartItem({
    item,
    expanded,
    onToggle,
    onUpdateQty,
    onRemove
}) {
    const currency = item.currency || 'GHS';

    const unitPrice = Number(
        item.discountedUnitPrice ??
        item.unitPrice ??
        0
    );

    const originalPrice = Number(
        item.originalUnitPrice || 0
    );

    const discounted =
        Number(item.discountAmount || 0) > 0;

    const hasOldPrice =
        discounted &&
        originalPrice > unitPrice;

    return (
        <article
            className={`overflow-hidden rounded-2xl border bg-white transition-all ${expanded
                    ? 'border-indigo-300 shadow-sm'
                    : 'border-slate-200 hover:border-indigo-200'
                }`}
        >
            {/* =========================================================
                MAIN ITEM ROW
            ========================================================== */}
            <div className="px-4 py-4 sm:px-5 lg:px-6">
                <div
                    className="
                        grid
                        min-w-0
                        grid-cols-[minmax(0,1fr)_auto]
                        items-center
                        gap-4
                        md:grid-cols-[minmax(220px,1fr)_auto_auto_auto]
                        md:gap-6
                        lg:gap-8
                    "
                >
                    {/* =================================================
                        PRODUCT
                    ================================================== */}
                    <button
                        type="button"
                        onClick={onToggle}
                        className="flex min-w-0 items-center gap-3 text-left cursor-pointer sm:gap-4"
                    >
                        <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${expanded
                                    ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                                    : 'border-slate-200 bg-slate-50 text-slate-400'
                                }`}
                        >
                            <Package size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                            {/* SKU / VARIANT */}
                            <div className="flex min-w-0 items-center gap-2">
                                <span className="max-w-[120px] shrink-0 truncate rounded-md bg-indigo-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-indigo-700">
                                    {item.sku || 'NO SKU'}
                                </span>

                                {item.variantName && (
                                    <span className="min-w-0 truncate text-xs text-slate-400">
                                        {item.variantName}
                                    </span>
                                )}
                            </div>

                            {/* NAME */}
                            <h4 className="mt-1.5 truncate text-sm font-bold text-slate-900">
                                {item.name}
                            </h4>

                            {/* CATEGORY / DISCOUNT */}
                            <div className="mt-1 flex min-w-0 items-center gap-2">
                                {item.category && (
                                    <span className="min-w-0 truncate text-[11px] text-slate-400">
                                        {item.category}
                                    </span>
                                )}

                                {discounted && (
                                    <span className="shrink-0 text-[11px] font-semibold text-emerald-600">
                                        Discount
                                    </span>
                                )}
                            </div>
                        </div>
                    </button>

                    {/* =================================================
                        QUANTITY
                    ================================================== */}
                    <div className="hidden md:flex md:min-w-[108px] md:items-center md:justify-center">
                        <QtyControl
                            item={item}
                            onUpdateQty={onUpdateQty}
                        />
                    </div>

                    {/* =================================================
                        PRICE + TOTAL
                    ================================================== */}
                    <div className="hidden items-center gap-8 lg:flex xl:gap-12">

                        {/* UNIT PRICE */}
                        <div className="min-w-[120px]">
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                Unit price
                            </p>

                            <div className="mt-1">
                                {hasOldPrice && (
                                    <p className="font-mono text-[11px] text-slate-400 line-through">
                                        {money(
                                            originalPrice,
                                            currency
                                        )}
                                    </p>
                                )}

                                <p className="whitespace-nowrap font-mono text-sm font-bold text-slate-900">
                                    {money(
                                        unitPrice,
                                        currency
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* TOTAL */}
                        <div className="min-w-[120px] text-right">
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                Total
                            </p>

                            <p className="mt-1 whitespace-nowrap font-mono text-base font-bold text-slate-900 lg:text-lg">
                                {money(
                                    item.subtotal,
                                    currency
                                )}
                            </p>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                                {item.qty}{' '}
                                {item.qty === 1
                                    ? 'unit'
                                    : 'units'}
                            </p>
                        </div>
                    </div>

                    {/* =================================================
                        TABLET TOTAL
                    ================================================== */}
                    <div className="min-w-[100px] text-right lg:hidden">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                            Total
                        </p>

                        <p className="mt-1 whitespace-nowrap font-mono text-base font-bold text-slate-900">
                            {money(
                                item.subtotal,
                                currency
                            )}
                        </p>

                        <p className="mt-0.5 text-[10px] text-slate-400">
                            {item.qty}{' '}
                            {item.qty === 1
                                ? 'unit'
                                : 'units'}
                        </p>
                    </div>

                    {/* =================================================
                        ACTIONS
                    ================================================== */}
                    <div className="flex shrink-0 items-center gap-1 border-l border-slate-100 pl-3 sm:gap-1.5 sm:pl-4">

                        {/* EXPAND / COLLAPSE */}
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-label={
                                expanded
                                    ? 'Collapse item'
                                    : 'Expand item'
                            }
                            title={
                                expanded
                                    ? 'Collapse item'
                                    : 'Expand item'
                            }
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${expanded
                                    ? 'bg-indigo-50 text-indigo-600'
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                                }`}
                        >
                            <ChevronDown
                                size={17}
                                className={`transition-transform duration-200 ${expanded
                                        ? 'rotate-180'
                                        : ''
                                    }`}
                            />
                        </button>

                        {/* REMOVE */}
                        <button
                            type="button"
                            onClick={() =>
                                onRemove(item.cartId)
                            }
                            title="Remove item"
                            aria-label="Remove item"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                </div>
            </div>

            {/* =========================================================
                MOBILE QUANTITY
            ========================================================== */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-3 md:hidden">
                <div>
                    <p className="text-xs font-bold text-slate-700">
                        Quantity
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                        Adjust quantity
                    </p>
                </div>

                <QtyControl
                    item={item}
                    onUpdateQty={onUpdateQty}
                />
            </div>

            {/* =========================================================
                EXPANDED DETAILS
            ========================================================== */}
            {expanded && (
                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 sm:px-5 lg:px-6">

                    <div className="grid gap-3 sm:grid-cols-3">

                        {/* QUANTITY INFORMATION */}
                        <InfoCard title="Quantity">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="font-mono text-sm font-bold text-slate-900">
                                        {item.qty}
                                    </p>

                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                        {item.qty === 1
                                            ? 'unit'
                                            : 'units'}{' '}
                                        in cart
                                    </p>
                                </div>

                                <span className="rounded-md bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">
                                    Current
                                </span>
                            </div>
                        </InfoCard>

                        {/* PRICING */}
                        <InfoCard title="Pricing">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    {hasOldPrice && (
                                        <p className="font-mono text-[11px] text-slate-400 line-through">
                                            {money(
                                                originalPrice,
                                                currency
                                            )}
                                        </p>
                                    )}

                                    <p className="font-mono text-sm font-bold text-slate-900">
                                        {money(
                                            unitPrice,
                                            currency
                                        )}
                                    </p>
                                </div>

                                {discounted && (
                                    <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-600">
                                        Saved{' '}
                                        {money(
                                            item.discountAmount,
                                            currency
                                        )}
                                    </span>
                                )}
                            </div>
                        </InfoCard>

                        {/* LINE TOTAL */}
                        <InfoCard title="Line Total">
                            <p className="font-mono text-base font-bold text-slate-900">
                                {money(
                                    item.subtotal,
                                    currency
                                )}
                            </p>

                            <p className="mt-0.5 text-[11px] text-slate-400">
                                {item.qty}{' '}
                                {item.qty === 1
                                    ? 'unit'
                                    : 'units'}{' '}
                                ×{' '}
                                {money(
                                    unitPrice,
                                    currency
                                )}
                            </p>
                        </InfoCard>
                    </div>

                    {/* =================================================
                        VOLUME PRICING
                    ================================================== */}
                    {item.appliedTier && (
                        <div className="mt-3 flex flex-col gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">

                            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                                <Tag size={12} />
                                Volume pricing
                            </span>

                            <span className="text-[11px] font-medium text-indigo-600">
                                Tier{' '}
                                {item.appliedTier.minRange}+
                                {' · '}
                                {money(
                                    item.appliedTier.tierPrice,
                                    currency
                                )}
                                {' / unit'}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

/* =============================================================
   QUANTITY CONTROL
============================================================= */

function QtyControl({
    item,
    onUpdateQty
}) {
    return (
        <div className="inline-flex h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">

            {/* DECREASE */}
            <button
                type="button"
                onClick={() =>
                    onUpdateQty(
                        item.cartId,
                        -1
                    )
                }
                aria-label="Decrease quantity"
                title="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
                <Minus size={12} />
            </button>

            {/* CURRENT QUANTITY */}
            <span className="flex h-8 min-w-[34px] items-center justify-center px-1 text-center font-mono text-xs font-bold text-slate-900">
                {item.qty}
            </span>

            {/* INCREASE */}
            <button
                type="button"
                onClick={() =>
                    onUpdateQty(
                        item.cartId,
                        1
                    )
                }
                aria-label="Increase quantity"
                title="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
            >
                <Plus size={12} />
            </button>
        </div>
    );
}

/* =============================================================
   INFO CARD
============================================================= */

function InfoCard({
    title,
    children
}) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                {title}
            </p>

            <div className="mt-2">
                {children}
            </div>
        </div>
    );
}