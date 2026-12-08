'use client';

import {
    Banknote,
    Building2,
    CheckCircle2,
    ChevronDown,
    CreditCard,
    GitBranch,
    Mail,
    MapPin,
    Navigation,
    Phone,
    Receipt,
    ShieldAlert,
    User
} from 'lucide-react';

import MapPickerModal from '../../../Map/MapPickerModal';
import { money } from './CARTUTILS';

// This component is responsible for displaying the checkout panel in the sales order entry page. It shows the selected customer, branch selection (if applicable), location confirmation, payment method selection, and financial summary. It also provides a button to execute the order.
export default function CheckoutPanel({
    selectedCustomer,
    customerType,
    isBusiness,
    phone,
    email,
    customerCode,
    branches,
    selectedBranch,
    selectedBranchId,
    setSelectedBranchId,
    localCoords,
    hasCoordinates,
    isMapOpen,
    setIsMapOpen,
    handleConfirmLocation,
    paymentMethod,
    setPaymentMethod,
    totals,
    canExecuteOrder,
    onCreateOrder
}) {
    return (
        <aside className="flex min-h-0 flex-col border-t border-slate-200 bg-white xl:border-l xl:border-t-0">
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar lg:p-5">
                <div className="space-y-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                            Checkout
                        </p>

                        <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                            Order Destination
                        </h3>
                    </div>

                    {selectedCustomer && (
                        <CustomerCard
                            customer={selectedCustomer}
                            customerType={customerType}
                            isBusiness={isBusiness}
                            phone={phone}
                            email={email}
                            customerCode={customerCode}
                        />
                    )}

                    {isBusiness && (
                        <BranchSection
                            branches={branches}
                            selectedBranch={selectedBranch}
                            selectedBranchId={selectedBranchId}
                            setSelectedBranchId={setSelectedBranchId}
                        />
                    )}

                    {isBusiness && selectedBranch && (
                        <LocationSection
                            localCoords={localCoords}
                            hasCoordinates={hasCoordinates}
                            onOpenMap={() => setIsMapOpen(true)}
                        />
                    )}

                    <PaymentSection
                        isBusiness={isBusiness}
                        paymentMethod={paymentMethod}
                        setPaymentMethod={setPaymentMethod}
                    />

                    <FinancialSummary totals={totals} />
                </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white p-4 lg:p-5">
                <button
                    type="button"
                    disabled={!canExecuteOrder}
                    onClick={onCreateOrder}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-lg transition-all hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                    <Receipt size={16} />
                    Execute Order
                    <span>→</span>
                </button>

                {isBusiness && (!selectedBranch || !hasCoordinates) && (
                    <div className="mt-2.5 flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                        <ShieldAlert size={13} className="text-amber-600" />

                        <span className="text-[10px] font-bold uppercase text-amber-800">
                            {!selectedBranch
                                ? 'Delivery Branch Required'
                                : 'Branch Location Required'}
                        </span>
                    </div>
                )}
            </div>

            {isBusiness && selectedBranch && (
                <MapPickerModal
                    isOpen={isMapOpen}
                    onClose={() => setIsMapOpen(false)}
                    onConfirm={handleConfirmLocation}
                    initialLocation={localCoords}
                />
            )}
        </aside>
    );
}

