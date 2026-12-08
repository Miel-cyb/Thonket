'use client';

import { useState } from 'react';
import {
    User,
    Building2,
    Save,
    Loader2,
    Sparkles,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';

import IdentityClassification from './IdentityClassification';
import ContactLocation from './ContactLocation';
import CommunicationPreferences from './CommunicationPrefernce';
import EnterpriseBranches from './EnterpriseBranches';
import { API_ENDPOINTS } from '@/utils/urls';

const DEFAULT_ORGANIZATION_ID = 'org_default_12345';
const DEFAULT_SALES_AGENT_ID = 'agent_default_67890';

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

export default function CreateCustomerForm({
    organizationId,
    salesAgentId,
    onCustomerCreated,
    onCancel
}) {
    const effectiveOrgId =
        organizationId ||
        (typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('organizationId')
            : '') ||
        DEFAULT_ORGANIZATION_ID;

    const effectiveAgentId =
        salesAgentId ||
        (typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('salesAgentId')
            : '') ||
        DEFAULT_SALES_AGENT_ID;

    const [formData, setFormData] = useState({
        name: '',
        type: 'INDIVIDUAL',
        status: 'ACTIVE',

        contactInfo: {
            phone: '',
            email: ''
        },

        communicationPreferences: {
            channel: 'WHATSAPP',
            digitalLiteracyLevel: 'MEDIUM',
            allowAutomatedNotifications: true
        },

        salesAssignment: {
            organizationId: effectiveOrgId,
            salesAgentId: effectiveAgentId,
            isActive: true
        },

        notes: '',
        branches: []
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const [newBranch, setNewBranch] = useState({
        ...EMPTY_BRANCH
    });

    const [newEmployee, setNewEmployee] = useState({
        ...EMPTY_EMPLOYEE
    });

    const customerType =
        String(formData.type || '').trim().toUpperCase() === 'BUSINESS'
            ? 'BUSINESS'
            : 'INDIVIDUAL';

    const isBusiness = customerType === 'BUSINESS';

    const handleCustomerTypeChange = type => {
        const nextType =
            String(type || '').trim().toUpperCase() === 'BUSINESS'
                ? 'BUSINESS'
                : 'INDIVIDUAL';

        setFormData(prev => ({
            ...prev,
            type: nextType
        }));

        setErrors({});
        setErrorMessage('');
        setSuccessMessage('');
    };

    const handleInputChange = (fieldOrEvent, eOrValue) => {
        let field;
        let value;

        if (
            fieldOrEvent &&
            typeof fieldOrEvent === 'object' &&
            'target' in fieldOrEvent
        ) {
            const target = fieldOrEvent.target;

            field = target.name || target.id;
            value =
                target.type === 'checkbox'
                    ? target.checked
                    : target.value;
        } else {
            field = fieldOrEvent;
            value =
                eOrValue &&
                    typeof eOrValue === 'object' &&
                    'target' in eOrValue
                    ? eOrValue.target.value
                    : eOrValue;
        }

        if (!field) return;

        setErrors(prev => {
            const errorKey = field.startsWith('contactInfo.')
                ? field.split('.')[1]
                : field;

            if (!prev[errorKey] && !prev[field]) {
                return prev;
            }

            const next = { ...prev };
            delete next[errorKey];
            delete next[field];

            return next;
        });

        if (field === 'type') {
            handleCustomerTypeChange(value);
            return;
        }

        if (field.startsWith('contactInfo.')) {
            const key = field.split('.')[1];

            if (!['phone', 'email'].includes(key)) {
                return;
            }

            setFormData(prev => ({
                ...prev,
                contactInfo: {
                    ...prev.contactInfo,
                    [key]: value
                }
            }));

            return;
        }

        if (field.startsWith('communicationPreferences.')) {
            const key = field.split('.')[1];

            setFormData(prev => ({
                ...prev,
                communicationPreferences: {
                    ...prev.communicationPreferences,
                    [key]: value
                }
            }));

            return;
        }

        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const addBranch = branchToSave => {
        if (!isBusiness || !branchToSave) return;

        const name = String(branchToSave.name || '').trim();
        const address = String(branchToSave.address || '').trim();
        const location = branchToSave.location;

        const validLocation =
            location?.type === 'Point' &&
            Array.isArray(location.coordinates) &&
            location.coordinates.length === 2 &&
            location.coordinates.every(value =>
                Number.isFinite(Number(value))
            );

        if (!name) {
            setErrorMessage('Branch name is required.');
            return;
        }

        if (!address) {
            setErrorMessage(
                'Branch address is required. Please select the branch location on the map.'
            );
            return;
        }

        if (!validLocation) {
            setErrorMessage(
                'Branch location is required. Please select a valid location on the map.'
            );
            return;
        }

        const employees = Array.isArray(branchToSave.employees)
            ? branchToSave.employees.map(employee => ({
                name: String(employee?.name || '').trim(),
                role: String(employee?.role || '').trim(),
                email: String(employee?.email || '').trim(),
                phone: String(employee?.phone || '').trim()
            }))
            : [];

        const branch = {
            ...branchToSave,
            name,
            address,
            phone: String(branchToSave.phone || '').trim(),
            location: {
                type: 'Point',
                coordinates: [
                    Number(location.coordinates[0]),
                    Number(location.coordinates[1])
                ]
            },
            employees,
            isActive: true
        };

        setFormData(prev => ({
            ...prev,
            branches: [...prev.branches, branch]
        }));

        setNewBranch({ ...EMPTY_BRANCH });
        setNewEmployee({ ...EMPTY_EMPLOYEE });

        setErrors(prev => {
            const next = { ...prev };
            delete next.branches;
            return next;
        });

        setErrorMessage('');
    };

    const removeBranch = index => {
        if (!isBusiness) return;

        setFormData(prev => ({
            ...prev,
            branches: prev.branches.filter((_, i) => i !== index)
        }));

        setErrorMessage('');
    };

    const validate = () => {
        const next = {};

        if (!effectiveOrgId) {
            next.organization = 'Organization ID is required.';
        }

        const name = String(formData.name || '').trim();

        if (!name) {
            next.name = isBusiness
                ? 'Business name is required.'
                : 'Full name is required.';
        }

        const phone = String(
            formData.contactInfo?.phone || ''
        ).trim();

        if (!phone) {
            next.phone = 'Phone number is required.';
        }

        const email = String(
            formData.contactInfo?.email || ''
        ).trim();

        if (email && !/\S+@\S+\.\S+/.test(email)) {
            next.email = 'Please enter a valid email address.';
        }

        if (isBusiness && formData.branches.length === 0) {
            next.branches =
                'At least one business branch is required. Add and save a branch before saving the customer profile.';
        }

        setErrors(next);

        return Object.keys(next).length === 0;
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (isSubmitting) return;

        setErrorMessage('');
        setSuccessMessage('');

        if (!validate()) {
            setErrorMessage(
                isBusiness
                    ? 'Please complete the required customer and business branch information before saving.'
                    : 'Please complete the required customer information before saving.'
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const payload = {
                name: String(formData.name || '').trim(),
                type: customerType,
                status: formData.status,

                contactInfo: {
                    phone: String(
                        formData.contactInfo?.phone || ''
                    ).trim(),

                    ...(String(
                        formData.contactInfo?.email || ''
                    ).trim()
                        ? {
                            email: String(
                                formData.contactInfo.email
                            ).trim()
                        }
                        : {})
                },

                communicationPreferences: {
                    ...formData.communicationPreferences
                },

                salesAssignment: {
                    ...formData.salesAssignment,
                    organizationId: effectiveOrgId,
                    salesAgentId: effectiveAgentId
                },

                notes: String(formData.notes || '').trim(),

                branches: isBusiness
                    ? formData.branches
                    : [],

                createdAt: new Date().toISOString()
            };

            const response = await fetch(
                `${API_ENDPOINTS.CUSTOMERS}/${effectiveOrgId}`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                }
            );

            const contentType =
                response.headers.get('content-type');

            let result = {};

            if (contentType?.includes('application/json')) {
                result = await response.json();
            } else {
                const text = await response.text();

                throw new Error(
                    `Server returned an invalid response (Status ${response.status}): ${text.slice(0, 200)}`
                );
            }

            if (!response.ok) {
                throw new Error(
                    result?.message ||
                    result?.error ||
                    'Failed to create customer profile.'
                );
            }

            setSuccessMessage(
                isBusiness
                    ? 'Business customer profile successfully created.'
                    : 'Individual customer profile successfully created.'
            );

            setTimeout(() => {
                onCustomerCreated?.(result?.data || result);
            }, 1200);
        } catch (error) {
            console.error('Submission Error:', error);

            setErrorMessage(
                error?.message ||
                'An unexpected error occurred while saving the customer profile. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/60 pb-48 font-sans">
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-8">

                <form
                    onSubmit={handleSubmit}
                    className="space-y-8"
                >

                    {errorMessage && (
                        <div
                            role="alert"
                            className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-800"
                        >
                            <AlertCircle
                                size={20}
                                className="text-rose-600 shrink-0 mt-0.5"
                            />

                            <div>
                                <div className="text-sm font-bold">
                                    Unable to save customer
                                </div>

                                <div className="text-sm font-medium mt-0.5">
                                    {errorMessage}
                                </div>
                            </div>
                        </div>
                    )}

                    {successMessage && (
                        <div
                            role="status"
                            className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-800"
                        >
                            <CheckCircle2
                                size={20}
                                className="text-emerald-600 shrink-0 mt-0.5"
                            />

                            <div>
                                <div className="text-sm font-bold">
                                    Customer saved successfully
                                </div>

                                <div className="text-sm font-medium mt-0.5">
                                    {successMessage}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="relative overflow-hidden bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/85 shadow-sm">
                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                            <div className="flex items-start sm:items-center gap-4">

                                <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 shadow-inner border border-indigo-100/50">
                                    {isBusiness ? (
                                        <Building2
                                            size={28}
                                            className="stroke-[2.25]"
                                        />
                                    ) : (
                                        <User
                                            size={28}
                                            className="stroke-[2.25]"
                                        />
                                    )}
                                </div>

                                <div>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100/60 mb-2">
                                        <Sparkles size={12} />
                                        Customer Record Setup
                                    </span>

                                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                                        {isBusiness
                                            ? 'New Commercial Enterprise Profile'
                                            : 'New Individual Consumer Profile'}
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1 font-medium">
                                        {isBusiness
                                            ? 'Create the enterprise profile, then add at least one business branch.'
                                            : 'Create the individual customer profile and provide the required contact information.'}
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">

                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                            Customer Classification Type
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <button
                                type="button"
                                onClick={() =>
                                    handleCustomerTypeChange(
                                        'INDIVIDUAL'
                                    )
                                }
                                disabled={isSubmitting}
                                aria-pressed={!isBusiness}
                                className={`relative text-left rounded-2xl p-5 border-2 transition-all flex items-start gap-4 ${!isBusiness
                                    ? 'border-indigo-600 bg-indigo-50/40 shadow-sm ring-4 ring-indigo-600/10'
                                    : 'border-slate-200 hover:border-slate-300 bg-white'
                                    } ${isSubmitting
                                        ? 'opacity-60 cursor-not-allowed'
                                        : 'cursor-pointer'
                                    }`}
                            >
                                <div
                                    className={`p-3 rounded-xl ${!isBusiness
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-500'
                                        }`}
                                >
                                    <User size={22} />
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-base text-slate-800">
                                            Individual Consumer
                                        </span>

                                        {!isBusiness && (
                                            <CheckCircle2
                                                size={20}
                                                className="text-indigo-600"
                                            />
                                        )}
                                    </div>

                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        Single personal account for individual billing, retail, and direct service tracking.
                                    </p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    handleCustomerTypeChange(
                                        'BUSINESS'
                                    )
                                }
                                disabled={isSubmitting}
                                aria-pressed={isBusiness}
                                className={`relative text-left rounded-2xl p-5 border-2 transition-all flex items-start gap-4 ${isBusiness
                                    ? 'border-indigo-600 bg-indigo-50/40 shadow-sm ring-4 ring-indigo-600/10'
                                    : 'border-slate-200 hover:border-slate-300 bg-white'
                                    } ${isSubmitting
                                        ? 'opacity-60 cursor-not-allowed'
                                        : 'cursor-pointer'
                                    }`}
                            >
                                <div
                                    className={`p-3 rounded-xl ${isBusiness
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-500'
                                        }`}
                                >
                                    <Building2 size={22} />
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-base text-slate-800">
                                            Commercial Enterprise
                                        </span>

                                        {isBusiness && (
                                            <CheckCircle2
                                                size={20}
                                                className="text-indigo-600"
                                            />
                                        )}
                                    </div>

                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        Corporate account supporting multiple branch networks, employee rosters, and B2B workflows.
                                    </p>
                                </div>
                            </button>

                        </div>
                    </div>

                    <div className="space-y-8">

                        <IdentityClassification
                            formData={formData}
                            errors={errors}
                            isBusiness={isBusiness}
                            onChange={handleInputChange}
                        />

                        <ContactLocation
                            formData={formData}
                            errors={errors}
                            onChange={handleInputChange}
                        />

                        <CommunicationPreferences
                            preferences={
                                formData.communicationPreferences
                            }
                            onChange={handleInputChange}
                        />

                        {isBusiness && (
                            <div>
                                <EnterpriseBranches
                                    customerType={customerType}
                                    branches={formData.branches}
                                    newBranch={newBranch}
                                    setNewBranch={setNewBranch}
                                    newEmployee={newEmployee}
                                    setNewEmployee={setNewEmployee}
                                    onAddBranch={addBranch}
                                    onRemoveBranch={removeBranch}
                                />

                                {errors.branches && (
                                    <div
                                        role="alert"
                                        className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-rose-700"
                                    >
                                        <AlertCircle
                                            size={16}
                                            className="shrink-0 mt-0.5"
                                        />

                                        <span className="text-sm font-semibold">
                                            {errors.branches}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                    </div>

                    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-200/80 py-4 px-6 z-50 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.05)]">

                        <div className="max-w-4xl mx-auto flex items-center justify-end gap-3">

                            {onCancel && (
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    disabled={isSubmitting}
                                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100/80 font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                        Saving Customer...
                                    </>
                                ) : (
                                    <>
                                        <Save size={16} />
                                        Save Customer Profile
                                    </>
                                )}
                            </button>

                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
}