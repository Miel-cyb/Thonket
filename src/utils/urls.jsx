
//192.168.16.143
//10.10.60.99
//10.10.61.80
//http://localhost:5004
//http://192.168.41.143
const base = "192.168.137.155";
const CATEGORY_BASE_URL = 'http://10.10.61.228:5002/api/categories'; // Change this to your backend URL

const PRODUCT_BASE_URL = 'http://10.10.61.228:5002/api/products'; // Change this to your backend URL

const CATALOG_BASE_URL = 'http://10.10.61.228:5002/api/catalog';

const PRICE_BASE_URL = 'http://10.10.61.228:5002/api/prices';

const SUPPLIER_BASE_URL = 'http://10.10.61.228:5004/api/supplier';

const PURCHASE_ORDER_BASE_URL = 'http://10.10.61.228:5004/api/purchase-order';

const WAREHOUSE_BASE_URL = 'http://10.10.61.228:5003/api/warehouse';

const INVENTORY_BASE_URL = 'http://10.10.61.228:5003/api/inventory';

const CUSTOMERS_BASE_URL = 'http://10.10.61.228:5001/api/customers';

export const API_ENDPOINTS = {
    CATEGORIES: CATEGORY_BASE_URL,
    PRODUCTS: PRODUCT_BASE_URL,
    PRICES: PRICE_BASE_URL,
    SUPPLIERS: SUPPLIER_BASE_URL,
    PURCHASE_ORDERS: PURCHASE_ORDER_BASE_URL,
    WAREHOUSES: WAREHOUSE_BASE_URL,
    INVENTORY: INVENTORY_BASE_URL,
    CATALOG: CATALOG_BASE_URL,
    CUSTOMERS: CUSTOMERS_BASE_URL
    // Add more endpoints as needed
};