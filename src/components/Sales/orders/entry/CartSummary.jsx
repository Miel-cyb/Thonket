'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
    Boxes,
    ChevronDown,
    ChevronLeft,
    Package,
    ShieldAlert
} from 'lucide-react';

import { calculateVariantPricing } from '@/utils/calculate_product_pricing';

import CartItem from './CartItem';
import CheckoutPanel from './CheckoutPanel';
import { coordsFrom, idOf, money } from './CARTUTILS';

// This component provides a summary of the items in the cart, including their quantities, prices, and total cost. It also allows for the selection of a payment method and the confirmation of the order. The component handles both individual and business customers, with specific logic for managing branches and locations for business customers.
export default function CartSummary({
    cart = [],
    paymentMethod,
    setPaymentMethod,
    selectedCustomer,
    onUpdateQty,
    onRemove,
    onCreateOrder,
    onBack,
    onCancel,
    onUpdateLocation
}) {
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [selectedBranchId, setSelectedBranchId] = useState(null);
    const [localCoords, setLocalCoords] = useState(null);
    const [expandedItems, setExpandedItems] = useState({});
    const [orderRef] = useState(
        () => `#INV-${Date.now().toString().slice(-5)}`
    );

    const customerType = String(selectedCustomer?.type || '')
        .trim()
        .toUpperCase();

    const isBusiness = customerType === 'BUSINESS';

    const phone = selectedCustomer?.contactInfo?.phone || '';
    const email = selectedCustomer?.contactInfo?.email || '';
    const customerCode = selectedCustomer?.customerCode || 'N/A';

    /* CUSTOMER */
    const branches = useMemo(
        () =>
            isBusiness && Array.isArray(selectedCustomer?.branches)
                ? selectedCustomer.branches.filter(
                    branch => branch && branch.isActive !== false
                )
                : [],
        [selectedCustomer, isBusiness]
    );

    const defaultBranch = useMemo(() => {
        if (!branches.length) return null;

        const defaultId = String(
            selectedCustomer?.defaultBranchId || ''
        );

        return (
            branches.find(branch => idOf(branch) === defaultId) ||
            branches[0]
        );
    }, [branches, selectedCustomer?.defaultBranchId]);

    const selectedBranch = useMemo(() => {
        if (!isBusiness || !branches.length) return null;

        return (
            branches.find(
                branch => idOf(branch) === String(selectedBranchId || '')
            ) ||
            defaultBranch ||
            branches[0]
        );
    }, [
        branches,
        defaultBranch,
        selectedBranchId,
        isBusiness
    ]);

    const branchCoords = useMemo(
        () => coordsFrom(selectedBranch?.location),
        [selectedBranch]
    );

    useEffect(() => {
        if (!isBusiness) {
            setSelectedBranchId(null);
            setLocalCoords(null);
            setIsMapOpen(false);
            return;
        }

        setSelectedBranchId(
            defaultBranch ? idOf(defaultBranch) : null
        );
    }, [
        selectedCustomer?._id,
        selectedCustomer?.id,
        isBusiness,
        defaultBranch
    ]);

    useEffect(() => {
        if (!isBusiness || !selectedBranch) {
            setLocalCoords(null);
            return;
        }

        setLocalCoords(branchCoords);

        onUpdateLocation?.({
            branchId: idOf(selectedBranch),
            branch: selectedBranch,
            coordinates: branchCoords
        });
    }, [
        selectedBranch,
        branchCoords,
        isBusiness,
        onUpdateLocation
    ]);

    const hasCoordinates =
        isBusiness &&
        Number.isFinite(localCoords?.lat) &&
        Number.isFinite(localCoords?.lng);

    const handleConfirmLocation = data => {
        const coordinates = coordsFrom(data?.coordinates);

        if (!coordinates || !selectedBranch) return;

        setLocalCoords(coordinates);

        onUpdateLocation?.({
            ...data,
            branchId: idOf(selectedBranch),
            branch: selectedBranch,
            coordinates
        });

        setIsMapOpen(false);
    };

    /* CART */
    const pricedCart = useMemo(
        () =>
            cart.map(item => {
                const pricing = calculateVariantPricing(
                    item,
                    Math.max(0, Number(item.qty || 0))
                );

                return {
                    ...item,
                    qty: pricing.quantity,
                    unitPrice: pricing.unitPrice,
                    originalUnitPrice: pricing.originalUnitPrice,
                    discountedUnitPrice: pricing.discountedUnitPrice,
                    discountAmount: pricing.discountAmount,
                    subtotal: pricing.subtotal,
                    appliedTier: pricing.appliedTier,
                    discount: pricing.discount
                };
            }),
        [cart]
    );

    const totals = useMemo(() => {
        const result = pricedCart.reduce(
            (acc, item) => ({
                units: acc.units + Number(item.qty || 0),
                subtotal: acc.subtotal + Number(item.subtotal || 0),
                discount: acc.discount + Number(item.discountAmount || 0)
            }),
            { units: 0, subtotal: 0, discount: 0 }
        );

        result.processing = result.subtotal * 0.05;
        result.total = result.subtotal + result.processing;

        return result;
    }, [pricedCart]);

    const canExecuteOrder =
        Boolean(selectedCustomer) &&
        pricedCart.length > 0 &&
        (!isBusiness || Boolean(selectedBranch && hasCoordinates));

    /* EXPANSION */
    const toggleItem = cartId =>
        setExpandedItems(current => ({
            ...current,
            [cartId]: !current[cartId]
        }));

    const expandAll = () =>
        setExpandedItems(
            Object.fromEntries(
                pricedCart.map(item => [item.cartId, true])
            )
        );

    const collapseAll = () => setExpandedItems({});

    const allExpanded =
        pricedCart.length > 0 &&
        pricedCart.every(item => expandedItems[item.cartId]);

    return (
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-slate-50">
            {/* HEADER */}
            <header className="flex h-[76px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 lg:px-7">
                <div className="flex min-w-0 items-center gap-4">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-4 text-xs font-bold uppercase tracking-wide text-slate-800 transition hover:bg-slate-900 hover:text-white cursor-pointer"
                    >
                        <ChevronLeft size={16} />
                        Modify Catalog
                    </button>

                    <div className="hidden h-7 w-px bg-slate-200 sm:block" />

                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 lg:text-xl">
                            Manifest Review & Checkout
                        </h2>

                        <p className="mt-0.5 truncate font-mono text-xs text-slate-400">
                            Order Ref: {orderRef}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-bold uppercase tracking-wide text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                >
                    <span className="hidden sm:inline">
                        Abort Order
                    </span>

                    <ShieldAlert size={16} />
                </button>
            </header>

            {/* CONTENT */}
            <main className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_410px] 2xl:grid-cols-[minmax(0,1fr)_440px]">
                {/* INVENTORY */}
                <section className="flex min-h-0 min-w-0 flex-col bg-slate-100/70">
                    <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-4 lg:px-7">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                                    <Package size={19} />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold uppercase text-slate-900">
                                        Order Inventory
                                    </h3>

                                    <p className="mt-1 text-xs font-medium text-slate-400">
                                        {pricedCart.length}{' '}
                                        {pricedCart.length === 1
                                            ? 'product'
                                            : 'products'}{' '}
                                        · {totals.units}{' '}
                                        {totals.units === 1
                                            ? 'unit'
                                            : 'units'}
                                    </p>
                                </div>
                            </div>

                            <div className="hidden items-center gap-2 sm:flex">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        Subtotal
                                    </p>

                                    <p className="font-mono text-sm font-bold text-slate-900">
                                        {money(totals.subtotal)}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-400">
                                        Units
                                    </p>

                                    <p className="text-sm font-bold text-indigo-700">
                                        {totals.units}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {pricedCart.length > 0 && (
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                <span className="text-xs font-medium text-slate-400">
                                    {allExpanded
                                        ? 'All products expanded'
                                        : `${Object.values(expandedItems).filter(Boolean).length} of ${pricedCart.length} expanded`}
                                </span>

                                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                                    <button
                                        type="button"
                                        onClick={expandAll}
                                        disabled={allExpanded}
                                        className={`rounded-md px-3 py-1.5 text-[10px] font-bold uppercase transition ${allExpanded
                                            ? 'cursor-default text-slate-300'
                                            : 'text-indigo-600 hover:bg-white'
                                            }`}
                                    >
                                        Expand All
                                    </button>

                                    <button
                                        type="button"
                                        onClick={collapseAll}
                                        disabled={
                                            Object.values(
                                                expandedItems
                                            ).filter(Boolean).length === 0
                                        }
                                        className="rounded-md px-3 py-1.5 text-[10px] font-bold uppercase text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:cursor-default disabled:text-slate-300"
                                    >
                                        Collapse All
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* LIST */}
                    <div className="min-h-0 flex-1 overflow-y-auto p-4 custom-scrollbar lg:p-6">
                        {pricedCart.length ? (
                            <div className="space-y-3">
                                {pricedCart.map(item => (
                                    <CartItem
                                        key={item.cartId}
                                        item={item}
                                        expanded={Boolean(
                                            expandedItems[item.cartId]
                                        )}
                                        onToggle={() =>
                                            toggleItem(item.cartId)
                                        }
                                        onUpdateQty={onUpdateQty}
                                        onRemove={onRemove}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyInventory />
                        )}
                    </div>
                </section>

                {/* CHECKOUT */}
                <CheckoutPanel
                    selectedCustomer={selectedCustomer}
                    customerType={customerType}
                    isBusiness={isBusiness}
                    phone={phone}
                    email={email}
                    customerCode={customerCode}
                    branches={branches}
                    selectedBranch={selectedBranch}
                    selectedBranchId={selectedBranchId}
                    setSelectedBranchId={setSelectedBranchId}
                    localCoords={localCoords}
                    hasCoordinates={hasCoordinates}
                    isMapOpen={isMapOpen}
                    setIsMapOpen={setIsMapOpen}
                    handleConfirmLocation={handleConfirmLocation}
                    paymentMethod={paymentMethod}
                    setPaymentMethod={setPaymentMethod}
                    totals={totals}
                    canExecuteOrder={canExecuteOrder}
                    onCreateOrder={onCreateOrder}
                />
            </main>
        </div>
    );
}

function EmptyInventory() {
    return (
        <div className="flex h-full min-h-[350px] flex-col items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Boxes size={30} className="text-slate-300" />
            </div>

            <p className="mt-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                No Items Allocated
            </p>

            <p className="mt-1 text-xs text-slate-400">
                Return to the catalog to add products
            </p>
        </div>
    );
}