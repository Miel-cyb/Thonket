'use client';

import { useState } from "react";
// Layout & Analytics
import DashboardHeader from "../components/Sales/layout/DashboardHeader";
import KPISection from "../components/Sales/analytics/KPISection";
// Core Views
import OrderPipeline from "../components/Sales/orders/OrderPipeline";
import CustomerListCard from "../components/Sales/customers/CustomerListCard";
import CreateCustomerForm from "../components/Sales/customers/CreateCustomerForm";
import ActivityFeed from "../components/Sales/activities/ActivityFeed";
import PendingIssuesView from "../components/Sales/issues/PendingIssuesView";
// Transaction Entry
import OrderEntryForm from "../components/Sales/orders/entry/OrderEntryForm";
// Context & Icons
import { AlertsProvider } from "../components/Sales/alerts/AlertContext";
import { Users, UserPlus, Activity, X, LayoutGrid, ShieldAlert, ShoppingBag } from "lucide-react";

export default function SalesDashboardPage() {
  // 1. DATA STATE
  const [customers, setCustomers] = useState([
    { id: 1, name: "Alice Johnson", email: "alice@example.com", ordersCount: 12, type: 'Wholesale', agentId: "TK-44" },
    { id: 2, name: "Bob Smith", email: "bob@example.com", ordersCount: 5, type: 'Individual', agentId: "TK-99" },
    { id: 3, name: "Charlie Davis", email: "charlie@example.com", ordersCount: 8, type: 'Wholesale', agentId: "TK-44" },
    { id: 4, name: "Diana Prince", email: "diana@example.com", ordersCount: 15, type: 'Individual', agentId: "TK-44" },
  ]);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [activeAgent] = useState({ id: "TK-44", name: "Agent Sarah Jenkins" });

  const [activities, setActivities] = useState([
    { id: 101, type: 'orderPlaced', message: 'Bulk Order #8829 recieved from Alice Johnson', timestamp: '12 mins ago' },
    { id: 102, type: 'customerAdded', message: 'New Wholesale Entity: Wright Industries authorized', timestamp: '2 hours ago' },
  ]);

  const [pendingIssues] = useState([
    { id: 1, orderId: "ORD-99281", customer: "Global Logistics Corp", status: "Declined", reason: "Credit Limit Exceeded", timeStalled: "48h", priority: "high", notes: "Manager override required." },
  ]);

  // 2. NAVIGATION STATE
  const [activePanel, setActivePanel] = useState(null);

  // 3. LOGIC HANDLERS
  const handleOrderCreated = (orderData) => {
    const newActivity = {
      id: Date.now(),
      type: 'orderPlaced',
      message: `PROTOCOL: Transaction finalized for ${orderData.customer?.name || 'Walk-in'}. Total: ${orderData.currency} ${orderData.total.toLocaleString()}`,
      timestamp: 'Just Now'
    };
    setActivities(prev => [newActivity, ...prev]);
    setActivePanel(null);
  };

  const handleCustomerAdded = (newCustomer) => {
    const customerEntry = { ...newCustomer, id: Date.now(), ordersCount: 0 };
    setCustomers(prev => [...prev, customerEntry]);
    setActivities(prev => [{
      id: Date.now(),
      type: 'customerAdded',
      message: `SYSTEM: New entity "${newCustomer.name}" successfully onboarded.`,
      timestamp: 'Just Now'
    }, ...prev]);
    setActivePanel(null);
  };

  return (
    <AlertsProvider>
      <div className="h-screen w-screen bg-[#F4F6F9] font-sans text-slate-900 overflow-hidden flex flex-col p-4 md:p-6 gap-4">

        {/* TOP HEADER STACK: Conditionally render KPI Section so it disappears when a panel is active */}
        <div className="shrink-0 w-full bg-[#F4F6F9]">
          <div className="w-full space-y-4">
            <header className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
              <DashboardHeader agent={activeAgent} />
              {activePanel === null && <KPISection />}
            </header>
          </div>
        </div>

        {/* CORE OPERATIONAL AREA: Uses full width (w-full) and remaining height (flex-1) */}
        <div className="flex-1 flex gap-4 w-full h-full overflow-hidden">

          {/* SIDEBAR COMMAND RAIL */}
          <nav className="flex flex-col gap-3.5 p-2 bg-white/85 backdrop-blur-md border border-slate-200/90 rounded-[2rem] shadow-sm shrink-0 z-40 self-start">
            <PanelTrigger icon={<LayoutGrid size={20} />} label="Matrix Home" isActive={activePanel === null} onClick={() => setActivePanel(null)} color="bg-slate-900" />
            <div className="h-[1px] w-full bg-slate-200 my-1" />
            <PanelTrigger icon={<ShoppingBag size={20} />} label="New Order" isActive={activePanel === 'ordering'} onClick={() => setActivePanel('ordering')} color="bg-purple-600" />
            <PanelTrigger icon={<Users size={20} />} label="Portfolio" isActive={activePanel === 'portfolio'} onClick={() => setActivePanel('portfolio')} color="bg-indigo-600" />
            <PanelTrigger icon={<UserPlus size={20} />} label="Accession" isActive={activePanel === 'accession'} onClick={() => setActivePanel('accession')} color="bg-emerald-600" />
            <PanelTrigger icon={<ShieldAlert size={20} />} label="Pending Issues" isActive={activePanel === 'issues'} onClick={() => setActivePanel('issues')} color="bg-rose-600" />
            <PanelTrigger icon={<Activity size={20} />} label="Events" isActive={activePanel === 'activity'} onClick={() => setActivePanel('activity')} color="bg-amber-600" />
          </nav>

          {/* MAIN DISPLAY TERMINAL */}
          <main className="flex-1 w-full h-full flex flex-col min-w-0">
            <div className="relative w-full h-full bg-white rounded-[2.5rem] border border-slate-200/90 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] flex flex-col transition-all duration-500 overflow-hidden">

              {/* DYNAMIC HEADER */}
              <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0 rounded-t-[2.5rem] z-20">
                <div className="flex items-center gap-3.5">
                  <div className={`h-7 w-2 rounded-full transition-all duration-500 ${activePanel === 'ordering' ? 'bg-purple-600 animate-pulse' :
                    activePanel === 'accession' ? 'bg-emerald-600' :
                      activePanel === 'portfolio' ? 'bg-indigo-600' :
                        activePanel === 'issues' ? 'bg-rose-600' :
                          activePanel === 'activity' ? 'bg-amber-600' : 'bg-slate-900'
                    }`} />
                  <div>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-800">
                      {activePanel === 'ordering' ? 'Transaction Entry Protocol' :
                        activePanel === 'portfolio' ? 'Customer Intelligence' :
                          activePanel === 'accession' ? 'Onboarding Entity' :
                            activePanel === 'issues' ? 'Pending Operations & Exceptions' :
                              activePanel === 'activity' ? 'System Activity Feed' :
                                'Master Pipeline Matrix'}
                    </h3>
                  </div>
                </div>

                {activePanel && (
                  <button
                    onClick={() => setActivePanel(null)}
                    className="group flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all shadow-2xs cursor-pointer bg-white"
                  >
                    <X size={15} /> Exit View
                  </button>
                )}
              </div>

              {/* DYNAMIC CONTENT ENGINE - Allows safe scrolling without hiding inner components */}
              <div className="flex-1 flex flex-col w-full h-full overflow-y-auto">
                {!activePanel ? (
                  <div className="h-full w-full p-2 animate-in fade-in zoom-in-95 duration-500">
                    <OrderPipeline />
                  </div>
                ) : (
                  <div className="h-full w-full flex flex-col animate-in slide-in-from-right-10 fade-in duration-500">

                    {/* 1. ORDERING VIEW */}
                    {activePanel === 'ordering' && (
                      <OrderEntryForm
                        products={products}
                        categories={categories}
                        agent={activeAgent}
                        onCancel={() => setActivePanel(null)}
                        onCreateOrder={handleOrderCreated}
                      />
                    )}

                    {/* 2. PORTFOLIO VIEW */}
                    {activePanel === 'portfolio' && (
                      <div className="p-8 h-full w-full">
                        <CustomerListCard customers={customers} />
                      </div>
                    )}

                    {/* 3. ACCESSION VIEW */}
                    {activePanel === 'accession' && (
                      <div className="w-full min-h-full bg-slate-50/50 pb-12">
                        <CreateCustomerForm
                          salesAgentId={activeAgent.id}
                          onCancel={() => setActivePanel(null)}
                          onCustomerCreated={handleCustomerAdded}
                        />
                      </div>
                    )}

                    {/* 4. ISSUES VIEW */}
                    {activePanel === 'issues' && (
                      <div className="p-8 h-full w-full">
                        <PendingIssuesView issues={pendingIssues} />
                      </div>
                    )}

                    {/* 5. ACTIVITY VIEW */}
                    {activePanel === 'activity' && (
                      <div className="p-8 h-full w-full">
                        <ActivityFeed activities={activities} />
                      </div>
                    )}

                  </div>
                )}
              </div>

            </div>
          </main>

        </div>
      </div>
    </AlertsProvider>
  );
}

/**
 * Sidebar Navigation Trigger Component
 */
function PanelTrigger({ icon, label, onClick, color, isActive }) {
  return (
    <button
      onClick={onClick}
      className={`group relative flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 cursor-pointer ${isActive
        ? `${color} text-white shadow-md scale-105 z-10`
        : "bg-slate-50/80 border border-slate-200/60 text-slate-400 hover:border-slate-300 hover:text-slate-700 hover:bg-white shadow-2xs"
        }`}
    >
      {icon}
      {/* TOOLTIP */}
      <div className="absolute left-full ml-4 px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl opacity-0 translate-x-[-8px] group-hover:opacity-100 group-hover:translate-x-0 transition-all whitespace-nowrap z-50 pointer-events-none shadow-lg">
        {label}
        <div className="absolute top-1/2 right-full -translate-y-1/2 border-6 border-transparent border-r-slate-900" />
      </div>
    </button>
  );
}