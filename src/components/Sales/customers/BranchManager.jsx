'use client';

import { useState } from 'react';
import { GitBranch, Plus, Users, X, MapPin, Phone, Mail, Trash2, Building2 } from 'lucide-react';
import { FormSection } from './FormPrimitives';

export default function BranchManager({ branches, onBranchesChange }) {
    const [newBranch, setNewBranch] = useState({
        name: "",
        address: "",
        phone: "",
        employees: []
    });

    const [newEmployee, setNewEmployee] = useState({ name: "", role: "", email: "", phone: "" });

    const addEmployeeToNewBranch = () => {
        if (!newEmployee.name.trim()) return;
        setNewBranch(prev => ({
            ...prev,
            employees: [...prev.employees, { ...newEmployee }]
        }));
        setNewEmployee({ name: "", role: "", email: "", phone: "" });
    };

    const removeEmployeeFromNewBranch = (index) => {
        setNewBranch(prev => ({
            ...prev,
            employees: prev.employees.filter((_, i) => i !== index)
        }));
    };

    const addBranch = () => {
        if (!newBranch.name.trim() || !newBranch.address.trim()) return;
        const updatedBranches = [
            ...branches,
            {
                ...newBranch,
                isActive: true,
                location: { type: "Point", coordinates: [0, 0] }
            }
        ];
        onBranchesChange(updatedBranches);
        setNewBranch({ name: "", address: "", phone: "", employees: [] });
    };

    const removeBranch = (index) => {
        const updatedBranches = branches.filter((_, i) => i !== index);
        onBranchesChange(updatedBranches);
    };

    return (
        <FormSection title={`Enterprise Branches (${branches.length})`} icon={GitBranch}>
            <div className="space-y-6">

                {/* EXISTING BRANCHES LIST */}
                {branches.length > 0 ? (
                    <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                        {branches.map((branch, index) => (
                            <div
                                key={index}
                                className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4 transition-all hover:border-indigo-200 hover:shadow-md group"
                            >
                                <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2.5">
                                            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 shadow-2xs group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                <Building2 size={16} />
                                            </span>
                                            <h5 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                                                {branch.name}
                                            </h5>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                Active
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium pl-9">
                                            <span className="flex items-center gap-1.5">
                                                <MapPin size={13} className="text-slate-400 shrink-0" />
                                                {branch.address}
                                            </span>
                                            {branch.phone && (
                                                <span className="flex items-center gap-1.5">
                                                    <Phone size={13} className="text-slate-400 shrink-0" />
                                                    {branch.phone}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeBranch(index)}
                                        className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-all"
                                        title="Remove Branch"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                {/* BRANCH EMPLOYEES */}
                                {branch.employees && branch.employees.length > 0 && (
                                    <div className="space-y-2.5 pt-1 pl-9">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                                <Users size={13} className="text-indigo-500" /> Assigned Staff Members ({branch.employees.length})
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {branch.employees.map((emp, empIdx) => (
                                                <div key={empIdx} className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/60 text-xs flex flex-col justify-between space-y-1.5 transition-colors hover:bg-slate-50">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-bold text-slate-800">{emp.name}</span>
                                                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold text-[10px] border border-indigo-100/50">
                                                            {emp.role || 'Staff'}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                                        {emp.email && (
                                                            <span className="flex items-center gap-1 truncate max-w-[160px]">
                                                                <Mail size={11} className="text-slate-400 shrink-0" />
                                                                {emp.email}
                                                            </span>
                                                        )}
                                                        {emp.phone && (
                                                            <span className="flex items-center gap-1">
                                                                <Phone size={11} className="text-slate-400 shrink-0" />
                                                                {emp.phone}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 px-4 bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl">
                        <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <GitBranch size={20} />
                        </div>
                        <h4 className="text-xs font-bold text-slate-800">No branches added yet</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">Register your first enterprise location using the form below.</p>
                    </div>
                )}

                {/* ADD NEW BRANCH CARD */}
                <div className="p-6 bg-gradient-to-b from-slate-50/80 to-slate-100/40 border border-slate-200 rounded-3xl space-y-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                            <span className="p-1 rounded-lg bg-indigo-600 text-white shadow-2xs">
                                <Plus size={14} />
                            </span>
                            Register New Branch & Personnel
                        </h4>
                        <span className="text-[11px] font-medium text-slate-400">* Required fields</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-600">Branch Name *</label>
                            <input
                                type="text"
                                placeholder="e.g. Downtown Flagship"
                                value={newBranch.name}
                                onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs transition-all"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-600">Physical Address *</label>
                            <input
                                type="text"
                                placeholder="e.g. 45 Independence Ave"
                                value={newBranch.address}
                                onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs transition-all"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-600">Branch Phone</label>
                            <input
                                type="text"
                                placeholder="e.g. +233 30 200 0000"
                                value={newBranch.phone}
                                onChange={(e) => setNewBranch({ ...newBranch, phone: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs transition-all"
                            />
                        </div>
                    </div>

                    {/* EMPLOYEE SUBSECTION FOR NEW BRANCH */}
                    <div className="space-y-3.5 pt-3 border-t border-slate-200/60">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <Users size={14} className="text-indigo-600" /> Associated Staff ({newBranch.employees.length})
                            </span>
                        </div>

                        {newBranch.employees.length > 0 && (
                            <div className="space-y-2">
                                {newBranch.employees.map((emp, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl text-xs shadow-2xs">
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                            <span className="font-bold text-slate-800">{emp.name}</span>
                                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px] border border-indigo-100">
                                                {emp.role || 'General'}
                                            </span>
                                            {emp.email && <span className="text-slate-500 text-[11px]">{emp.email}</span>}
                                            {emp.phone && <span className="text-slate-400 text-[11px]">{emp.phone}</span>}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeEmployeeFromNewBranch(index)}
                                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                                            title="Remove Employee"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
                            <input
                                type="text"
                                placeholder="Employee Name"
                                value={newEmployee.name}
                                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                className="sm:col-span-3 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                            />
                            <input
                                type="text"
                                placeholder="Role (e.g. Manager)"
                                value={newEmployee.role}
                                onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
                                className="sm:col-span-3 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                            />
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={newEmployee.email}
                                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                                className="sm:col-span-3 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                            />
                            <input
                                type="tel"
                                placeholder="Phone"
                                value={newEmployee.phone}
                                onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                                className="sm:col-span-2 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                            />
                            <button
                                type="button"
                                onClick={addEmployeeToNewBranch}
                                className="sm:col-span-1 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold flex items-center justify-center transition-all border border-indigo-200 shadow-2xs"
                                title="Add Employee to Branch"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="pt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={addBranch}
                            disabled={!newBranch.name.trim() || !newBranch.address.trim()}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            <Plus size={15} /> Save Branch Entry
                        </button>
                    </div>
                </div>

            </div>
        </FormSection>
    );
}