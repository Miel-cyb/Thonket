import React from 'react';

export function FormSection({ title, icon: Icon, children, className = "" }) {
    return (
        <section className={`bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6 ${className}`}>
            {title && (
                <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2.5">
                        {Icon && <Icon size={16} className="text-indigo-600 stroke-[2.5]" />}
                        {title}
                    </h3>
                </div>
            )}
            {children}
        </section>
    );
}

export function InputWrapper({ label, required, error, icon: Icon, children, className = "" }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            {label && (
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                    {Icon && <Icon size={14} className="text-indigo-600" />}
                    {label} {required && <span className="text-rose-500">*</span>}
                </label>
            )}
            <div className="relative group">
                {children}
            </div>
            {error && <p className="text-rose-500 text-xs font-semibold mt-1">{error}</p>}
        </div>
    );
}

export function FormInput({ icon: Icon, error, ...props }) {
    return (
        <input
            {...props}
            className={`w-full ${Icon ? 'pl-11' : 'px-4'} pr-4 py-3 bg-slate-50/60 hover:bg-slate-50 focus:bg-white border border-slate-200/80 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-xs ${error ? 'border-rose-500 bg-rose-50/10 focus:border-rose-500 focus:ring-rose-500/10' : ''}`}
        />
    );
}

export function FormSelect({ options, ...props }) {
    return (
        <select
            {...props}
            className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 focus:bg-white border border-slate-200/80 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer shadow-xs"
        >
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}