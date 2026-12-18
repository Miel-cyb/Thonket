import { ArrowLeft } from 'lucide-react';

// This component renders a back button with an arrow icon and customizable text.
export default function BackButton({
    children,
    onClick,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900"
        >
            <ArrowLeft size={14} />
            {children}
        </button>
    );
}