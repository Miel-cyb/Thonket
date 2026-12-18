// --------------------------------------
// CURRENCY
// --------------------------------------

export const money = (value) =>
    `GH₵${Number(value || 0).toLocaleString('en-GH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;


// --------------------------------------
// GOODS TRACKING
// --------------------------------------

export const goodsTracking = [
    {
        id: 'PUR-2026-00124',
        purchaseCode: 'PUR-2026-00124',

        customer: 'Melcom Limited',
        customerCode: 'CUS-000124',

        items: 12,

        warehouse: 'READY',
        picking: 'COMPLETED',
        packing: 'COMPLETED',

        fulfillment: 'READY',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: '18 Dec 2026, 08:42',
        packedAt: '18 Dec 2026, 09:15',

        expectedDispatch: '18 Dec 2026',

        status: 'GOOD',
    },

    {
        id: 'PUR-2026-00123',
        purchaseCode: 'PUR-2026-00123',

        customer: 'K. A. Enterprise',
        customerCode: 'CUS-000098',

        items: 8,

        warehouse: 'READY',
        picking: 'COMPLETED',
        packing: 'COMPLETED',

        fulfillment: 'DISPATCHED',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: '18 Dec 2026, 07:30',
        packedAt: '18 Dec 2026, 08:05',

        dispatchedAt: '18 Dec 2026, 10:20',

        expectedDelivery: '18 Dec 2026',

        status: 'GOOD',
    },

    {
        id: 'PUR-2026-00122',
        purchaseCode: 'PUR-2026-00122',

        customer: 'Adom Stores',
        customerCode: 'CUS-000087',

        items: 15,

        warehouse: 'READY',
        picking: 'IN PROGRESS',
        packing: 'WAITING',

        fulfillment: 'PROCESSING',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: null,
        packedAt: null,

        expectedDispatch: '19 Dec 2026',

        status: 'GOOD',
    },

    {
        id: 'PUR-2026-00121',
        purchaseCode: 'PUR-2026-00121',

        customer: 'Prime Retail Ltd',
        customerCode: 'CUS-000076',

        items: 6,

        warehouse: 'READY',
        picking: 'COMPLETED',
        packing: 'COMPLETED',

        fulfillment: 'ISSUE',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: '17 Dec 2026, 15:10',
        packedAt: '17 Dec 2026, 15:45',

        issue: {
            type: 'DAMAGED_GOODS',
            description: '2 items damaged during packing.',
            reportedAt: '17 Dec 2026, 16:02',
        },

        status: 'ISSUE',
    },

    {
        id: 'PUR-2026-00120',
        purchaseCode: 'PUR-2026-00120',

        customer: 'Brightway Supermarket',
        customerCode: 'CUS-000065',

        items: 20,

        warehouse: 'READY',
        picking: 'COMPLETED',
        packing: 'COMPLETED',

        fulfillment: 'DELIVERED',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: '17 Dec 2026, 09:10',
        packedAt: '17 Dec 2026, 09:50',
        dispatchedAt: '17 Dec 2026, 11:15',
        deliveredAt: '17 Dec 2026, 14:40',

        status: 'GOOD',
    },

    {
        id: 'PUR-2026-00119',
        purchaseCode: 'PUR-2026-00119',

        customer: 'Nana Foods',
        customerCode: 'CUS-000054',

        items: 10,

        warehouse: 'READY',
        picking: 'IN PROGRESS',
        packing: 'WAITING',

        fulfillment: 'PROCESSING',

        payment: 'PAID',

        warehouseLocation: 'Accra Central Warehouse',

        pickedAt: null,
        packedAt: null,

        expectedDispatch: '19 Dec 2026',

        status: 'GOOD',
    },
];


// --------------------------------------
// TRANSACTION HELPERS
// --------------------------------------

export const getGoodsByPurchase = (purchaseId) => {
    if (!purchaseId) {
        return null;
    }

    return (
        goodsTracking.find(
            (item) =>
                item.id === purchaseId ||
                item.purchaseCode === purchaseId
        ) || null
    );
};


// --------------------------------------
// GOODS STATUS HELPERS
// --------------------------------------

export const getGoodsIssueCount = () =>
    goodsTracking.filter(
        (item) => item.status === 'ISSUE'
    ).length;


export const getReadyGoodsCount = () =>
    goodsTracking.filter(
        (item) => item.fulfillment === 'READY'
    ).length;


export const getDispatchedGoodsCount = () =>
    goodsTracking.filter(
        (item) => item.fulfillment === 'DISPATCHED'
    ).length;


export const getDeliveredGoodsCount = () =>
    goodsTracking.filter(
        (item) => item.fulfillment === 'DELIVERED'
    ).length;


export const getProcessingGoodsCount = () =>
    goodsTracking.filter(
        (item) => item.fulfillment === 'PROCESSING'
    ).length;