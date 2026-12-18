
// This component renders a badge indicating the status of goods in the Cashier application. It accepts a `status` prop, which determines the background and text color of the badge based on predefined styles for different statuses. The badge is styled with rounded corners, padding, and a small font size to fit within the UI design.
export default function GoodsBadge({ status }) {
    const styles = {
        DELIVERED: 'bg-emerald-50 text-emerald-600',
        READY: 'bg-blue-50 text-blue-600',
        DISPATCHED: 'bg-purple-50 text-purple-600',
        PROCESSING: 'bg-amber-50 text-amber-600',
        'WAITING PAYMENT': 'bg-slate-100 text-slate-500',
        ISSUE: 'bg-rose-50 text-rose-600',
        CANCELLED: 'bg-slate-100 text-slate-500',
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold ${styles[status] || 'bg-slate-100 text-slate-500'
                }`}
        >
            {status}
        </span>
    );
}