'use client';

import { useMemo, useState } from 'react';

import {
    LayoutGrid,
    CreditCard,
    PackageCheck,
    RotateCcw,
} from 'lucide-react';

import CashierHeader from '../components/Cashier/CashierHeader';
import CashierKPI from '../components/Cashier/CashierKPI';
import CashierOverview from '../components/Cashier/CashierOverview';
import CashierPanelHeader from '../components/Cashier/CashierPanelHeader';

import PaymentConfirmation from './PaymentConfirmationPage';
import GoodsTracking from '../components/Cashier/shared/goods/GoodsTracking';
import Refunds from '../components/Cashier/refunds/Refunds';

import {
    transactions,
    pendingPayments,
    goodsTracking,
    refundRequests,
} from '../data/cashier_data';

export default function CashierPage() {
    const [activePanel, setActivePanel] =
        useState(null);

    const [selectedPayment, setSelectedPayment] =
        useState(null);

    const [selectedGoods, setSelectedGoods] =
        useState(null);

    const [selectedRefund, setSelectedRefund] =
        useState(null);

    const [search, setSearch] = useState('');

    // --------------------------------------
    // CASHIER KPI METRICS
    // --------------------------------------

    const cashierMetrics = useMemo(() => {
        const list = Array.isArray(transactions)
            ? transactions
            : [];

        const paidTransactions = list.filter(
            (transaction) =>
                transaction.payment === 'PAID'
        );

        const pendingTransactions = list.filter(
            (transaction) =>
                transaction.payment === 'PENDING'
        );

        const issueTransactions = list.filter(
            (transaction) =>
                transaction.goods === 'ISSUE' ||
                transaction.payment === 'REFUNDED'
        );

        const totalPaid = paidTransactions.reduce(
            (sum, transaction) =>
                sum + Number(transaction.amount || 0),
            0
        );

        return {
            transactions: list.length,
            paid: paidTransactions.length,
            pendingPayment:
                pendingTransactions.length,
            issues: issueTransactions.length,
            totalPaid,
        };
    }, []);

    // --------------------------------------
    // FILTER TRANSACTIONS
    // --------------------------------------

    const filteredTransactions = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return transactions;
        }

        return transactions.filter(
            (transaction) => {
                return (
                    transaction.id
                        ?.toLowerCase()
                        .includes(query) ||
                    transaction.customer
                        ?.toLowerCase()
                        .includes(query) ||
                    transaction.customerCode
                        ?.toLowerCase()
                        .includes(query)
                );
            }
        );
    }, [search]);

    // --------------------------------------
    // RESET SELECTED RECORDS
    // --------------------------------------

    const resetSelections = () => {
        setSelectedPayment(null);
        setSelectedGoods(null);
        setSelectedRefund(null);
    };

    // --------------------------------------
    // OPEN PANEL
    // --------------------------------------

    const openPanel = (panel) => {
        resetSelections();
        setActivePanel(panel);
    };

    // --------------------------------------
    // RETURN TO MATRIX HOME
    // --------------------------------------

    const closePanel = () => {
        resetSelections();
        setActivePanel(null);
    };

    // --------------------------------------
    // OPEN GOODS FROM TRANSACTION
    // --------------------------------------

    const openGoods = (transaction) => {
        const goods = goodsTracking.find(
            (item) =>
                item.id === transaction.id ||
                item.purchaseCode === transaction.id
        );

        if (!goods) {
            return;
        }

        setSelectedGoods(goods);
        setActivePanel('goods');
    };

    return (
        <div className="flex h-screen w-screen flex-col gap-4 overflow-hidden bg-[#F4F6F9] p-4 font-sans text-slate-900 md:p-6">

            {/* -------------------------------------- */}
            {/* HEADER + GLOBAL KPI */}
            {/* -------------------------------------- */}

            <div className="w-full shrink-0">
                <header className="space-y-4">

                    <CashierHeader
                        showKpis={false}
                    />

                    <CashierKPI
                        metrics={cashierMetrics}
                    />

                </header>
            </div>

            {/* -------------------------------------- */}
            {/* CASHIER WORKSPACE */}
            {/* -------------------------------------- */}

            <div className="flex min-h-0 flex-1 gap-4">

                {/* -------------------------------------- */}
                {/* MATRIX NAVIGATION */}
                {/* -------------------------------------- */}

                <nav className="z-40 flex shrink-0 flex-col gap-3.5 self-start rounded-[2rem] border border-slate-200/90 bg-white/85 p-2 shadow-sm backdrop-blur-md">

                    {/* MATRIX HOME */}

                    <PanelTrigger
                        icon={
                            <LayoutGrid size={20} />
                        }
                        label="Matrix Home"
                        isActive={
                            activePanel === null
                        }
                        onClick={closePanel}
                        color="bg-slate-900"
                    />

                    <div className="my-1 h-px w-full bg-slate-200" />

                    {/* PAYMENT CONFIRMATION */}

                    <PanelTrigger
                        icon={
                            <CreditCard size={20} />
                        }
                        label="Payment Confirmation"
                        isActive={
                            activePanel === 'payments'
                        }
                        onClick={() =>
                            openPanel('payments')
                        }
                        color="bg-blue-600"
                        count={
                            pendingPayments.length
                        }
                    />

                    {/* GOODS TRACKING */}

                    <PanelTrigger
                        icon={
                            <PackageCheck size={20} />
                        }
                        label="Goods Tracking"
                        isActive={
                            activePanel === 'goods'
                        }
                        onClick={() =>
                            openPanel('goods')
                        }
                        color="bg-purple-600"
                    />

                    {/* REFUNDS */}

                    <PanelTrigger
                        icon={
                            <RotateCcw size={20} />
                        }
                        label="Refunds & Cancellations"
                        isActive={
                            activePanel === 'refunds'
                        }
                        onClick={() =>
                            openPanel('refunds')
                        }
                        color="bg-rose-600"
                        count={
                            refundRequests.length
                        }
                    />

                </nav>

                {/* -------------------------------------- */}
                {/* PRIMARY WORKSPACE */}
                {/* -------------------------------------- */}

                <main className="min-h-0 min-w-0 flex-1">

                    <section className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)]">

                        {/* -------------------------------------- */}
                        {/* PANEL HEADER */}
                        {/* -------------------------------------- */}

                        <div className="shrink-0">
                            <CashierPanelHeader
                                activePanel={
                                    activePanel
                                }
                                onClose={
                                    closePanel
                                }
                            />
                        </div>

                        {/* -------------------------------------- */}
                        {/* PRIMARY COMPONENT */}
                        {/* -------------------------------------- */}

                        <div className="min-h-0 flex-1 overflow-y-auto">

                            {activePanel === null ? (
                                <CashierOverview
                                    transactions={
                                        filteredTransactions
                                    }
                                    search={
                                        search
                                    }
                                    setSearch={
                                        setSearch
                                    }
                                    onOpen={
                                        openGoods
                                    }
                                />
                            ) : activePanel ===
                                'payments' ? (
                                <PaymentConfirmation
                                    selectedPayment={
                                        selectedPayment
                                    }
                                    setSelectedPayment={
                                        setSelectedPayment
                                    }
                                    onBack={() =>
                                        setSelectedPayment(
                                            null
                                        )
                                    }
                                />
                            ) : activePanel ===
                                'goods' ? (
                                <GoodsTracking
                                    selectedGoods={
                                        selectedGoods
                                    }
                                    setSelectedGoods={
                                        setSelectedGoods
                                    }
                                    onBack={() =>
                                        setSelectedGoods(
                                            null
                                        )
                                    }
                                />
                            ) : (
                                <Refunds
                                    selectedRefund={
                                        selectedRefund
                                    }
                                    setSelectedRefund={
                                        setSelectedRefund
                                    }
                                    onBack={() =>
                                        setSelectedRefund(
                                            null
                                        )
                                    }
                                />
                            )}

                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}

// --------------------------------------
// MATRIX NAVIGATION BUTTON
// --------------------------------------

function PanelTrigger({
    icon,
    label,
    onClick,
    color,
    isActive,
    count,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${isActive
                ? `${color} scale-105 text-white shadow-md`
                : 'border border-slate-200/60 bg-slate-50/80 text-slate-400 shadow-sm hover:border-slate-300 hover:bg-white hover:text-slate-700'
                }`}
        >
            {icon}

            {/* -------------------------------------- */}
            {/* COUNT */}
            {/* -------------------------------------- */}

            {count > 0 && (
                <span
                    className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[9px] font-bold ${isActive
                        ? 'bg-white text-slate-900'
                        : 'bg-rose-600 text-white'
                        }`}
                >
                    {count}
                </span>
            )}

            {/* -------------------------------------- */}
            {/* TOOLTIP */}
            {/* -------------------------------------- */}

            <div className="pointer-events-none absolute left-full z-50 ml-4 translate-x-[-8px] whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100">
                {label}

                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
            </div>
        </button>
    );
}