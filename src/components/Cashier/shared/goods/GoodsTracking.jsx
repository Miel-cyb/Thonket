import {
    Package,
    ChevronRight,
} from 'lucide-react';

import PanelSection from '../PanelSection';
import TableHead from '../TableHead';
import StatusDot from '../StatusDot';
import GoodsBadge from '../GoodsBadge';

import { goodsTracking } from '../../../../utils/cashier_utils';
import GoodsDetail from './GoodsDetail';

export default function GoodsTracking({
    selectedGoods,
    setSelectedGoods,
    onBack,
}) {
    if (selectedGoods) {
        return (
            <GoodsDetail
                goods={selectedGoods}
                onBack={onBack}
            />
        );
    }

    return (
        <div className="w-full p-6 md:p-8">
            <PanelSection
                title="Paid Goods Tracking"
                description="Monitor paid purchases through warehouse fulfillment."
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/70">
                                <TableHead>Purchase</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Warehouse</TableHead>
                                <TableHead>Picking</TableHead>
                                <TableHead>Packing</TableHead>
                                <TableHead>Fulfillment</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead />
                            </tr>
                        </thead>

                        <tbody>
                            {goodsTracking.length > 0 ? (
                                goodsTracking.map((item) => (
                                    <GoodsRow
                                        key={item.id}
                                        item={item}
                                        onClick={() =>
                                            setSelectedGoods(item)
                                        }
                                    />
                                ))
                            ) : (
                                <EmptyState />
                            )}
                        </tbody>
                    </table>
                </div>
            </PanelSection>
        </div>
    );
}

/* ---------------------------------- */
/* GOODS ROW */
/* ---------------------------------- */

function GoodsRow({ item, onClick }) {
    return (
        <tr className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            {/* Purchase */}
            <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                        <Package size={16} />
                    </div>

                    <div>
                        <p className="text-xs font-bold text-slate-800">
                            {item.id}
                        </p>

                        <p className="mt-0.5 text-[10px] text-emerald-600">
                            Payment confirmed
                        </p>
                    </div>
                </div>
            </td>

            {/* Customer */}
            <td className="px-5 py-4">
                <p className="text-xs font-semibold text-slate-700">
                    {item.customer}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                    {item.customerCode}
                </p>
            </td>

            {/* Warehouse */}
            <td className="px-5 py-4">
                <StatusDot status={item.warehouse} />
            </td>

            {/* Picking */}
            <td className="px-5 py-4">
                <StatusDot status={item.picking} />
            </td>

            {/* Packing */}
            <td className="px-5 py-4">
                <StatusDot status={item.packing} />
            </td>

            {/* Fulfillment */}
            <td className="px-5 py-4">
                <GoodsBadge status={item.fulfillment} />
            </td>

            {/* Items */}
            <td className="px-5 py-4">
                <span className="text-xs font-semibold text-slate-600">
                    {item.items}
                </span>
            </td>

            {/* Action */}
            <td className="px-5 py-4 text-right">
                <button
                    type="button"
                    onClick={onClick}
                    className="group inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                >
                    Details
                    <ChevronRight
                        size={13}
                        className="text-slate-300 transition group-hover:text-slate-600"
                    />
                </button>
            </td>
        </tr>
    );
}

/* ---------------------------------- */
/* EMPTY STATE */
/* ---------------------------------- */

function EmptyState() {
    return (
        <tr>
            <td
                colSpan={8}
                className="px-6 py-14 text-center"
            >
                <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <Package size={17} />
                    </div>

                    <p className="mt-3 text-xs font-semibold text-slate-700">
                        No goods in fulfillment
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                        Paid purchases will appear here when fulfillment begins.
                    </p>
                </div>
            </td>
        </tr>
    );
}