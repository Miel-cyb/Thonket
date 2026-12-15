'use client';

import axios from 'axios';
import { useState, useMemo, useEffect, useCallback } from "react";
import { ArrowRight, X, Loader2, Layers, ShoppingCart } from "lucide-react";
import CustomerSelector from "./CustomerSelector";
import ProductCatalog from "./ProductCatalog";
import CartSummary from "./CartSummary";
import VariantModal from "./VariantModal";
import { API_ENDPOINTS } from '../../../../utils/urls';

// This is the form where you input customer orders
export default function OrderEntryForm({
    onCancel,
    // onCreateOrder,
    customers,
    agent
}) {
    const [step, setStep] = useState(1);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    const [activeParent, setActiveParent] = useState("All");
    const [activeSub, setActiveSub] = useState(null);

    const [cart, setCart] = useState([]);
    const [configuringProduct, setConfiguringProduct] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("cash");

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const organizationId = "ORG-DEFAULT";

    const fetchPriceCatalog = useCallback(async (params = {}) => {
        setLoading(true);

        try {
            const { data } = await axios.get(
                `${API_ENDPOINTS.CATALOG}/${organizationId}/full`,
                { params }
            );

            const fetchedCategories = Array.isArray(data)
                ? data
                : (
                    data?.categories ||
                    data?.data?.categories ||
                    []
                );

            const rawProducts =
                data?.products ||
                data?.data?.products ||
                [];

            const transformedProducts = rawProducts.map(item => {
                const productDetails = item.productId || {};
                const priceObj = item.price || {};

                return {
                    _id: item._id,
                    parentProductId: productDetails._id || "",
                    name: item.name || productDetails.name || "",
                    parentProductName: productDetails.name || "",
                    sku: item.sku || "",
                    slug: productDetails.slug || "",
                    description: productDetails.description || "",
                    categoryId: productDetails.categoryId?._id || priceObj.categoryId || "",
                    categoryName: productDetails.categoryId?.name || "",
                    brand: productDetails.brand || "",
                    unitOfMeasure: item.unitOfMeasure || "pcs",
                    weightKg: item.weightKg || 0,
                    volumeM3: item.volumeM3 || 0,
                    attributes: item.attributes || {},
                    isActive: item.isActive ?? true,
                    price: priceObj,
                    basePrice: Number(priceObj.basePrice) || 0,
                    currency: priceObj.currency || "GHS",
                    tiers: priceObj.tiers || [],
                    discount: priceObj.discount || null
                };
            });

            setCategories(fetchedCategories);
            setProducts(transformedProducts);

        } catch (err) {
            console.error("Catalog Sync Error", err);
        } finally {
            setLoading(false);
        }
    }, [organizationId]);

    useEffect(() => {
        fetchPriceCatalog();
    }, [fetchPriceCatalog]);

    const subCategories = useMemo(() => {
        if (activeParent === "All") {
            return [];
        }

        const parent = categories.find(
            c => c._id === activeParent
        );

        return parent?.children || [];
    }, [activeParent, categories]);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const search = searchQuery.toLowerCase();

            const matchesSearch =
                p.name?.toLowerCase().includes(search) ||
                p.slug?.toLowerCase().includes(search) ||
                p.sku?.toLowerCase().includes(search);

            if (!matchesSearch) {
                return false;
            }

            if (activeParent === "All") {
                return true;
            }

            const pCatId =
                typeof p.categoryId === "object"
                    ? p.categoryId?._id
                    : p.categoryId;

            if (activeSub) {
                return pCatId === activeSub;
            }

            const parent = categories.find(
                c => c._id === activeParent
            );

            const childIds =
                parent?.children?.map(c => c._id) || [];

            return (
                pCatId === activeParent ||
                childIds.includes(pCatId)
            );
        });
    }, [
        searchQuery,
        activeParent,
        activeSub,
        products,
        categories
    ]);

    /**
     * Receives the fully calculated variant pricing from VariantModal.
     */
    const handleVariantSelection = (product, variantData) => {
        const variantId =
            variantData?._id ||
            variantData?.id ||
            product._id;

        const cartId = `${product._id}-${variantId}`;
        const qty = Number(variantData?.allocatedQty) || 0;

        if (qty <= 0) {
            setCart(prev =>
                prev.filter(item => item.cartId !== cartId)
            );
            return;
        }

        const currency =
            variantData.currency ||
            product.currency ||
            "GHS";

        const originalUnitPrice =
            Number(
                variantData.unitPrice ??
                variantData.basePrice ??
                product.basePrice ??
                0
            );

        const lineSubtotal =
            Number(variantData.subtotal) || 0;

        const effectiveUnitPrice =
            qty > 0
                ? lineSubtotal / qty
                : originalUnitPrice;

        const discountAmount =
            Number(variantData.discountAmount) || Math.max(
                0,
                (originalUnitPrice * qty) - lineSubtotal
            );

        const cartItem = {
            cartId,
            productId: product.parentProductId || product._id,
            name: product.parentProductName || product.name,
            variantName: variantData.name || variantData.unitOfMeasure || "Standard",
            variantId,
            sku: variantData.sku || product.sku,
            currency,
            qty,
            originalUnitPrice,
            unitPrice: originalUnitPrice,
            discountedUnitPrice: effectiveUnitPrice,
            price: effectiveUnitPrice,
            subtotal: lineSubtotal,
            discount: variantData.discount || null,
            discountAmount,
            discountType: variantData.discount?.discountType || null,
            discountValue: Number(variantData.discount?.discountValue) || 0,
            appliedTier: variantData.appliedTier || null,
            tiers: variantData.tiers || product.tiers || []
        };

        setCart(prev => {
            const exists = prev.some(item => item.cartId === cartId);

            if (exists) {
                return prev.map(item =>
                    item.cartId === cartId ? cartItem : item
                );
            }

            return [...prev, cartItem];
        });
    };

    const total = useMemo(() => {
        return cart.reduce(
            (sum, item) => {
                const lineSubtotal = Number(item.subtotal);

                if (Number.isFinite(lineSubtotal)) {
                    return sum + lineSubtotal;
                }

                return sum + (Number(item.price) || 0) * (Number(item.qty) || 0);
            },
            0
        );
    }, [cart]);

    return (
        <div className="h-full flex flex-col bg-slate-100/80 font-sans text-slate-900 overflow-hidden relative">

            {step === 1 && (
                <header className="px-6 lg:px-8 py-3 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] shrink-0 z-20 flex items-center gap-4">
                    <button
                        onClick={onCancel}
                        className="group p-2.5 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all border border-slate-200/80 text-slate-400 shadow-2xs flex items-center justify-center shrink-0 cursor-pointer"
                        title="Exit Order Entry"
                    >
                        <X size={20} className="group-hover:scale-110 transition-transform" />
                    </button>

                    <div className="flex-1 min-w-0">
                        <CustomerSelector
                            agent={agent}
                            selectedCustomer={selectedCustomer}
                            setSelectedCustomer={setSelectedCustomer}
                        />
                    </div>
                </header>
            )}

            <main className="flex-1 flex flex-col overflow-hidden relative">
                {step === 1 ? (
                    <>
                        <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-2xs shrink-0 z-10 transition-all">
                            <div className="px-6 lg:px-8 py-3 flex gap-2.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] border-b border-slate-100 items-center">
                                <div className="flex items-center gap-1.5 mr-2 text-slate-400 font-bold text-xs uppercase tracking-wider shrink-0">
                                    <Layers size={15} className="text-indigo-600" />
                                    <span>Categories</span>
                                </div>

                                <MainCatBtn
                                    label="All Catalog"
                                    active={activeParent === "All"}
                                    onClick={() => {
                                        setActiveParent("All");
                                        setActiveSub(null);
                                    }}
                                    count={products.length}
                                />

                                {categories.map(cat => (
                                    <MainCatBtn
                                        key={cat._id}
                                        label={cat.name}
                                        active={activeParent === cat._id}
                                        onClick={() => {
                                            setActiveParent(cat._id);
                                            setActiveSub(null);
                                        }}
                                    />
                                ))}
                            </div>

                            {subCategories.length > 0 && (
                                <div className="px-6 lg:px-8 py-2.5 bg-slate-50/70 flex gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] animate-in slide-in-from-top-2 duration-300 items-center">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mr-2 shrink-0">
                                        Subcategories:
                                    </div>

                                    <SubCatBtn
                                        label={`All ${categories.find(c => c._id === activeParent)?.name || ''}`}
                                        active={activeSub === null}
                                        onClick={() => setActiveSub(null)}
                                    />

                                    {subCategories.map(sub => (
                                        <SubCatBtn
                                            key={sub._id}
                                            label={sub.name}
                                            active={activeSub === sub._id}
                                            onClick={() => setActiveSub(sub._id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className={`flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-4 lg:p-6 scroll-smooth ${cart.length > 0 ? "pb-44" : "pb-12"}`}>
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-32 text-slate-400">
                                    <div className="relative p-6 bg-white rounded-3xl shadow-xl border border-slate-200/80 flex flex-col items-center">
                                        <Loader2 className="animate-spin mb-3 text-indigo-600" size={42} />
                                        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-700">
                                            Syncing Price Book
                                        </p>
                                        <p className="text-[10px] text-slate-400 mt-1">
                                            Retrieving latest inventory matrices...
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-[1700px] mx-auto h-full">
                                    <ProductCatalog
                                        products={filteredProducts}
                                        searchQuery={searchQuery}
                                        setSearchQuery={setSearchQuery}
                                        onSelectProduct={setConfiguringProduct}
                                        activeCategory={activeSub || activeParent}
                                        setActiveCategory={id => setActiveParent(id)}
                                        categories={categories}
                                    />
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="h-full p-4 lg:p-8 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-gradient-to-br from-slate-50 via-slate-100/60 to-indigo-50/30">
                        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <CartSummary
                                cart={cart}
                                total={total}
                                paymentMethod={paymentMethod}
                                setPaymentMethod={setPaymentMethod}
                                selectedCustomer={selectedCustomer}
                                onUpdateQty={(id, d) =>
                                    setCart(prev =>
                                        prev.map(item => {
                                            if (item.cartId !== id) {
                                                return item;
                                            }

                                            const newQty = Math.max(1, item.qty + d);
                                            const newSubtotal = item.price * newQty;

                                            return {
                                                ...item,
                                                qty: newQty,
                                                subtotal: newSubtotal
                                            };
                                        })
                                    )
                                }
                                onRemove={id =>
                                    setCart(prev =>
                                        prev.filter(item => item.cartId !== id)
                                    )
                                }
                                // onCreateOrder={() =>
                                //     onCreateOrder({
                                //         customer: selectedCustomer,
                                //         items: cart,
                                //         total,
                                //         paymentMethod
                                //     })
                                // }
                                onBack={() => setStep(1)}
                                onCancel={onCancel}
                            />
                        </div>
                    </div>
                )}

                {/* MANIFEST FOOTER */}
                {step === 1 && cart.length > 0 && (
                    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-fit px-4 pointer-events-none animate-in fade-in slide-in-from-bottom-8 duration-500">
                        <button
                            onClick={() => setStep(2)}
                            className="pointer-events-auto flex items-center gap-5 md:gap-7 bg-slate-900 text-white p-2.5 pl-7 pr-2.5 rounded-full shadow-[0_20px_50px_rgba(15,23,42,0.35)] hover:bg-indigo-600 transition-all hover:-translate-y-1.5 active:scale-95 group border border-white/15 backdrop-blur-md cursor-pointer"
                        >
                            <div className="flex items-center gap-3 pr-2 border-r border-white/15">
                                <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 group-hover:bg-white group-hover:text-indigo-600 transition-colors shadow-inner">
                                    <ShoppingCart size={18} />
                                </div>
                                <div className="text-left py-0.5 shrink-0">
                                    <div className="flex items-center gap-1.5">
                                        <p className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] group-hover:text-white transition-colors">
                                            Manifest Total
                                        </p>
                                        <span className="px-1.5 py-0.2 bg-indigo-500 text-white text-[9px] font-black rounded-full">
                                            {cart.reduce((acc, item) => acc + item.qty, 0)} items
                                        </span>
                                    </div>
                                    <p className="text-xl md:text-2xl font-black whitespace-nowrap tracking-tight">
                                        <span className="text-xs mr-1.5 opacity-60 font-semibold">GHS</span>
                                        {total.toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white/10 group-hover:bg-white/20 h-11 px-5 md:px-6 rounded-full flex items-center gap-3 transition-all">
                                <div className="flex flex-col items-end shrink-0">
                                    <span className="text-xs font-black uppercase tracking-wider">
                                        Review Order
                                    </span>
                                    <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">
                                        Proceed to Checkout
                                    </span>
                                </div>
                                <div className="bg-white text-slate-900 rounded-full p-2 group-hover:translate-x-1 transition-transform shadow-md">
                                    <ArrowRight size={15} strokeWidth={3} />
                                </div>
                            </div>
                        </button>
                    </div>
                )}
            </main>

            {configuringProduct && (
                <VariantModal
                    product={configuringProduct}
                    onClose={() => setConfiguringProduct(null)}
                    onSelectVariant={handleVariantSelection}
                />
            )}
        </div>
    );
}

function MainCatBtn({ label, active, onClick, count }) {
    return (
        <button
            onClick={onClick}
            className={`px-4.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 shadow-2xs cursor-pointer ${active
                ? "bg-slate-900 text-white shadow-lg scale-[1.02] ring-2 ring-slate-900/20"
                : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                }`}
        >
            <span>{label}</span>
            {count !== undefined && (
                <span className={`px-2 py-0.2 rounded-full text-[9px] ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}>
                    {count}
                </span>
            )}
        </button>
    );
}

function SubCatBtn({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap shadow-2xs cursor-pointer ${active
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-white border border-slate-200/60 text-slate-600 hover:bg-slate-100"
                }`}
        >
            {label}
        </button>
    );
}