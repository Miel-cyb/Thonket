'use client';

import React from 'react';
import { User, Building2, ShieldCheck } from 'lucide-react';
import { FormSection, InputWrapper, FormInput } from './FormPrimitives';

export default function IdentityClassification({ formData, errors, isBusiness, onChange }) {
    const handleInputChange = (field, eOrValue) => {
        const value = eOrValue && typeof eOrValue === 'object' && 'target' in eOrValue
            ? eOrValue.target.value
            : eOrValue;
        onChange(field, value);
    };

    return (
        <FormSection title="Account Identity & Classification" icon={ShieldCheck}>
            <div className="grid grid-cols-1 gap-4">
                {/* NAME INPUT FIELD ONLY - Account type selection removed since it is handled elsewhere */}
                <InputWrapper
                    label={isBusiness ? 'Corporate Enterprise Name' : 'Full Legal Name'}
                    required
                    error={errors.name}
                >
                    <div className="relative">
                        <FormInput
                            type="text"
                            required
                            placeholder={isBusiness ? "e.g. Acme Retail Enterprise" : "e.g. Jane Doe"}
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e)}
                            error={errors.name}
                            icon={isBusiness ? Building2 : User}
                        />
                    </div>
                </InputWrapper>
            </div>
        </FormSection>
    );
}