'use client';

import { useState, useEffect } from 'react';
import { User, Building2, Phone, Mail, MapPin, BadgeCheck, X, Save, FileText, Hash, ShieldCheck } from 'lucide-react';

//This is the form to create or edit a customer profile, including contact info, credit eligibility, and internal notes.
export default function CreateCustomerForm({ salesAgentID, organizationId, customerToEdit, onCancel, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    customerCode: '',
    type: 'BUSINESS',
    status: 'ACTIVE',
    organizationId: organizationId || '',
    salesAssignment: {
      organizationId: organizationId || '',
      salesAgentId: salesAgentID || '',
      isActive: true
    },
    contactInfo: {
      phone: '',
      email: '',
      address: ''
    },
    creditEligible: false,
    creditLimit: 0,
    paymentTerms: 'IMMEDIATE',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        ...customerToEdit,
        salesAssignment: customerToEdit.salesAssignment || {
          organizationId: organizationId || '',
          salesAgentId: salesAgentID || '',
          isActive: true
        },
        contactInfo: customerToEdit.contactInfo || { phone: '', email: '', address: '' }
      });
    }
  }, [customerToEdit, organizationId, salesAgentID]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = formData.type === 'BUSINESS' ? 'Business name is required.' : 'Full name is required.';
    }
    if (!formData.contactInfo.address.trim()) newErrors.address = 'Physical address is required.';

    if (!formData.contactInfo.phone || !/^\+?[0-9\s\-()]{7,}$/.test(formData.contactInfo.phone)) {
      newErrors.phone = 'Valid phone number is required.';
    }

    if (formData.contactInfo.email && !/\S+@\S+\.\S+/.test(formData.contactInfo.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (formData.creditEligible && (!formData.creditLimit || formData.creditLimit <= 0)) {
      newErrors.creditLimit = 'Please specify a valid credit limit.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith('contactInfo.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        contactInfo: { ...prev.contactInfo, [field]: value }
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleTypeSelect = (type) => {
    setFormData(prev => ({ ...prev, type }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
    }
  };

  const isBusiness = formData.type === 'BUSINESS';

  return (
    <div className="w-full max-w-4xl mx-auto h-full flex flex-col p-2 md:p-4">
      {/* Outer container uses flex layout and relative positioning to prevent clipping */}
      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)] border border-slate-200 flex flex-col flex-1 overflow-hidden">

        {/* Header Section (Fixed at top) */}
        <div className="px-8 py-6 bg-slate-900 text-white flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter italic">
              {customerToEdit ? 'Update Customer Profile' : 'Onboard New Account'}
            </h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">
              CRM Portal • Agent ID: {salesAgentID || 'Unassigned'}
            </p>
          </div>
          <div className="h-12 w-12 md:h-14 md:w-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 shrink-0">
            {isBusiness ? <Building2 size={24} className="text-indigo-400" /> : <User size={24} className="text-indigo-400" />}
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8">

          {/* Redesigned Account Type Selection Cards (Positioned right at the top for maximum clarity and visibility) */}
          <section className="space-y-3">
            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
              Select Account Classification Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleTypeSelect('BUSINESS')}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer text-left ${isBusiness
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100'
                  : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                  }`}
              >
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${isBusiness ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  <Building2 size={22} />
                </div>
                <div>
                  <div className="font-black text-slate-900 uppercase tracking-wide text-sm">Business / Corporate</div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">For companies, enterprises, and registered trading entities</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTypeSelect('INDIVIDUAL')}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer text-left ${!isBusiness
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100'
                  : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                  }`}
              >
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${!isBusiness ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  <User size={22} />
                </div>
                <div>
                  <div className="font-black text-slate-900 uppercase tracking-wide text-sm">Individual / Retail</div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">For personal retail accounts and individual clients</div>
                </div>
              </button>
            </div>
          </section>

          {/* Identity Details */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                <User size={14} /> {isBusiness ? 'Corporate Business Name' : 'Full Legal Name'}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={isBusiness ? "e.g. Acme Global Distribution Ltd" : "e.g. John Doe"}
                className={`w-full p-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none font-bold text-slate-900 ${errors.name ? 'border-red-500' : 'border-slate-100 focus:border-indigo-600'}`}
              />
              {errors.name && <p className="text-red-500 text-[10px] font-black uppercase mt-2 italic">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                  <Hash size={14} /> Code (Opt.)
                </label>
                <input
                  type="text"
                  name="customerCode"
                  value={formData.customerCode}
                  onChange={handleChange}
                  placeholder="CUST-001"
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-slate-900 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                  <ShieldCheck size={14} /> Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-600 outline-none font-bold text-slate-900 cursor-pointer text-xs"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>
            </div>
          </section>

          {/* Contact Details */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div>
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                <Phone size={14} /> Contact Phone
              </label>
              <input
                type="text"
                name="contactInfo.phone"
                value={formData.contactInfo.phone}
                onChange={handleChange}
                placeholder="+1 (555) 019-9999"
                className={`w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-slate-900 ${errors.phone ? 'border-red-500' : 'border-slate-100 focus:border-indigo-600'}`}
              />
              {errors.phone && <p className="text-red-500 text-[10px] font-black uppercase mt-2 italic">{errors.phone}</p>}
            </div>

            <div>
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                <Mail size={14} /> Billing Email
              </label>
              <input
                type="email"
                name="contactInfo.email"
                value={formData.contactInfo.email}
                onChange={handleChange}
                placeholder="billing@customer.com"
                className={`w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-slate-900 ${errors.email ? 'border-red-500' : 'border-slate-100 focus:border-indigo-600'}`}
              />
              {errors.email && <p className="text-red-500 text-[10px] font-black uppercase mt-2 italic">{errors.email}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                <MapPin size={14} /> Physical Address / Headquarters
              </label>
              <textarea
                name="contactInfo.address"
                value={formData.contactInfo.address}
                onChange={handleChange}
                rows="3"
                placeholder="123 Industrial Parkway, Suite 400..."
                className={`w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-slate-900 ${errors.address ? 'border-red-500' : 'border-slate-100 focus:border-indigo-600'}`}
              ></textarea>
              {errors.address && <p className="text-red-500 text-[10px] font-black uppercase mt-2 italic">{errors.address}</p>}
            </div>
          </section>

          {/* Financials & Credit Terms */}
          <section className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg">
                  <BadgeCheck size={18} className="text-white" />
                </div>
                <div>
                  <span className="font-black uppercase text-xs text-indigo-900 tracking-widest block">Credit Eligibility</span>
                  <span className="text-[10px] text-indigo-700/80 font-bold">Enable credit lines and custom payment terms for this account</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" name="creditEligible" checked={formData.creditEligible} onChange={handleChange} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {formData.creditEligible && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-indigo-200/60 animate-in fade-in duration-300">
                <div>
                  <label className="block text-[10px] font-black uppercase text-indigo-900/70 mb-2">Maximum Credit Limit</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-indigo-600">$</span>
                    <input
                      type="number"
                      name="creditLimit"
                      value={formData.creditLimit}
                      onChange={handleChange}
                      className={`w-full p-4 pl-10 bg-white border-2 rounded-2xl outline-none font-black text-xl text-slate-900 ${errors.creditLimit ? 'border-red-500' : 'border-indigo-200 focus:border-indigo-600'}`}
                    />
                  </div>
                  {errors.creditLimit && <p className="text-red-500 text-[10px] font-black uppercase mt-2 italic">{errors.creditLimit}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-indigo-900/70 mb-2">Payment Terms</label>
                  <select
                    name="paymentTerms"
                    value={formData.paymentTerms}
                    onChange={handleChange}
                    className="w-full p-4 bg-white border-2 border-indigo-200 rounded-2xl outline-none font-black text-slate-900 focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="IMMEDIATE">Immediate / Cash on Delivery</option>
                    <option value="NET_7">Net 7 Days</option>
                    <option value="NET_15">Net 15 Days</option>
                    <option value="NET_30">Net 30 Days</option>
                    <option value="NET_45">Net 45 Days</option>
                    <option value="NET_60">Net 60 Days</option>
                    <option value="NET_90">Net 90 Days</option>
                  </select>
                </div>
              </div>
            )}
          </section>

          {/* Internal Notes */}
          <section className="pt-2 pb-2">
            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
              <FileText size={14} /> Internal Account Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              placeholder="Add contextual notes about delivery windows, account preferences, or credit history..."
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-slate-900 focus:border-indigo-600"
            ></textarea>
          </section>
        </div>

        {/* Footer Actions (Pinned cleanly at the bottom inside the card flow) */}
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row justify-end gap-4 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-black uppercase text-xs tracking-widest text-slate-500 hover:bg-slate-200 transition-all border-2 border-transparent cursor-pointer"
          >
            <X size={16} /> Discard Changes
          </button>
          <button
            type="submit"
            className="flex items-center justify-center gap-2 py-3.5 px-8 rounded-2xl font-black uppercase text-xs tracking-widest bg-slate-900 text-white hover:bg-indigo-600 shadow-xl shadow-indigo-200 transition-all border-2 border-slate-900 hover:border-indigo-600 cursor-pointer"
          >
            <Save size={16} /> {customerToEdit ? 'Save Account Changes' : 'Complete Onboarding'}
          </button>
        </div>

      </form>
    </div>
  );
}