import React, {
    useCallback,
    useEffect,
    useState
} from 'react';
import {
    useNavigate,
    useParams
} from 'react-router-dom';

import PurchaseSuccess from '../components/Sales/orders/entry/PurchaseSuccess';

/*
 * Temporary dummy purchase.
 *
 * This represents the purchase returned by the backend.
 *
 * Production:
 * GET /purchase-request/:purchaseCode
 */
const DUMMY_PURCHASE = {
    purchaseRequest: {
        purchaseCode: 'PUR-BHY8A',

        idempotencyKey:
            '0610f661-ce90-4813-8b57-043fe1995f1c',

        customerId:
            '6b182c54bae831e11e46e131',

        customerType: 'INDIVIDUAL',

        organizationId: 'org_default_12345',

        salesAgentId: 'agent_default_67890',

        paymentType: 'CASH',

        source: 'INSIDE_SALES',

        customer: {
            name: 'John Doe',
            phone: '+233 24 000 0000',
            email: 'john@example.com'
        },

        items: [
            {
                _id: 'item-001',
                productName: 'Product Alpha',
                sku: 'SKU-001',
                quantity: 2,
                price: '250000.00',
                lineTotal: '500000.00'
            },
            {
                _id: 'item-002',
                productName: 'Product Beta',
                sku: 'SKU-002',
                quantity: 3,
                price: '120000.00',
                lineTotal: '360000.00'
            },
            {
                _id: 'item-003',
                productName: 'Product Gamma',
                sku: 'SKU-003',
                quantity: 1,
                price: '318209.00',
                lineTotal: '318209.00'
            }
        ],

        subtotalAmount: '1178209.00',

        taxAmount: '0.00',

        discountAmount: '61483.50',

        processingAmount: '0.00',

        totalAmount: '1116725.50',

        currency: 'GHS',

        requestedAt:
            '2026-12-13T07:36:34.493Z'
    },

    purchaseState: {
        lifecycle: {
            status: 'PENDING'
        },

        payment: {
            status: 'PENDING',

            amountPaid: '0.00',

            amountDue: '1116725.50'
        },

        credit: {
            status: 'PENDING',

            approvedAmount: '0.00'
        }
    }
};

export default function SalePurchaseSuccessPage() {
    const { purchaseCode } = useParams();

    const navigate = useNavigate();

    const [purchase, setPurchase] = useState(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [isSendingSms, setIsSendingSms] =
        useState(false);

    const [smsSent, setSmsSent] =
        useState(false);

    const [error, setError] =
        useState('');

    /*
     * Retrieve the purchase using the authoritative
     * purchase code supplied by the backend.
     *
     * TEMPORARY:
     * Uses dummy data.
     *
     * Production:
     * GET /purchase-request/:purchaseCode
     */
    const loadPurchase = useCallback(async () => {
        if (!purchaseCode) {
            setPurchase(null);

            setError(
                'Purchase code is required.'
            );

            setIsLoading(false);

            return;
        }

        setIsLoading(true);

        setError('');

        try {
            /*
             * Simulate API latency.
             */
            await new Promise(resolve =>
                setTimeout(resolve, 400)
            );

            /*
             * Override the dummy purchase code
             * with the code from the route.
             */
            setPurchase({
                ...DUMMY_PURCHASE,

                purchaseRequest: {
                    ...DUMMY_PURCHASE.purchaseRequest,

                    purchaseCode
                }
            });

            setSmsSent(false);
        } catch (err) {
            console.error(
                'Purchase loading error:',
                err
            );

            setPurchase(null);

            setError(
                err?.message ||
                'Unable to retrieve purchase.'
            );
        } finally {
            setIsLoading(false);
        }
    }, [purchaseCode]);

    useEffect(() => {
        loadPurchase();
    }, [loadPurchase]);

    /*
     * Send the purchase code to the customer.
     *
     * TEMPORARY:
     * Simulates the SMS service.
     *
     * Production:
     * POST /purchase-request/sms
     */
    const handleSendSms = useCallback(async () => {
        const request =
            purchase?.purchaseRequest;

        const phone =
            request?.customer?.phone;

        if (
            isSendingSms ||
            smsSent ||
            !phone ||
            !request?.purchaseCode
        ) {
            return;
        }

        setIsSendingSms(true);

        setError('');

        try {
            /*
             * Simulate SMS provider latency.
             */
            await new Promise(resolve =>
                setTimeout(resolve, 800)
            );

            setSmsSent(true);
        } catch (err) {
            console.error(
                'SMS error:',
                err
            );

            setError(
                err?.message ||
                'Unable to send SMS.'
            );
        } finally {
            setIsSendingSms(false);
        }
    }, [
        purchase,
        isSendingSms,
        smsSent
    ]);

    /*
     * Open the browser print dialog.
     *
     * PurchaseSuccess contains the dedicated
     * print-only payment slip.
     */
    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    /*
     * Start another sales transaction.
     */
    const handleNewPurchase = useCallback(() => {
        navigate('/sales');
    }, [navigate]);

    return (
        <PurchaseSuccess
            purchase={purchase}
            purchaseCode={purchaseCode}
            isLoading={isLoading}
            isSendingSms={isSendingSms}
            smsSent={smsSent}
            error={error}
            onRetry={loadPurchase}
            onSendSms={handleSendSms}
            onPrint={handlePrint}
            onNewPurchase={handleNewPurchase}
        />
    );
}