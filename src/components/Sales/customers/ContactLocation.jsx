'use client';

import React from 'react';
import { Mail, PhoneCall } from 'lucide-react';

import {
    FormSection,
    InputWrapper,
    FormInput
} from './FormPrimitives';

export default function ContactLocation({
    formData,
    errors = {},
    onChange
}) {
    const contactInfo = formData?.contactInfo || {};

    return (
        <FormSection
            title="Direct Communication"
            icon={PhoneCall}
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* PRIMARY CONTACT PHONE */}
                <InputWrapper
                    label="Primary Contact Phone"
                    required
                    error={errors.phone}
                >
                    <FormInput
                        type="tel"
                        required
                        placeholder="+233 24 123 4567"
                        value={contactInfo.phone || ''}
                        onChange={(e) =>
                            onChange(
                                'contactInfo.phone',
                                e.target.value
                            )
                        }
                        error={errors.phone}
                        icon={PhoneCall}
                    />
                </InputWrapper>

                {/* OPTIONAL EMAIL */}
                <InputWrapper
                    label="Email Address"
                    error={errors.email}
                >
                    <FormInput
                        type="email"
                        placeholder="jane.doe@example.com"
                        value={contactInfo.email || ''}
                        onChange={(e) =>
                            onChange(
                                'contactInfo.email',
                                e.target.value
                            )
                        }
                        error={errors.email}
                        icon={Mail}
                    />
                </InputWrapper>

            </div>
        </FormSection>
    );
}