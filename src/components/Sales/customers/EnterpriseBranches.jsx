'use client';

import React, { useEffect, useState } from 'react';
import {
    GitBranch,
    MapPin,
    Plus,
    X,
    Users,
    Phone,
    Building
} from 'lucide-react';

import {
    FormSection,
    InputWrapper,
    FormInput
} from './FormPrimitives';

import MapPickerModal from '../../Map/MapPickerModal';

const EMPTY_BRANCH = {
    name: '',
    address: '',
    phone: '',
    location: null,
    employees: []
};

const EMPTY_EMPLOYEE = {
    name: '',
    role: '',
    email: '',
    phone: ''
};

export default function EnterpriseBranches({
    branches = [],
    newBranch = {},
    setNewBranch,
    newEmployee = {},
    setNewEmployee,
    onAddBranch,
    onRemoveBranch,
    customerType
}) {
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const isBusiness =
        String(customerType || '')
            .trim()
            .toUpperCase() === 'BUSINESS';

    useEffect(() => {
        if (!isBusiness) {
            setSubmitted(false);
            setIsMapOpen(false);
        }
    }, [isBusiness]);

    if (!isBusiness) {
        return null;
    }

    const branch = {
        ...EMPTY_BRANCH,
        ...newBranch
    };

    const employee = {
        ...EMPTY_EMPLOYEE,
        ...newEmployee
    };

    const address = String(
        branch.address || ''
    ).trim();

    const hasLocation =
        branch.location?.type === 'Point' &&
        Array.isArray(branch.location?.coordinates) &&
        branch.location.coordinates.length === 2 &&
        Number.isFinite(
            Number(branch.location.coordinates[0])
        ) &&
        Number.isFinite(
            Number(branch.location.coordinates[1])
        );

    const errors = {
        name: !String(branch.name || '').trim(),
        address: !address,
        location: !hasLocation,
        employeeName: !String(employee.name || '').trim(),
        employeeRole: !String(employee.role || '').trim(),
        employeePhone: !String(employee.phone || '').trim()
    };

    const updateBranch = (field, value) => {
        setNewBranch(prev => ({
            ...prev,
            [field]: value
        }));

        setSubmitted(false);
    };

    const updateEmployee = (field, value) => {
        setNewEmployee(prev => ({
            ...prev,
            [field]: value
        }));

        setSubmitted(false);
    };

    const handleLocationConfirm = selected => {
        if (!selected) return;

        const lat = Number(
            selected?.coordinates?.lat
        );

        const lng = Number(
            selected?.coordinates?.lng
        );

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng)
        ) {
            return;
        }

        setNewBranch(prev => ({
            ...prev,
            address: String(
                selected.address || ''
            ).trim(),
            location: {
                type: 'Point',
                coordinates: [lng, lat]
            }
        }));

        setSubmitted(false);
        setIsMapOpen(false);
    };

    const handleSaveBranch = () => {
        if (!isBusiness) return;

        setSubmitted(true);

        if (Object.values(errors).some(Boolean)) {
            return;
        }

        onAddBranch({
            name: String(branch.name).trim(),
            address,
            phone: String(branch.phone || '').trim(),
            location: {
                type: 'Point',
                coordinates: [
                    Number(branch.location.coordinates[0]),
                    Number(branch.location.coordinates[1])
                ]
            },
            employees: [
                {
                    name: String(employee.name).trim(),
                    role: String(employee.role).trim(),
                    email: String(employee.email || '').trim(),
                    phone: String(employee.phone).trim()
                }
            ],
            isActive: true
        });

        setNewBranch({ ...EMPTY_BRANCH });
        setNewEmployee({ ...EMPTY_EMPLOYEE });
        setSubmitted(false);
        setIsMapOpen(false);
    };

    return (
        <>
            <FormSection
                title={`Enterprise Branches & Regional Hubs (${branches.length})`}
                icon={GitBranch}
            >
                <div className="space-y-5">

                    {branches.length > 0 && (
                        <div className="space-y-3">

                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900">
                                        Saved Branches
                                    </h4>

                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Branches already added to this enterprise.
                                    </p>
                                </div>

                                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                    {branches.length}
                                </span>
                            </div>

                            {branches.map((item, index) => (
                                <div
                                    key={index}
                                    className="bg-white border border-slate-200 rounded-xl p-4"
                                >
                                    <div className="flex items-start justify-between gap-4">

                                        <div className="flex items-start gap-3 min-w-0">

                                            <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                                                <Building size={18} />
                                            </div>

                                            <div className="min-w-0">
                                                <h5 className="text-sm font-bold text-slate-900">
                                                    {item.name}
                                                </h5>

                                                <div className="flex flex-wrap gap-4 mt-2">

                                                    {item.address && (
                                                        <span className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <MapPin
                                                                size={13}
                                                                className="text-indigo-500"
                                                            />
                                                            {item.address}
                                                        </span>
                                                    )}

                                                    {item.phone && (
                                                        <span className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <Phone size={13} />
                                                            {item.phone}
                                                        </span>
                                                    )}

                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onRemoveBranch(index)
                                            }
                                            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                            title="Remove Branch"
                                        >
                                            <X size={16} />
                                        </button>

                                    </div>

                                    {item.employees?.length > 0 && (
                                        <div className="mt-4 pt-3 border-t border-slate-100">

                                            <div className="flex items-center gap-2 mb-2">
                                                <Users
                                                    size={14}
                                                    className="text-indigo-600"
                                                />

                                                <span className="text-xs font-semibold text-slate-600">
                                                    Branch Staff
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-2">

                                                {item.employees.map(
                                                    (emp, empIndex) => (
                                                        <div
                                                            key={empIndex}
                                                            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
                                                        >
                                                            <p className="text-xs font-semibold text-slate-800">
                                                                {emp.name}
                                                            </p>

                                                            <p className="text-[11px] text-slate-400 mt-0.5">
                                                                {emp.role}
                                                                {emp.phone
                                                                    ? ` • ${emp.phone}`
                                                                    : ''}
                                                            </p>
                                                        </div>
                                                    )
                                                )}

                                            </div>
                                        </div>
                                    )}

                                </div>
                            ))}
                        </div>
                    )}

                    <div className="border border-slate-200 rounded-xl overflow-hidden">

                        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">

                            <div className="flex items-center gap-3">

                                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                                    <Plus size={18} />
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-slate-900">
                                        Add New Branch
                                    </h4>

                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Complete the branch and employee details before saving.
                                    </p>
                                </div>

                            </div>
                        </div>

                        <div className="p-5 space-y-6">

                            <div>

                                <h5 className="text-sm font-bold text-slate-900 mb-4">
                                    Branch Details
                                </h5>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                    <InputWrapper
                                        label="Branch Name"
                                        required
                                        error={
                                            submitted && errors.name
                                                ? 'Branch name is required.'
                                                : ''
                                        }
                                    >
                                        <FormInput
                                            type="text"
                                            placeholder="e.g. Kumasi Branch"
                                            value={branch.name}
                                            onChange={e =>
                                                updateBranch(
                                                    'name',
                                                    e.target.value
                                                )
                                            }
                                            error={
                                                submitted &&
                                                errors.name
                                            }
                                        />
                                    </InputWrapper>

                                    <InputWrapper label="Branch Phone">
                                        <FormInput
                                            type="tel"
                                            placeholder="+233 24 123 4567"
                                            value={branch.phone}
                                            onChange={e =>
                                                updateBranch(
                                                    'phone',
                                                    e.target.value
                                                )
                                            }
                                            icon={Phone}
                                        />
                                    </InputWrapper>

                                    <div className="sm:col-span-2">

                                        <InputWrapper
                                            label="Branch Location"
                                            required
                                            error={
                                                submitted &&
                                                    (errors.address ||
                                                        errors.location)
                                                    ? 'Branch location is required. Please select the branch location on the map.'
                                                    : ''
                                            }
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsMapOpen(true)
                                                }
                                                className={`w-full text-left rounded-xl border ${submitted &&
                                                    (errors.address ||
                                                        errors.location)
                                                    ? 'border-rose-500'
                                                    : address &&
                                                        hasLocation
                                                        ? 'border-indigo-200 bg-indigo-50/30'
                                                        : 'border-slate-200 bg-slate-50/60'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-4 p-4">

                                                    <div
                                                        className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${address &&
                                                            hasLocation
                                                            ? 'bg-indigo-600 text-white'
                                                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                                                            }`}
                                                    >
                                                        <MapPin size={20} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">

                                                        {address &&
                                                            hasLocation ? (
                                                            <p className="text-sm font-bold text-slate-900 truncate">
                                                                {address}
                                                            </p>
                                                        ) : (
                                                            <>
                                                                <p className="text-sm font-bold text-slate-700">
                                                                    Select Branch Location
                                                                </p>

                                                                <p className="text-xs text-slate-400 mt-1">
                                                                    Search for the branch or select its exact location on the map.
                                                                </p>
                                                            </>
                                                        )}

                                                    </div>

                                                    <span className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-[10px] font-black uppercase">
                                                        {address &&
                                                            hasLocation
                                                            ? 'Change'
                                                            : 'Select'}
                                                    </span>

                                                </div>
                                            </button>
                                        </InputWrapper>

                                    </div>
                                </div>
                            </div>

                            <div className="pt-5 border-t border-slate-200">

                                <div className="flex items-center gap-2 mb-4">
                                    <Users
                                        size={16}
                                        className="text-indigo-600"
                                    />

                                    <div>
                                        <h5 className="text-sm font-bold text-slate-900">
                                            Primary Branch Employee
                                        </h5>

                                        <p className="text-xs text-slate-400">
                                            Provide the main contact for this branch.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                    <InputWrapper
                                        label="Employee Name"
                                        required
                                        error={
                                            submitted &&
                                                errors.employeeName
                                                ? 'Employee name is required.'
                                                : ''
                                        }
                                    >
                                        <FormInput
                                            type="text"
                                            placeholder="Full name"
                                            value={employee.name}
                                            onChange={e =>
                                                updateEmployee(
                                                    'name',
                                                    e.target.value
                                                )
                                            }
                                            error={
                                                submitted &&
                                                errors.employeeName
                                            }
                                        />
                                    </InputWrapper>

                                    <InputWrapper
                                        label="Role"
                                        required
                                        error={
                                            submitted &&
                                                errors.employeeRole
                                                ? 'Employee role is required.'
                                                : ''
                                        }
                                    >
                                        <FormInput
                                            type="text"
                                            placeholder="e.g. Branch Manager"
                                            value={employee.role}
                                            onChange={e =>
                                                updateEmployee(
                                                    'role',
                                                    e.target.value
                                                )
                                            }
                                            error={
                                                submitted &&
                                                errors.employeeRole
                                            }
                                        />
                                    </InputWrapper>

                                    <InputWrapper label="Email Address">
                                        <FormInput
                                            type="email"
                                            placeholder="name@company.com"
                                            value={employee.email}
                                            onChange={e =>
                                                updateEmployee(
                                                    'email',
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </InputWrapper>

                                    <InputWrapper
                                        label="Phone Contact"
                                        required
                                        error={
                                            submitted &&
                                                errors.employeePhone
                                                ? 'Employee phone is required.'
                                                : ''
                                        }
                                    >
                                        <FormInput
                                            type="tel"
                                            placeholder="+233 24 123 4567"
                                            value={employee.phone}
                                            onChange={e =>
                                                updateEmployee(
                                                    'phone',
                                                    e.target.value
                                                )
                                            }
                                            error={
                                                submitted &&
                                                errors.employeePhone
                                            }
                                            icon={Phone}
                                        />
                                    </InputWrapper>

                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-200 flex justify-end">

                                <button
                                    type="button"
                                    onClick={handleSaveBranch}
                                    className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
                                >
                                    <Plus size={16} />
                                    Save Branch Hub
                                </button>

                            </div>

                        </div>
                    </div>

                </div>
            </FormSection>

            <MapPickerModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                onConfirm={handleLocationConfirm}
                initialLocation={branch.location}
            />
        </>
    );
}