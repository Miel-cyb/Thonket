'use client';

import React from 'react';
import {
    MessageSquareText,
    Check,
    Smartphone,
    MessageCircle,
    Mail,
    PhoneCall,
    CircleHelp,
    Gauge,
    Zap
} from 'lucide-react';

import {
    FormSection,
    InputWrapper
} from './FormPrimitives';

export default function CommunicationPreferences({
    preferences = {},
    onChange
}) {
    const safePreferences = preferences || {};

    const handlePrefChange = (field, value) => {
        onChange(
            `communicationPreferences.${field}`,
            value
        );
    };

    const channelOptions = [
        {
            value: 'WHATSAPP',
            label: 'WhatsApp',
            description: 'Messages and updates',
            icon: MessageCircle
        },
        {
            value: 'SMS',
            label: 'SMS',
            description: 'Text messages',
            icon: Smartphone
        },
        {
            value: 'EMAIL',
            label: 'Email',
            description: 'Email messages',
            icon: Mail
        },
        {
            value: 'PHONE_CALL',
            label: 'Phone Call',
            description: 'Direct calls',
            icon: PhoneCall
        }
    ];

    const literacyOptions = [
        {
            value: 'LOW',
            label: 'Basic',
            description:
                'I need some help using digital tools.',
            icon: CircleHelp
        },
        {
            value: 'MEDIUM',
            label: 'Comfortable',
            description:
                'I can use common apps on my own.',
            icon: Gauge
        },
        {
            value: 'HIGH',
            label: 'Advanced',
            description:
                'I am confident using digital tools.',
            icon: Zap
        }
    ];

    return (
        <FormSection
            title="Social & Communication Preferences"
            icon={MessageSquareText}
        >
            <div className="space-y-5">

                {/* PREFERRED COMMUNICATION CHANNEL */}
                <InputWrapper
                    label="Preferred Communication Channel"
                    required
                >
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {channelOptions.map((option) => {
                            const Icon = option.icon;

                            const isSelected =
                                safePreferences.channel ===
                                option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        handlePrefChange(
                                            'channel',
                                            option.value
                                        )
                                    }
                                    aria-pressed={isSelected}
                                    className={`
                                        relative
                                        w-full
                                        text-left
                                        rounded-lg
                                        border
                                        px-3
                                        py-3
                                        transition-all
                                        duration-200
                                        focus:outline-none
                                        focus:ring-2
                                        focus:ring-indigo-500
                                        focus:ring-offset-1
                                        ${isSelected
                                            ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                                            : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                                        }
                                    `}
                                >
                                    {/* SELECTED */}
                                    {isSelected && (
                                        <div className="absolute top-2.5 right-2.5 h-4.5 w-4.5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                                            <Check
                                                size={10}
                                                strokeWidth={3}
                                            />
                                        </div>
                                    )}

                                    <div
                                        className={`
                                            h-8
                                            w-8
                                            rounded-lg
                                            flex
                                            items-center
                                            justify-center
                                            mb-2
                                            ${isSelected
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-slate-100 text-slate-500'
                                            }
                                        `}
                                    >
                                        <Icon size={16} />
                                    </div>

                                    <p
                                        className={`
                                            text-xs
                                            font-bold
                                            ${isSelected
                                                ? 'text-indigo-900'
                                                : 'text-slate-800'
                                            }
                                        `}
                                    >
                                        {option.label}
                                    </p>

                                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                                        {option.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>

                    {!safePreferences.channel && (
                        <p className="text-[11px] text-rose-500 font-medium mt-2">
                            Please select your preferred communication channel.
                        </p>
                    )}
                </InputWrapper>

                {/* DIGITAL LITERACY */}
                <InputWrapper
                    label="Digital Literacy Level"
                    required
                >
                    <p className="text-[11px] text-slate-400 mb-2.5">
                        How comfortable are you using digital tools and services?
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {literacyOptions.map((option) => {
                            const Icon = option.icon;

                            const isSelected =
                                safePreferences.digitalLiteracyLevel ===
                                option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        handlePrefChange(
                                            'digitalLiteracyLevel',
                                            option.value
                                        )
                                    }
                                    aria-pressed={isSelected}
                                    className={`
                                        relative
                                        w-full
                                        text-left
                                        rounded-lg
                                        border
                                        px-3
                                        py-3
                                        transition-all
                                        duration-200
                                        focus:outline-none
                                        focus:ring-2
                                        focus:ring-indigo-500
                                        focus:ring-offset-1
                                        ${isSelected
                                            ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                                            : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                                        }
                                    `}
                                >
                                    {/* SELECTED */}
                                    {isSelected && (
                                        <div className="absolute top-2.5 right-2.5 h-4.5 w-4.5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                                            <Check
                                                size={10}
                                                strokeWidth={3}
                                            />
                                        </div>
                                    )}

                                    <div
                                        className={`
                                            h-8
                                            w-8
                                            rounded-lg
                                            flex
                                            items-center
                                            justify-center
                                            mb-2
                                            ${isSelected
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-slate-100 text-slate-500'
                                            }
                                        `}
                                    >
                                        <Icon size={16} />
                                    </div>

                                    <p
                                        className={`
                                            text-xs
                                            font-bold
                                            ${isSelected
                                                ? 'text-indigo-900'
                                                : 'text-slate-800'
                                            }
                                        `}
                                    >
                                        {option.label}
                                    </p>

                                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed pr-3">
                                        {option.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>

                    {!safePreferences.digitalLiteracyLevel && (
                        <p className="text-[11px] text-rose-500 font-medium mt-2">
                            Please select your digital literacy level.
                        </p>
                    )}
                </InputWrapper>

                {/* AUTOMATED NOTIFICATIONS */}
                <div>
                    <label
                        className="
                            flex
                            items-start
                            gap-3
                            cursor-pointer
                            select-none
                            rounded-lg
                            border
                            border-slate-200
                            bg-white
                            px-3.5
                            py-3
                            transition-all
                            hover:border-indigo-300
                        "
                    >
                        <input
                            type="checkbox"
                            checked={
                                safePreferences
                                    .allowAutomatedNotifications ??
                                true
                            }
                            onChange={(e) =>
                                handlePrefChange(
                                    'allowAutomatedNotifications',
                                    e.target.checked
                                )
                            }
                            className="
                                mt-0.5
                                h-4
                                w-4
                                shrink-0
                                rounded
                                border-slate-300
                                text-indigo-600
                                focus:ring-indigo-500
                                cursor-pointer
                            "
                        />

                        <div>
                            <span className="block text-xs font-bold text-slate-800">
                                Allow Automated Notifications & Reminders
                            </span>

                            <span className="block text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                                Receive important updates and reminders
                                through your preferred communication channel.
                            </span>
                        </div>
                    </label>
                </div>

            </div>
        </FormSection>
    );
}