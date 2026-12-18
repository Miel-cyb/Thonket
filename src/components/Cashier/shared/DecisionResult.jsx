import {
    CheckCircle2,
    XCircle,
} from 'lucide-react';


// This component renders a decision result message, indicating success or failure,
//  along with a title, description, and a back button to return to the previous view.
export default function DecisionResult({
    success,
    title,
    description,
    onBack,
}) {
    return (
        <div className="flex min-h-[500px] items-center justify-center p-7">
            <div className="text-center">
                <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${success
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-rose-50 text-rose-600'
                        }`}
                >
                    {success ? (
                        <CheckCircle2 size={30} />
                    ) : (
                        <XCircle size={30} />
                    )}
                </div>

                <h4 className="mt-5 text-lg font-bold text-slate-900">
                    {title}
                </h4>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-400">
                    {description}
                </p>

                <button
                    type="button"
                    onClick={onBack}
                    className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white"
                >
                    Back to Queue
                </button>
            </div>
        </div>
    );
}