
//192.168.16.143
//10.10.60.99
//10.10.61.80
//http://localhost:5004
//http://192.168.41.143
const base = "http://10.246.168.143";
const CATEGORY_BASE_URL = `${base}:5002/api/categories`; // Change this to your backend URL

const PRODUCT_BASE_URL = `${base}:5002/api/products`; // Change this to your backend URL

const CATALOG_BASE_URL = `${base}:5002/api/catalog`;

const PRICE_BASE_URL = `${base}:5002/api/prices`;

const SUPPLIER_BASE_URL = `${base}:5004/api/supplier`;

const PURCHASE_ORDER_BASE_URL = `${base}:5004/api/purchase-order`;

const WAREHOUSE_BASE_URL = `${base}:5003/api/warehouse`;

const INVENTORY_BASE_URL = `${base}:5003/api/inventory`;

const CUSTOMERS_BASE_URL = `${base}:5001/api/customers`;

const PURCHASE_REQUEST_BASE_URL = `${base}:5001/api/purchase-request`;

const PURCHASE_STATE_BASE_URL = `${base}:5001/api/purchase-state`;

const PAYMENT_BASE_URL = `${base}:5001/api/payment`;

export const API_ENDPOINTS = {
    CATEGORIES: CATEGORY_BASE_URL,
    PRODUCTS: PRODUCT_BASE_URL,
    PRICES: PRICE_BASE_URL,
    SUPPLIERS: SUPPLIER_BASE_URL,
    PURCHASE_ORDERS: PURCHASE_ORDER_BASE_URL,
    WAREHOUSES: WAREHOUSE_BASE_URL,
    INVENTORY: INVENTORY_BASE_URL,
    CATALOG: CATALOG_BASE_URL,
    CUSTOMERS: CUSTOMERS_BASE_URL,
    PURCHASE_REQUEST: PURCHASE_REQUEST_BASE_URL,
    PURCHASE_STATE: PURCHASE_STATE_BASE_URL,
    PAYMENT: PAYMENT_BASE_URL,
    // Add more endpoints as needed
};