function CustomerCard({
    customer,
    customerType,
    isBusiness,
    phone,
    email,
    customerCode
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${isBusiness ? 'bg-indigo-600' : 'bg-emerald-600'
                        }`}
                >
                    {isBusiness ? <Building2 size={18} /> : <User size={18} />}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                            {customer.name}
                        </h3>

                        <span
                            className={`rounded-md px-2 py-1 text-[9px] font-bold uppercase ${isBusiness
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                        >
                            {customerType}
                        </span>
                    </div>

                    <p className="mt-0.5 font-mono text-xs font-semibold text-indigo-600">
                        {customerCode}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
                        {phone && (
                            <span className="flex items-center gap-1.5 text-xs text-slate-600">
                                <Phone size={11} className="text-slate-400" />
                                {phone}
                            </span>
                        )}

                        {email && (
                            <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
                                <Mail size={11} className="shrink-0 text-slate-400" />
                                <span className="truncate">{email}</span>
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function BranchSection({
    branches,
    selectedBranch,
    selectedBranchId,
    setSelectedBranchId
}) {
    return (
        <section className="space-y-2.5">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                    <GitBranch size={14} className="text-indigo-600" />
                    Delivery Branch
                </span>

                <span className="text-xs font-medium text-slate-400">
                    {branches.length}{' '}
                    {branches.length === 1 ? 'branch' : 'branches'}
                </span>
            </div>

            {branches.length ? (
                <>
                    <div className="relative">
                        <select
                            value={selectedBranchId || ''}
                            onChange={e =>
                                setSelectedBranchId(e.target.value || null)
                            }
                            className="w-full appearance-none rounded-xl border-2 border-slate-200 bg-white px-3.5 py-3 pr-10 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 cursor-pointer"
                        >
                            {branches.map(branch => (
                                <option
                                    key={String(branch._id || branch.id)}
                                    value={String(branch._id || branch.id)}
                                >
                                    {branch.name || 'Unnamed Branch'}
                                </option>
                            ))}
                        </select>

                        <ChevronDown
                            size={15}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                    </div>

                    {selectedBranch && (
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                            <div className="flex gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
                                    <Building2 size={15} />
                                </div>

                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <p className="truncate text-sm font-bold text-slate-900">
                                            {selectedBranch.name || 'Main Branch'}
                                        </p>

                                        <CheckCircle2
                                            size={13}
                                            className="shrink-0 text-indigo-600"
                                        />
                                    </div>

                                    {selectedBranch.address && (
                                        <div className="mt-2 flex gap-2">
                                            <MapPin
                                                size={12}
                                                className="mt-0.5 shrink-0 text-indigo-500"
                                            />

                                            <p className="text-xs leading-relaxed text-slate-600">
                                                {selectedBranch.address}
                                            </p>
                                        </div>
                                    )}

                                    {selectedBranch.phone && (
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <Phone
                                                size={11}
                                                className="text-slate-400"
                                            />

                                            <p className="text-xs text-slate-600">
                                                {selectedBranch.phone}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="flex gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-3.5">
                    <ShieldAlert
                        size={17}
                        className="shrink-0 text-amber-600"
                    />

                    <div>
                        <p className="text-xs font-bold uppercase text-amber-900">
                            No Active Branch
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-amber-700">
                            This business needs an active branch before delivery.
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}

function LocationSection({
    localCoords,
    hasCoordinates,
    onOpenMap
}) {
    return (
        <section
            className={`rounded-xl border p-3.5 ${hasCoordinates
                    ? 'border-indigo-200 bg-indigo-50/40'
                    : 'border-dashed border-amber-300 bg-amber-50'
                }`}
        >
            <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                    <Navigation
                        size={13}
                        className={
                            hasCoordinates
                                ? 'text-indigo-600'
                                : 'text-amber-600'
                        }
                    />
                    Branch Location
                </span>

                {hasCoordinates && (
                    <span className="rounded-full bg-indigo-600 px-2 py-1 text-[9px] font-bold uppercase text-white">
                        Verified
                    </span>
                )}
            </div>

            {hasCoordinates ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                        <MapPin
                            size={12}
                            className="shrink-0 text-indigo-600"
                        />

                        <span className="truncate font-mono text-xs font-semibold text-slate-700">
                            {localCoords.lat.toFixed(5)},{' '}
                            {localCoords.lng.toFixed(5)}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenMap}
                        className="shrink-0 text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                    >
                        Change Pin
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={onOpenMap}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white py-2.5 text-xs font-bold uppercase text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                    <MapPin size={13} />
                    Set Delivery Pin
                </button>
            )}
        </section>
    );
}

function PaymentSection({
    isBusiness,
    paymentMethod,
    setPaymentMethod
}) {
    return (
        <section className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Payment Settlement
            </p>

            <div className="grid grid-cols-2 gap-2">
                <PaymentButton
                    active={paymentMethod === 'cash'}
                    onClick={() => setPaymentMethod('cash')}
                    icon={<Banknote size={15} />}
                >
                    Cash / Transfer
                </PaymentButton>

                <PaymentButton
                    active={paymentMethod === 'credit'}
                    disabled={!isBusiness}
                    onClick={() =>
                        isBusiness && setPaymentMethod('credit')
                    }
                    icon={<CreditCard size={15} />}
                >
                    Net 30 Credit
                </PaymentButton>
            </div>
        </section>
    );
}

function PaymentButton({
    active,
    disabled,
    onClick,
    icon,
    children
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl border-2 text-xs font-bold uppercase transition-all ${disabled
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                    : active
                        ? 'cursor-pointer border-indigo-600 bg-indigo-600 text-white'
                        : 'cursor-pointer border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
        >
            {icon}
            {children}
        </button>
    );
}

function FinancialSummary({ totals }) {
    return (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <Receipt size={14} className="text-indigo-600" />

                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Financial Summary
                </p>
            </div>

            <SummaryRow
                label="Merchandise"
                value={money(totals.subtotal)}
            />

            {totals.discount > 0 && (
                <SummaryRow
                    label="Discounts"
                    value={`-${money(totals.discount)}`}
                    positive
                />
            )}

            <SummaryRow
                label="Processing (5%)"
                value={money(totals.processing)}
            />

            <div className="flex items-end justify-between border-t border-slate-200 pt-3">
                <span className="text-xs font-bold uppercase text-slate-500">
                    Total Due
                </span>

                <span className="font-mono text-xl font-bold text-slate-900">
                    {money(totals.total)}
                </span>
            </div>
        </section>
    );
}

function SummaryRow({ label, value, positive }) {
    return (
        <div
            className={`flex justify-between text-xs font-semibold uppercase ${positive ? 'text-emerald-600' : 'text-slate-500'
                }`}
        >
            <span>{label}</span>

            <span className="font-mono font-bold">{value}</span>
        </div>
    );
}