'use client';

import { useCallback, useEffect, useState } from 'react';

import {
    AlertCircle,
    Loader2,
    RefreshCw,
} from 'lucide-react';

import PaymentConfirmation from '../components/Cashier/shared/payments/PaymentConfirmation';
import { API_ENDPOINTS } from '../utils/urls';

export default function PaymentConfirmationPage() {
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const organizationId = 'org_default_12345';

    const fetchPendingPayments = useCallback(
        async (refresh = false) => {
            if (!organizationId) {
                setError({
                    type: 'configuration',
                    message:
                        'Organization could not be identified.',
                });

                setLoading(false);
                setRefreshing(false);

                return;
            }

            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError(null);

            try {
                const response = await fetch(
                    `${API_ENDPOINTS.PURCHASE_STATE}/organization/${organizationId}/pending-cash`,
                    {
                        method: 'GET',
                        headers: {
                            Accept: 'application/json',
                        },
                        cache: 'no-store',
                    }
                );

                const contentType =
                    response.headers.get('content-type') || '';

                let result;

                if (contentType.includes('application/json')) {
                    result = await response.json();
                } else {
                    const message = await response.text();

                    result = {
                        message:
                            message ||
                            'The server returned an unexpected response.',
                    };
                }

                if (!response.ok) {
                    const requestError = new Error(
                        result?.message ||
                        'Unable to retrieve pending payments.'
                    );

                    requestError.status = response.status;

                    throw requestError;
                }

                if (!Array.isArray(result?.data)) {
                    throw new Error(
                        'Invalid payment service response.'
                    );
                }

                setPayments(result.data);
                setError(null);
            } catch (error) {
                console.error(
                    'Failed to fetch pending payments:',
                    error
                );

                setError({
                    type: getErrorType(error),
                    message: getErrorMessage(error),
                });

                if (!refresh) {
                    setPayments([]);
                }
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [organizationId]
    );

    useEffect(() => {
        fetchPendingPayments();
    }, [fetchPendingPayments]);

    const handleBack = () => {
        setSelectedPayment(null);
    };

    if (loading) {
        return <LoadingState />;
    }

    if (error && payments.length === 0) {
        return (
            <ErrorState
                error={error}
                onRetry={() => fetchPendingPayments()}
            />
        );
    }

    return (
        <div className="w-full">
            {refreshing && (
                <div className="mb-3 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-[10px] font-medium text-blue-700">
                    <Loader2
                        size={13}
                        className="animate-spin"
                    />

                    Updating payments...
                </div>
            )}

            {error && payments.length > 0 && (
                <ConnectionNotice
                    message={error.message}
                    onRetry={() => fetchPendingPayments(true)}
                />
            )}

            <PaymentConfirmation
                payments={payments}
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
                onBack={handleBack}
            />

            {!selectedPayment && (
                <div className="mt-3 flex justify-end">
                    <button
                        type="button"
                        onClick={() => fetchPendingPayments(true)}
                        disabled={refreshing}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={12}
                            className={
                                refreshing
                                    ? 'animate-spin'
                                    : ''
                            }
                        />

                        Refresh
                    </button>
                </div>
            )}
        </div>
    );
}

function LoadingState() {
    return (
        <div className="w-full">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 px-5 py-4">
                    <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />

                    <div className="mt-2 h-2.5 w-72 max-w-full animate-pulse rounded bg-slate-100" />
                </div>

                <div className="divide-y divide-slate-100">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="flex items-center gap-4 px-5 py-4"
                        >
                            <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-slate-100" />

                            <div className="min-w-0 flex-1">
                                <div className="h-2.5 w-32 animate-pulse rounded bg-slate-100" />

                                <div className="mt-2 h-2.5 w-24 animate-pulse rounded bg-slate-100" />

                                <div className="mt-2 h-2 w-40 animate-pulse rounded bg-slate-100" />
                            </div>

                            <div className="h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-center gap-2 py-4 text-[10px] font-medium text-slate-400">
                <Loader2
                    size={13}
                    className="animate-spin"
                />

                Loading pending payments...
            </div>
        </div>
    );
}

function ErrorState({ error, onRetry }) {
    const configuration =
        error?.type === 'configuration';

    const authorization =
        error?.type === 'authorization';

    return (
        <div className="w-full">
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500">
                    <AlertCircle size={18} />
                </div>

                <h3 className="mt-3 text-xs font-bold text-slate-800">
                    {configuration
                        ? 'Organization unavailable'
                        : authorization
                            ? 'Access unavailable'
                            : 'Payments could not be loaded'}
                </h3>

                <p className="mx-auto mt-1.5 max-w-sm text-[10px] leading-relaxed text-slate-400">
                    {error?.message}
                </p>

                {!configuration && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-[10px] font-bold text-white transition hover:bg-slate-800"
                    >
                        <RefreshCw size={12} />

                        Try Again
                    </button>
                )}
            </div>
        </div>
    );
}

function ConnectionNotice({
    message,
    onRetry,
}) {
    return (
        <div className="mb-3 flex items-center justify-between gap-4 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
                <AlertCircle
                    size={13}
                    className="shrink-0 text-amber-600"
                />

                <p className="truncate text-[10px] font-medium text-amber-700">
                    {message}
                </p>
            </div>

            <button
                type="button"
                onClick={onRetry}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-bold text-amber-700 shadow-sm ring-1 ring-amber-200 transition hover:bg-amber-50"
            >
                <RefreshCw size={11} />

                Retry
            </button>
        </div>
    );
}

function getErrorType(error) {
    if (!error) {
        return 'unknown';
    }

    if (error.status === 401 || error.status === 403) {
        return 'authorization';
    }

    if (error.status === 404) {
        return 'not-found';
    }

    if (error.status >= 500) {
        return 'server';
    }

    if (
        error.name === 'TypeError' ||
        error.message
            ?.toLowerCase()
            .includes('failed to fetch')
    ) {
        return 'network';
    }

    return 'unknown';
}

function getErrorMessage(error) {
    switch (getErrorType(error)) {
        case 'network':
            return 'Unable to connect to the payment service. Check your connection and try again.';

        case 'server':
            return 'The payment service is temporarily unavailable. Please try again shortly.';

        case 'authorization':
            return 'You do not have permission to view these payments. Please sign in again or contact your administrator.';

        case 'not-found':
            return 'The payment service could not be found. Please contact support if the problem continues.';

        default:
            return (
                error?.message ||
                'Unable to retrieve pending payments. Please try again.'
            );
    }
}