'use client';

import {
    Users,
    UserPlus,
    Search,
    X,
    Building2,
    CheckCircle2,
    Loader2,
    AlertCircle,
    Phone,
    Mail
} from "lucide-react";

import {
    useState,
    useEffect,
    useRef,
    useCallback,
    useMemo
} from "react";

import axios from "axios";
import { API_ENDPOINTS } from "../../../../utils/urls";

export default function CustomerSelector({
    selectedCustomer,
    setSelectedCustomer,
    onAddCustomer
}) {
    /*
     * TODO:
     * Replace these with values from your auth/session context.
     */
    const organizationId = "org_default_12345";
    const salesAgentId = "TK-44";

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [isOpen, setIsOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    /*
     * Filter options:
     * - all
     * - business
     * - individual
     */
    const [filterType, setFilterType] = useState("all");

    const dropdownRef = useRef(null);
    const abortControllerRef = useRef(null);

    /*
     * ------------------------------------------------------------
     * DEBOUNCE SEARCH
     * ------------------------------------------------------------
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    /*
     * ------------------------------------------------------------
     * FETCH CUSTOMERS
     * ------------------------------------------------------------
     */
    const fetchCustomers = useCallback(
        async (searchQuery = "") => {
            if (!organizationId || !salesAgentId) {
                return;
            }

            /* Cancel the previous request if a new search starts. */
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            abortControllerRef.current = new AbortController();

            setLoading(true);
            setError(null);

            try {
                const endpoint =
                    `${API_ENDPOINTS.CUSTOMERS}` +
                    `/${organizationId}` +
                    `/sales-agents/${salesAgentId}` +
                    `/customers`;

                const { data } = await axios.get(
                    endpoint,
                    {
                        signal: abortControllerRef.current.signal,
                        params: {
                            organizationId,
                            search: searchQuery?.trim() || undefined
                        }
                    }
                );

                //  console.log("Fetched customer data:", data);

                const fetchedList =
                    Array.isArray(data)
                        ? data
                        : Array.isArray(data?.customers)
                            ? data.customers
                            : Array.isArray(data?.data?.customers)
                                ? data.data.customers
                                : Array.isArray(data?.data)
                                    ? data.data
                                    : [];

                setCustomers(fetchedList);
            } catch (err) {
                if (axios.isCancel(err)) {
                    return;
                }

                console.error("Failed to fetch customer catalog:", err);
                setError("Unable to load accounts. Please try again.");
            } finally {
                setLoading(false);
            }
        },
        [organizationId, salesAgentId]
    );

    /* Fetch whenever the debounced search changes. */
    useEffect(() => {
        fetchCustomers(debouncedSearch);

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchCustomers, debouncedSearch]);

    /*
     * ------------------------------------------------------------
     * CLOSE DROPDOWN WHEN CLICKING OUTSIDE
     * ------------------------------------------------------------
     */
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    /*
     * ------------------------------------------------------------
     * NORMALIZE CUSTOMER TYPE
     * ------------------------------------------------------------
     */
    const getCustomerType = useCallback((customer) => {
        return String(customer?.type || "").trim().toUpperCase();
    }, []);

    const isBusinessCustomer = useCallback(
        (customer) => {
            return getCustomerType(customer) === "BUSINESS";
        },
        [getCustomerType]
    );

    const isIndividualCustomer = useCallback(
        (customer) => {
            return getCustomerType(customer) === "INDIVIDUAL";
        },
        [getCustomerType]
    );

    /*
     * ------------------------------------------------------------
     * FILTER CUSTOMERS
     * ------------------------------------------------------------
     */
    const filteredCustomers = useMemo(() => {
        if (!Array.isArray(customers)) {
            return [];
        }

        return customers.filter((customer) => {
            const type = getCustomerType(customer);

            if (filterType === "all") {
                return true;
            }

            if (filterType === "business") {
                return type === "BUSINESS";
            }

            if (filterType === "individual") {
                return type === "INDIVIDUAL";
            }

            return true;
        });
    }, [customers, filterType, getCustomerType]);

    /*
     * ------------------------------------------------------------
     * SELECT & CLEAR CUSTOMER
     * ------------------------------------------------------------
     */
    const handleSelect = (customer) => {
        setSelectedCustomer(customer);
        setIsOpen(false);
        setSearchTerm("");
    };

    const handleClearCustomer = () => {
        setSelectedCustomer(null);
        setSearchTerm("");
        setIsOpen(false);
    };

    return (
        <div className="bg-white p-2.5 rounded-[2rem] border border-slate-200 shadow-xl flex flex-col lg:flex-row gap-3 items-stretch lg:items-center z-[120] w-full max-w-[1400px] mx-auto">

            {/* =====================================================
                1. SELECTED CUSTOMER IDENTITY
            ====================================================== */}
            <div className="flex items-center gap-3 px-4 py-2.5 bg-slate-900 text-white rounded-[1.5rem] min-w-[260px] shrink-0">
                <div className="h-9 w-9 rounded-xl bg-indigo-500 flex items-center justify-center text-[11px] font-black border border-white/10 shadow-sm overflow-hidden shrink-0">
                    {selectedCustomer?.name ? (
                        selectedCustomer.name.substring(0, 2).toUpperCase()
                    ) : (
                        <Building2 size={16} />
                    )}
                </div>

                <div className="overflow-hidden">
                    <p className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest mb-0">
                        {selectedCustomer
                            ? `Code: ${selectedCustomer.customerCode || "N/A"}`
                            : "Target Account"}
                    </p>
                    <p className="text-[13px] font-black uppercase truncate leading-tight">
                        {selectedCustomer ? selectedCustomer.name : "Select Customer..."}
                    </p>
                </div>
            </div>

            {/* =====================================================
                2. CUSTOMER SEARCH & FILTER
            ====================================================== */}
            <div className="flex-1 relative" ref={dropdownRef}>
                <div className="relative z-[130]">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2">
                        <Search size={18} className="text-slate-400" />
                    </div>

                    <input
                        type="text"
                        placeholder={
                            selectedCustomer
                                ? `${selectedCustomer.name} (${selectedCustomer.customerCode || "Standard"})`
                                : "Search by name, customer code, phone or email..."
                        }
                        value={searchTerm}
                        onFocus={() => setIsOpen(true)}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        className={`w-full pl-12 pr-12 py-3.5 bg-slate-50 border rounded-[1.5rem] text-[12px] font-bold uppercase tracking-wider transition-all outline-none ${selectedCustomer
                            ? "border-indigo-200 bg-indigo-50/40 text-slate-900"
                            : "border-slate-100 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-50"
                            }`}
                    />

                    {selectedCustomer && (
                        <button
                            type="button"
                            onClick={handleClearCustomer}
                            className="absolute right-4 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center bg-white rounded-full border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 transition-all shadow-sm cursor-pointer"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* =================================================
                    DROPDOWN
                ================================================== */}
                {isOpen && (
                    <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[560px] bg-white border border-slate-200 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] rounded-[1.5rem] overflow-hidden z-[200] ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-200">

                        {/* DROPDOWN HEADER */}
                        <div className="p-4 border-b border-slate-100 bg-slate-50/90 space-y-3">
                            <div className="flex justify-between items-center px-2">
                                <h4 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">
                                    Select Client Account
                                </h4>
                                <span className="text-[10px] font-black text-white bg-indigo-600 px-3 py-0.5 rounded-full shadow-sm">
                                    {loading ? "Searching..." : `${filteredCustomers.length} Available`}
                                </span>
                            </div>

                            {/* TYPE FILTER */}
                            <div className="grid grid-cols-3 gap-1.5 bg-slate-200/80 p-1.5 rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setFilterType("all")}
                                    className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${filterType === "all"
                                        ? "bg-white text-slate-900 shadow-md font-extrabold"
                                        : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    All Clients
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setFilterType("business")}
                                    className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${filterType === "business"
                                        ? "bg-indigo-600 text-white shadow-md font-extrabold"
                                        : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    <Building2 size={12} />
                                    Business
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setFilterType("individual")}
                                    className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${filterType === "individual"
                                        ? "bg-emerald-600 text-white shadow-md font-extrabold"
                                        : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    <Users size={12} />
                                    Individual
                                </button>
                            </div>
                        </div>

                        {/* =================================================
                            CUSTOMER LIST
                        ================================================== */}
                        <div className="max-h-[380px] overflow-y-auto bg-white divide-y divide-slate-100">
                            {loading ? (
                                <div className="py-12 text-center bg-white flex flex-col items-center justify-center gap-2">
                                    <Loader2 size={24} className="animate-spin text-indigo-600" />
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                        Fetching accounts...
                                    </p>
                                </div>
                            ) : error ? (
                                <div className="py-10 text-center bg-white flex flex-col items-center justify-center gap-2 px-4">
                                    <AlertCircle size={24} className="text-red-500" />
                                    <p className="text-[11px] font-black text-slate-700 uppercase">
                                        {error}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => fetchCustomers(debouncedSearch)}
                                        className="mt-1 text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer uppercase"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : filteredCustomers.length > 0 ? (
                                filteredCustomers.map((customer) => {
                                    const isBusiness = isBusinessCustomer(customer);
                                    const isIndividual = isIndividualCustomer(customer);

                                    const customerKey =
                                        customer._id ||
                                        customer.id ||
                                        customer.customerCode;

                                    const isSelected =
                                        selectedCustomer?._id === customer._id ||
                                        selectedCustomer?.id === customer.id ||
                                        selectedCustomer?.customerCode === customer.customerCode;

                                    return (
                                        <button
                                            type="button"
                                            key={customerKey}
                                            onClick={() => handleSelect(customer)}
                                            className={`w-full flex items-center justify-between px-6 py-4 text-left transition-all group cursor-pointer ${isSelected
                                                ? "bg-indigo-50/90 border-l-4 border-indigo-600"
                                                : "hover:bg-slate-50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div
                                                    className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-xs transition-all shrink-0 ${isSelected
                                                        ? "bg-indigo-600 text-white shadow-md"
                                                        : isBusiness
                                                            ? "bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white"
                                                            : isIndividual
                                                                ? "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white"
                                                                : "bg-slate-100 text-slate-500"
                                                        }`}
                                                >
                                                    {customer.name
                                                        ? customer.name.substring(0, 2).toUpperCase()
                                                        : "NA"}
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                        <p
                                                            className={`text-[13px] font-black uppercase leading-none ${isSelected
                                                                ? "text-indigo-900 font-extrabold"
                                                                : "text-slate-800 group-hover:text-indigo-700"
                                                                }`}
                                                        >
                                                            {customer.name}
                                                        </p>

                                                        <span className="bg-slate-100 text-slate-600 text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-wider">
                                                            {customer.customerCode || "N/A"}
                                                        </span>

                                                        {isSelected && (
                                                            <span className="flex items-center gap-1 bg-indigo-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs">
                                                                <CheckCircle2 size={10} />
                                                                Selected
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase tracking-tight flex-wrap">
                                                        <span className="flex items-center gap-1">
                                                            <Phone size={10} className="text-slate-400" />
                                                            {customer.contactInfo?.phone || "No phone"}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1">
                                                            <Mail size={10} className="text-slate-400" />
                                                            {customer.contactInfo?.email || "No email"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="py-12 text-center bg-white flex flex-col items-center justify-center gap-2">
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                        No customer accounts found
                                    </p>
                                    {onAddCustomer && (
                                        <button
                                            type="button"
                                            onClick={onAddCustomer}
                                            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-indigo-700 transition-all shadow-sm cursor-pointer"
                                        >
                                            <UserPlus size={14} /> Add New Client
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* DROPDOWN FOOTER */}
                        {onAddCustomer && (
                            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">
                                    Can't find the account?
                                </span>
                                <button
                                    type="button"
                                    onClick={onAddCustomer}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-indigo-600 transition-all cursor-pointer shadow-sm"
                                >
                                    <UserPlus size={12} /> Register Client
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}