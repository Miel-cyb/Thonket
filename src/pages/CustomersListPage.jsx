'use client';

import { useCallback, useEffect, useState } from 'react';
import CustomerListCard from '../components/Sales/customers/CustomerListCard';
import { API_ENDPOINTS } from '../utils/urls';

const SALES_AGENT_ID = 'TK-44'; // Replace with the actual sales agent ID
//'agent_default_67890';
const DEFAULT_ORGANIZATION_ID = 'org_default_12345';

export default function CustomerListPage() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadCustomers = useCallback(async (signal) => {
        const url =
            `${API_ENDPOINTS.CUSTOMERS}` +
            `/${DEFAULT_ORGANIZATION_ID}` +
            `/sales-agents/${SALES_AGENT_ID}`;

        try {
            setLoading(true);
            setError(null);

            console.log('Loading customers from:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                signal,
            });

            /*
             * Check the response before trying to parse JSON.
             * If the server returns an HTML 404/500 page, this gives
             * us a useful error instead of:
             * "Unexpected token '<'"
             */
            const contentType =
                response.headers.get('content-type') || '';

            if (!response.ok) {
                let message = `Failed to load customers (${response.status})`;

                if (contentType.includes('application/json')) {
                    const errorData = await response.json();

                    message =
                        errorData?.message ||
                        errorData?.error ||
                        message;
                } else {
                    const text = await response.text();

                    console.error(
                        'Non-JSON API response:',
                        text.slice(0, 500)
                    );
                }

                throw new Error(message);
            }

            if (!contentType.includes('application/json')) {
                const text = await response.text();

                console.error(
                    'Expected JSON but received:',
                    text.slice(0, 500)
                );

                throw new Error(
                    'The customer API returned an invalid response. ' +
                    'Check the API endpoint.'
                );
            }

            const data = await response.json();

            //  console.log('Fetched customers:', data);

            const customerList = Array.isArray(data?.customers)
                ? data.customers
                : Array.isArray(data?.data)
                    ? data.data
                    : [];

            setCustomers(customerList);
        } catch (error) {
            if (error?.name === 'AbortError') {
                return;
            }

            console.error('Customer loading error:', error);

            setCustomers([]);
            setError(
                error?.message ||
                'Unable to load customers.'
            );
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        loadCustomers(controller.signal);

        return () => controller.abort();
    }, [loadCustomers]);

    const handleRetry = useCallback(() => {
        const controller = new AbortController();

        loadCustomers(controller.signal);

        /*
         * The retry request does not need a returned cleanup function
         * because the button click owns this request.
         */
    }, [loadCustomers]);

    return (
        <CustomerListCard
            customers={customers}
            loading={loading}
            error={error}
            onRetry={handleRetry}
        />
    );
}