// utils/calculateVariantPricing.js

export function calculateVariantPricing(variant, quantity) {
    const safeQty = Math.max(0, parseInt(quantity, 10) || 0);

    const basePrice = Number(
        variant?.basePrice ??
        variant?.price?.basePrice ??
        0
    ) || 0;

    const tiers = Array.isArray(variant?.tiers)
        ? variant.tiers
        : Array.isArray(variant?.price?.tiers)
            ? variant.price.tiers
            : [];

    const discount = variant?.discount ?? variant?.price?.discount ?? null;

    // =====================================================
    // ZERO QUANTITY
    // =====================================================
    if (safeQty <= 0) {
        return {
            quantity: 0,
            baseUnitPrice: basePrice,
            originalUnitPrice: basePrice,
            unitPrice: basePrice,
            discountedUnitPrice: basePrice,
            grossSubtotal: 0,
            discountAmount: 0,
            subtotal: 0,
            appliedTier: null,
            discount
        };
    }

    // =====================================================
    // FIND APPLICABLE TIER
    // =====================================================
    let unitPrice = basePrice;
    let appliedTier = null;

    if (tiers.length > 0) {
        // Sort from highest minimum quantity to lowest minimum quantity
        const sortedTiers = [...tiers].sort(
            (a, b) => (Number(b?.minRange) || 0) - (Number(a?.minRange) || 0)
        );

        // STEP 1: Find an exact range match
        appliedTier = sortedTiers.find((tier) => {
            const min = Number(tier?.minRange) || 0;
            const hasMax =
                tier?.maxRange !== null &&
                tier?.maxRange !== undefined &&
                tier?.maxRange !== "";

            const max = hasMax ? Number(tier.maxRange) : Infinity;

            return safeQty >= min && safeQty <= max;
        }) || null;

        // STEP 2: Fallback if quantity exceeds the highest defined range
        if (!appliedTier) {
            appliedTier = sortedTiers.find((tier) => {
                const min = Number(tier?.minRange) || 0;
                return safeQty >= min;
            }) || null;
        }

        // APPLY TIER PRICE
        if (appliedTier) {
            const tierPrice = Number(appliedTier?.tierPrice);

            if (Number.isFinite(tierPrice) && tierPrice >= 0) {
                unitPrice = tierPrice;
            }
        }
    }

    // =====================================================
    // GROSS SUBTOTAL
    // =====================================================
    const grossSubtotal = unitPrice * safeQty;

    // =====================================================
    // DISCOUNT CALCULATIONS
    // =====================================================
    let discountAmount = 0;
    const discountValue = Number(discount?.discountValue) || 0;

    if (discountValue > 0) {
        if (discount?.discountType === "PERCENTAGE") {
            const percentage = Math.min(Math.max(discountValue, 0), 100);
            discountAmount = grossSubtotal * (percentage / 100);
        } else if (discount?.discountType === "FIXED") {
            discountAmount = discountValue * safeQty;
            discountAmount = Math.min(discountAmount, grossSubtotal);
        }
    }

    // =====================================================
    // FINAL PRICING
    // =====================================================
    const subtotal = Math.max(0, grossSubtotal - discountAmount);
    const discountedUnitPrice = safeQty > 0 ? subtotal / safeQty : unitPrice;

    return {
        quantity: safeQty,
        baseUnitPrice: basePrice,
        originalUnitPrice: unitPrice, // Tier price BEFORE discount
        unitPrice,                     // Same as originalUnitPrice, kept for compatibility
        discountedUnitPrice,           // Actual effective price AFTER discount
        grossSubtotal,
        discountAmount,
        subtotal,
        appliedTier,
        discount
    };
}