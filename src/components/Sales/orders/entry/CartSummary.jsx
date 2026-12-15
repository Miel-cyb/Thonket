import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Boxes,
    ChevronLeft,
    Package,
    ShieldAlert
} from 'lucide-react';

import { calculateVariantPricing } from '@/utils/calculate_product_pricing';
import CartItem from './CartItem';
import CheckoutPanel from './CheckoutPanel';
import { coordsFrom, idOf, money } from './CartUtils';
import { API_ENDPOINTS } from '../../../../utils/urls';

const REQUEST_TIMEOUT = 30000;

const normalizeNumber = value => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

const normalizeMoney = value =>
    Math.round(
        (normalizeNumber(value) + Number.EPSILON) * 100
    ) / 100;

const normalizeQuantity = value =>
    Math.max(0, Math.floor(normalizeNumber(value)));

const createIdempotencyKey = () => {
    if (
        typeof crypto !== 'undefined' &&
        crypto.randomUUID
    ) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}-${Math.random()
            .toString(36)
            .slice(2)}`;
};

export default function CartSummary({
    cart = [],
    paymentMethod,
    setPaymentMethod,
    selectedCustomer,
    onUpdateQty,
    onRemove,
    onBack,
    onCancel,
    onUpdateLocation
}) {
    const navigate = useNavigate();

    const [isMapOpen, setIsMapOpen] = useState(false);
    const [selectedBranchId, setSelectedBranchId] =
        useState(null);
    const [localCoords, setLocalCoords] = useState(null);
    const [expandedItems, setExpandedItems] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [orderRef] = useState(
        () => `#INV-${Date.now().toString().slice(-5)}`
    );

    const [idempotencyKey] = useState(
        createIdempotencyKey
    );

    const organizationId = 'org_default_12345';
    const salesAgentId = 'agent_default_67890';

    const customerType = String(
        selectedCustomer?.type || ''
    )
        .trim()
        .toUpperCase();

    const normalizedPaymentMethod = String(
        paymentMethod || ''
    )
        .trim()
        .toUpperCase();

    const isBusiness = customerType === 'BUSINESS';

    const customerId =
        selectedCustomer?._id ||
        selectedCustomer?.id ||
        null;

    const phone =
        selectedCustomer?.contactInfo?.phone || '';

    const email =
        selectedCustomer?.contactInfo?.email || '';

    const customerCode =
        selectedCustomer?.customerCode || 'N/A';

    const branches = useMemo(() => {
        if (
            !isBusiness ||
            !Array.isArray(
                selectedCustomer?.branches
            )
        ) {
            return [];
        }

        return selectedCustomer.branches.filter(
            branch =>
                branch &&
                branch.isActive !== false
        );
    }, [selectedCustomer, isBusiness]);

    const defaultBranch = useMemo(() => {
        if (!branches.length) return null;

        const defaultId = String(
            selectedCustomer?.defaultBranchId || ''
        );

        return (
            branches.find(
                branch =>
                    idOf(branch) === defaultId
            ) || branches[0]
        );
    }, [
        branches,
        selectedCustomer?.defaultBranchId
    ]);

    const selectedBranch = useMemo(() => {
        if (
            !isBusiness ||
            !branches.length
        ) {
            return null;
        }

        return (
            branches.find(
                branch =>
                    idOf(branch) ===
                    String(
                        selectedBranchId || ''
                    )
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
        () =>
            coordsFrom(
                selectedBranch?.location
            ),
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
            defaultBranch
                ? idOf(defaultBranch)
                : null
        );
    }, [
        selectedCustomer?._id,
        selectedCustomer?.id,
        isBusiness,
        defaultBranch
    ]);

    useEffect(() => {
        if (
            !isBusiness ||
            !selectedBranch
        ) {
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
        const coordinates = coordsFrom(
            data?.coordinates
        );

        if (
            !coordinates ||
            !selectedBranch
        ) {
            return;
        }

        setLocalCoords(coordinates);

        onUpdateLocation?.({
            ...data,
            branchId: idOf(selectedBranch),
            branch: selectedBranch,
            coordinates
        });

        setIsMapOpen(false);
    };

    const pricedCart = useMemo(
        () =>
            cart.map(item => {
                const pricing =
                    calculateVariantPricing(
                        item,
                        normalizeQuantity(
                            item.qty
                        )
                    );

                return {
                    ...item,

                    qty: normalizeQuantity(
                        pricing.quantity
                    ),

                    unitPrice: normalizeMoney(
                        pricing.unitPrice
                    ),

                    originalUnitPrice:
                        normalizeMoney(
                            pricing.originalUnitPrice
                        ),

                    discountedUnitPrice:
                        normalizeMoney(
                            pricing.discountedUnitPrice
                        ),

                    discountAmount:
                        normalizeMoney(
                            pricing.discountAmount
                        ),

                    subtotal: normalizeMoney(
                        pricing.subtotal
                    ),

                    appliedTier:
                        pricing.appliedTier,

                    discount:
                        pricing.discount
                };
            }),
        [cart]
    );

    const totals = useMemo(() => {
        const result = pricedCart.reduce(
            (acc, item) => ({
                units:
                    acc.units +
                    normalizeQuantity(
                        item.qty
                    ),

                subtotal:
                    acc.subtotal +
                    normalizeMoney(
                        item.subtotal
                    ),

                discount:
                    acc.discount +
                    normalizeMoney(
                        item.discountAmount
                    )
            }),
            {
                units: 0,
                subtotal: 0,
                discount: 0
            }
        );

        result.subtotal =
            normalizeMoney(
                result.subtotal
            );

        result.discount =
            normalizeMoney(
                result.discount
            );

        result.total =
            normalizeMoney(
                result.subtotal -
                result.discount
            );

        return result;
    }, [pricedCart]);

    const canExecuteOrder =
        Boolean(customerId) &&
        Boolean(organizationId) &&
        Boolean(salesAgentId) &&
        ['CASH', 'CREDIT'].includes(
            normalizedPaymentMethod
        ) &&
        pricedCart.length > 0 &&
        totals.units > 0 &&
        (!isBusiness ||
            Boolean(
                selectedBranch &&
                hasCoordinates
            )) &&
        !isSubmitting;

    const buildOrderItems = () =>
        pricedCart.map(item => ({
            productId:
                item.productId ||
                item.product?._id ||
                item.product?.id,

            productVariantId:
                item.variantId ||
                item.variant?._id ||
                item.variant?.id,

            productName: String(
                item.product?.name ||
                item.name ||
                ''
            ),

            sku: String(
                item.product?.sku ||
                item.sku ||
                ''
            ),

            quantity:
                normalizeQuantity(
                    item.qty
                ),

            price: normalizeMoney(
                item.unitPrice
            ),

            lineTotal: normalizeMoney(
                item.subtotal
            ),

            discountAmount:
                normalizeMoney(
                    item.discountAmount
                )
        }));

    const buildOrderPayload = () => {
        const payload = {
            idempotencyKey,
            organizationId,
            salesAgentId,
            customerId,
            customerType,
            paymentMethod:
                normalizedPaymentMethod,
            orderRef,

            items: buildOrderItems(),

            subtotalAmount:
                normalizeMoney(
                    totals.subtotal
                ),

            discountAmount:
                normalizeMoney(
                    totals.discount
                ),

            totalAmount:
                normalizeMoney(
                    totals.total
                ),

            currency: 'GHS'
        };

        if (isBusiness) {
            payload.branchId =
                idOf(selectedBranch);

            payload.coordinates = {
                type: 'Point',
                coordinates: [
                    Number(localCoords.lng),
                    Number(localCoords.lat)
                ]
            };
        }

        return payload;
    };

    const handleCreateOrder = async () => {
        if (!canExecuteOrder) return;

        setError('');
        setIsSubmitting(true);

        const controller =
            new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            REQUEST_TIMEOUT
        );

        try {
            const response = await fetch(
                API_ENDPOINTS.PURCHASE_REQUEST,

                {
                    method: 'POST',

                    headers: {
                        'Content-Type':
                            'application/json',
                        Accept:
                            'application/json',
                        'Idempotency-Key':
                            idempotencyKey
                    },

                    body: JSON.stringify(
                        buildOrderPayload()
                    ),

                    signal: controller.signal
                }
            );

            const contentType =
                response.headers.get(
                    'content-type'
                ) || '';

            const data =
                contentType.includes(
                    'application/json'
                )
                    ? await response
                        .json()
                        .catch(() => ({}))
                    : {
                        message:
                            await response
                                .text()
                                .catch(
                                    () => ''
                                )
                    };

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    data?.error ||
                    `Purchase request failed (${response.status}).`
                );
            }

            const createdPurchase =
                data?.purchaseRequest ||
                data?.data?.purchaseRequest ||
                data?.data ||
                data;

            const purchaseCode =
                createdPurchase?.purchaseCode;

            if (!purchaseCode) {
                throw new Error(
                    'Purchase was created, but no purchase code was returned.'
                );
            }

            navigate(
                `/sales-purchase/success/${encodeURIComponent(
                    purchaseCode
                )}`,
                {
                    replace: true
                }
            );
        } catch (err) {
            console.error(
                'Purchase request error:',
                err
            );

            if (
                err?.name ===
                'AbortError'
            ) {
                setError(
                    'The purchase request timed out. Please check the purchase status before trying again.'
                );
            } else if (
                err instanceof TypeError &&
                err.message ===
                'Failed to fetch'
            ) {
                setError(
                    'Unable to connect to the purchase request service. Check that the API is running and CORS is configured correctly.'
                );
            } else {
                setError(
                    err?.message ||
                    'Unable to create purchase request.'
                );
            }
        } finally {
            clearTimeout(timeout);
            setIsSubmitting(false);
        }
    };

    const toggleItem = cartId => {
        setExpandedItems(current => ({
            ...current,
            [cartId]:
                !current[cartId]
        }));
    };

    const expandAll = () => {
        setExpandedItems(
            Object.fromEntries(
                pricedCart.map(item => [
                    item.cartId,
                    true
                ])
            )
        );
    };

    const collapseAll = () =>
        setExpandedItems({});

    const expandedCount =
        Object.values(
            expandedItems
        ).filter(Boolean).length;

    const allExpanded =
        pricedCart.length > 0 &&
        pricedCart.every(
            item =>
                expandedItems[
                item.cartId
                ]
        );

    return (
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-slate-50">
            <header className="flex h-[76px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 lg:px-7">
                <div className="flex min-w-0 items-center gap-4">
                    <button
                        type="button"
                        onClick={onBack}
                        disabled={isSubmitting}
                        className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-4 text-xs font-bold uppercase tracking-wide text-slate-800 transition hover:bg-slate-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ChevronLeft
                            size={16}
                        />
                        Modify Catalog
                    </button>

                    <div className="hidden h-7 w-px bg-slate-200 sm:block" />

                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 lg:text-xl">
                            Manifest Review &
                            Checkout
                        </h2>

                        <p className="mt-0.5 truncate font-mono text-xs text-slate-400">
                            Order Ref:{' '}
                            {orderRef}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-bold uppercase tracking-wide text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <span className="hidden sm:inline">
                        Abort Order
                    </span>

                    <ShieldAlert
                        size={16}
                    />
                </button>
            </header>

            <main className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_410px] 2xl:grid-cols-[minmax(0,1fr)_440px]">
                <section className="flex min-h-0 min-w-0 flex-col bg-slate-100/70">
                    <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-4 lg:px-7">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                                    <Package
                                        size={19}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold uppercase text-slate-900">
                                        Order Inventory
                                    </h3>

                                    <p className="mt-1 text-xs font-medium text-slate-400">
                                        {
                                            pricedCart.length
                                        }{' '}
                                        {pricedCart.length ===
                                            1
                                            ? 'product'
                                            : 'products'}{' '}
                                        ·{' '}
                                        {
                                            totals.units
                                        }{' '}
                                        {totals.units ===
                                            1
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
                                        {money(
                                            totals.subtotal
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-400">
                                        Units
                                    </p>

                                    <p className="text-sm font-bold text-indigo-700">
                                        {
                                            totals.units
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>

                        {pricedCart.length >
                            0 && (
                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                    <span className="text-xs font-medium text-slate-400">
                                        {allExpanded
                                            ? 'All products expanded'
                                            : `${expandedCount} of ${pricedCart.length} expanded`}
                                    </span>

                                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                                        <button
                                            type="button"
                                            onClick={
                                                expandAll
                                            }
                                            disabled={
                                                allExpanded
                                            }
                                            className="rounded-md px-3 py-1.5 text-[10px] font-bold uppercase text-indigo-600 hover:bg-white disabled:text-slate-300"
                                        >
                                            Expand
                                            All
                                        </button>

                                        <button
                                            type="button"
                                            onClick={
                                                collapseAll
                                            }
                                            disabled={
                                                expandedCount ===
                                                0
                                            }
                                            className="rounded-md px-3 py-1.5 text-[10px] font-bold uppercase text-slate-500 hover:bg-white disabled:text-slate-300"
                                        >
                                            Collapse
                                            All
                                        </button>
                                    </div>
                                </div>
                            )}
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="flex shrink-0 items-center border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs font-medium text-rose-700"
                        >
                            {error}
                        </div>
                    )}

                    <div className="min-h-0 flex-1 overflow-y-auto p-4 custom-scrollbar lg:p-6">
                        {pricedCart.length ? (
                            <div className="space-y-3">
                                {pricedCart.map(
                                    item => (
                                        <CartItem
                                            key={
                                                item.cartId
                                            }
                                            item={
                                                item
                                            }
                                            expanded={Boolean(
                                                expandedItems[
                                                item
                                                    .cartId
                                                ]
                                            )}
                                            onToggle={() =>
                                                toggleItem(
                                                    item.cartId
                                                )
                                            }
                                            onUpdateQty={
                                                onUpdateQty
                                            }
                                            onRemove={
                                                onRemove
                                            }
                                        />
                                    )
                                )}
                            </div>
                        ) : (
                            <EmptyInventory />
                        )}
                    </div>
                </section>

                <CheckoutPanel
                    selectedCustomer={
                        selectedCustomer
                    }
                    customerType={
                        customerType
                    }
                    isBusiness={
                        isBusiness
                    }
                    phone={phone}
                    email={email}
                    customerCode={
                        customerCode
                    }
                    branches={branches}
                    selectedBranch={
                        selectedBranch
                    }
                    selectedBranchId={
                        selectedBranchId
                    }
                    setSelectedBranchId={
                        setSelectedBranchId
                    }
                    localCoords={
                        localCoords
                    }
                    hasCoordinates={
                        hasCoordinates
                    }
                    isMapOpen={
                        isMapOpen
                    }
                    setIsMapOpen={
                        setIsMapOpen
                    }
                    handleConfirmLocation={
                        handleConfirmLocation
                    }
                    paymentMethod={
                        normalizedPaymentMethod
                    }
                    setPaymentMethod={
                        setPaymentMethod
                    }
                    totals={totals}
                    canExecuteOrder={
                        canExecuteOrder
                    }
                    onCreateOrder={
                        handleCreateOrder
                    }
                    isSubmitting={
                        isSubmitting
                    }
                />
            </main>
        </div>
    );
}

function EmptyInventory() {
    return (
        <div className="flex h-full min-h-[350px] flex-col items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Boxes
                    size={30}
                    className="text-slate-300"
                />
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