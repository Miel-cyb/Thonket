import {
    CheckCircle2,
    Warehouse,
    Package,
    PackageCheck,
    Truck,
    AlertTriangle,
    ShieldCheck,
} from 'lucide-react';

import BackButton from '../BackButton';
import GoodsBadge from '../GoodsBadge';
import SectionLabel from '../SectionLabel';
import TimelineItem from '../TimelineItem';

import { money } from '../../../../utils/cashier_utils';

// This component renders the details of a specific goods order, including its fulfillment timeline,
//  order health, warehouse information, and purchase value. It provides a back button to return to the goods tracking view.
export default function GoodsDetail({
    goods,
    onBack,
}) {
    return (
        <div className="w-full p-7">
            <div className="mx-auto max-w-6xl">
                <BackButton onClick={onBack}>
                    Back to goods tracking
                </BackButton>

                <div className="mt-5 grid grid-cols-3 gap-5">
                    <div className="col-span-2 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="flex items-start justify-between border-b border-slate-100 p-6">
                            <div>
                                <SectionLabel>
                                    Purchase
                                </SectionLabel>

                                <h4 className="mt-1 text-lg font-bold">
                                    {goods.id}
                                </h4>

                                <p className="mt-1 text-xs text-slate-400">
                                    {goods.customer} ·{' '}
                                    {goods.customerCode}
                                </p>
                            </div>

                            <GoodsBadge
                                status={goods.fulfillment}
                            />
                        </div>

                        <div className="p-6">
                            <SectionLabel>
                                Fulfillment Timeline
                            </SectionLabel>

                            <div className="mt-6">
                                <TimelineItem
                                    icon={<CheckCircle2 size={15} />}
                                    title="Payment Confirmed"
                                    description="Customer payment has been confirmed."
                                    done
                                />

                                <TimelineItem
                                    icon={<Warehouse size={15} />}
                                    title="Warehouse Received"
                                    description="Purchase has been received by the warehouse."
                                    done
                                />

                                <TimelineItem
                                    icon={<Package size={15} />}
                                    title="Picking Completed"
                                    description={`${goods.items} items accounted for.`}
                                    done
                                />

                                <TimelineItem
                                    icon={<PackageCheck size={15} />}
                                    title="Packing"
                                    description={
                                        goods.packing === 'COMPLETED'
                                            ? 'All goods have been packed.'
                                            : 'Warehouse is currently packing the goods.'
                                    }
                                    done={
                                        goods.packing === 'COMPLETED'
                                    }
                                />

                                <TimelineItem
                                    icon={<Truck size={15} />}
                                    title="Fulfillment"
                                    description={
                                        goods.fulfillment === 'DELIVERED'
                                            ? 'Goods delivered successfully.'
                                            : goods.fulfillment === 'READY'
                                                ? 'Goods are ready for dispatch.'
                                                : goods.fulfillment === 'DISPATCHED'
                                                    ? 'Goods have left the warehouse.'
                                                    : 'Fulfillment is in progress.'
                                    }
                                    done={
                                        goods.fulfillment === 'DELIVERED'
                                    }
                                    last
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                            <SectionLabel>
                                Order Health
                            </SectionLabel>

                            {goods.issue ? (
                                <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 p-4">
                                    <div className="flex items-center gap-2 text-rose-600">
                                        <AlertTriangle size={15} />

                                        <span className="text-xs font-bold">
                                            Issue Detected
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-5 text-rose-700">
                                        {goods.issue}
                                    </p>

                                    <button
                                        type="button"
                                        className="mt-4 w-full rounded-lg bg-rose-600 py-2.5 text-[10px] font-bold text-white"
                                    >
                                        Resolve Issue
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                    <div className="flex items-center gap-2 text-emerald-600">
                                        <ShieldCheck size={16} />

                                        <span className="text-xs font-bold">
                                            Good Standing
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-5 text-emerald-700">
                                        No fulfillment issues reported.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                            <SectionLabel>
                                Warehouse
                            </SectionLabel>

                            <p className="mt-2 text-sm font-bold">
                                Accra Central Warehouse
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                {goods.items} items accounted for
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                            <SectionLabel>
                                Purchase Value
                            </SectionLabel>

                            <p className="mt-2 text-xl font-bold">
                                {money(goods.amount)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}