'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '../components/Sales/layout/DashboardHeader';
import KPISection from '../components/Sales/analytics/KPISection';
import OrderPipeline from '../components/Sales/orders/OrderPipeline';
import CustomerListPage from './CustomersListPage';
import CreateCustomerForm from '../components/Sales/customers/CreateCustomerForm';
import ActivityFeed from '../components/Sales/activities/ActivityFeed';
import PendingIssuesView from '../components/Sales/issues/PendingIssuesView';
import OrderEntryForm from '../components/Sales/orders/entry/OrderEntryForm';
import { AlertsProvider } from '../components/Sales/alerts/AlertContext';
import {
  Users,
  UserPlus,
  Activity,
  X,
  LayoutGrid,
  ShieldAlert,
  ShoppingBag,
} from 'lucide-react';
import { API_ENDPOINTS } from '../utils/urls';

const getLifecycleStatus = (order) =>
  String(
    order?.purchaseState?.lifecycle?.status || ''
  )
    .trim()
    .toUpperCase();

const getFulfillmentStatus = (order) =>
  String(
    order?.purchaseState?.fulfillment?.status || ''
  )
    .trim()
    .toUpperCase();

const buildMetrics = (orders = []) => {
  const list = Array.isArray(orders) ? orders : [];

  return {
    totalOrders: list.length,

    pendingApproval: list.filter(
      (order) =>
        getLifecycleStatus(order) === 'PENDING'
    ).length,

    deliveredOrders: list.filter((order) => {
      const status = getFulfillmentStatus(order);

      return (
        status === 'DELIVERED' ||
        status === 'COMPLETED'
      );
    }).length,

    issuesReported: list.filter((order) => {
      const status = getLifecycleStatus(order);

      return (
        status === 'ISSUE' ||
        status === 'FAILED' ||
        status === 'CANCELLED' ||
        status === 'CANCELED'
      );
    }).length,
  };
};

export default function SalesDashboardPage() {
  const [activePanel, setActivePanel] = useState(null);

  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    totalOrders: 0,
    pendingApproval: 0,
    deliveredOrders: 0,
    issuesReported: 0,
  });

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [pendingIssues, setPendingIssues] = useState([]);

  const [activeAgent, setActiveAgent] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState(null);

  const salesAgentId = 'agent_default_67890';

  useEffect(() => {
    if (!salesAgentId) return;

    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        setLoadingOrders(true);
        setOrdersError(null);

        const response = await fetch(
          `${API_ENDPOINTS.PURCHASE_REQUEST}/sales-agent/${salesAgentId}`,
          {
            method: 'GET',
            headers: {
              Accept: 'application/json',
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load sales dashboard (${response.status})`
          );
        }

        const data = await response.json();

        console.log(
          'this is the purchase order data',
          data
        );

        const purchaseOrders = Array.isArray(data.data)
          ? data.data
          : [];

        setOrders(purchaseOrders);
        setMetrics(buildMetrics(purchaseOrders));

        setCustomers(
          Array.isArray(data.customers)
            ? data.customers
            : []
        );

        setProducts(
          Array.isArray(data.products)
            ? data.products
            : []
        );

        setCategories(
          Array.isArray(data.categories)
            ? data.categories
            : []
        );

        setActivities(
          Array.isArray(data.activities)
            ? data.activities
            : []
        );

        setPendingIssues(
          Array.isArray(data.pendingIssues)
            ? data.pendingIssues
            : []
        );

        if (data.salesAgent) {
          setActiveAgent(data.salesAgent);
        }
      } catch (error) {
        if (error.name === 'AbortError') return;

        console.error(
          'Sales dashboard error:',
          error
        );

        setOrdersError(
          error.message ||
          'Unable to load dashboard data.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingOrders(false);
        }
      }
    };

    loadDashboard();

    return () => controller.abort();
  }, [salesAgentId]);

  const handleCustomerAdded = (newCustomer) => {
    setCustomers((prev) => [
      ...prev,
      newCustomer,
    ]);

    setActivePanel(null);
  };

  return (
    <AlertsProvider>
      <div className="flex h-screen w-screen flex-col gap-4 overflow-hidden bg-[#F4F6F9] p-4 font-sans text-slate-900 md:p-6">
        <div className="w-full shrink-0 bg-[#F4F6F9]">
          <header className="space-y-4">
            <DashboardHeader agent={activeAgent} />

            {activePanel === null && (
              <KPISection metrics={metrics} />
            )}
          </header>
        </div>

        <div className="flex min-h-0 flex-1 gap-4">
          <nav className="z-40 flex shrink-0 flex-col gap-3.5 self-start rounded-[2rem] border border-slate-200/90 bg-white/85 p-2 shadow-sm backdrop-blur-md">
            <PanelTrigger
              icon={<LayoutGrid size={20} />}
              label="Matrix Home"
              isActive={activePanel === null}
              onClick={() => setActivePanel(null)}
              color="bg-slate-900"
            />

            <div className="my-1 h-px w-full bg-slate-200" />

            <PanelTrigger
              icon={<ShoppingBag size={20} />}
              label="New Order"
              isActive={activePanel === 'ordering'}
              onClick={() =>
                setActivePanel('ordering')
              }
              color="bg-purple-600"
            />

            <PanelTrigger
              icon={<Users size={20} />}
              label="Customers"
              isActive={activePanel === 'portfolio'}
              onClick={() =>
                setActivePanel('portfolio')
              }
              color="bg-indigo-600"
            />

            <PanelTrigger
              icon={<UserPlus size={20} />}
              label="Create Customer"
              isActive={activePanel === 'accession'}
              onClick={() =>
                setActivePanel('accession')
              }
              color="bg-emerald-600"
            />

            <PanelTrigger
              icon={<ShieldAlert size={20} />}
              label="Pending Issues"
              isActive={activePanel === 'issues'}
              onClick={() =>
                setActivePanel('issues')
              }
              color="bg-rose-600"
            />

            <PanelTrigger
              icon={<Activity size={20} />}
              label="Events"
              isActive={activePanel === 'activity'}
              onClick={() =>
                setActivePanel('activity')
              }
              color="bg-amber-600"
            />
          </nav>

          <main className="flex h-full min-w-0 flex-1 flex-col">
            <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.5rem] border border-slate-200/90 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)]">
              <div className="z-20 flex shrink-0 items-center justify-between rounded-t-[2.5rem] border-b border-slate-100 bg-slate-50/50 px-8 py-5">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`h-7 w-2 rounded-full ${activePanel === 'ordering'
                      ? 'bg-purple-600'
                      : activePanel === 'accession'
                        ? 'bg-emerald-600'
                        : activePanel === 'portfolio'
                          ? 'bg-indigo-600'
                          : activePanel === 'issues'
                            ? 'bg-rose-600'
                            : activePanel === 'activity'
                              ? 'bg-amber-600'
                              : 'bg-slate-900'
                      }`}
                  />

                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                    {activePanel === 'ordering'
                      ? 'Transaction Entry Protocol'
                      : activePanel === 'portfolio'
                        ? 'Customer Intelligence'
                        : activePanel === 'accession'
                          ? 'Onboarding Entity'
                          : activePanel === 'issues'
                            ? 'Pending Operations & Exceptions'
                            : activePanel === 'activity'
                              ? 'System Activity Feed'
                              : 'Master Pipeline Matrix'}
                  </h3>
                </div>

                {activePanel && (
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel(null)
                    }
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X size={15} />
                    Exit View
                  </button>
                )}
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                {!activePanel && (
                  <div className="h-full w-full p-2">
                    {loadingOrders ? (
                      <div className="flex h-full min-h-[500px] items-center justify-center">
                        <div className="text-sm font-medium text-slate-400">
                          Loading orders...
                        </div>
                      </div>
                    ) : ordersError ? (
                      <div className="flex h-full min-h-[500px] flex-col items-center justify-center text-center">
                        <h3 className="text-base font-semibold text-slate-800">
                          Unable to load orders
                        </h3>

                        <p className="mt-1 max-w-md text-sm text-slate-400">
                          {ordersError}
                        </p>
                      </div>
                    ) : (
                      <OrderPipeline
                        orders={orders}
                      />
                    )}
                  </div>
                )}

                {activePanel === 'ordering' && (
                  <OrderEntryForm
                    products={products}
                    categories={categories}
                    agent={activeAgent}
                    onCancel={() =>
                      setActivePanel(null)
                    }
                  />
                )}

                {activePanel === 'portfolio' && (
                  <div className="h-full w-full p-8">
                    <CustomerListPage
                    // customers={customers}
                    />
                  </div>
                )}

                {activePanel === 'accession' && (
                  <div className="min-h-full w-full bg-slate-50/50 pb-12">
                    <CreateCustomerForm
                      salesAgentId={salesAgentId}
                      onCancel={() =>
                        setActivePanel(null)
                      }
                      onCustomerCreated={
                        handleCustomerAdded
                      }
                    />
                  </div>
                )}

                {activePanel === 'issues' && (
                  <div className="h-full w-full p-8">
                    <PendingIssuesView
                      issues={pendingIssues}
                    />
                  </div>
                )}

                {activePanel === 'activity' && (
                  <div className="h-full w-full p-8">
                    <ActivityFeed
                      activities={activities}
                    />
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

function PanelTrigger({
  icon,
  label,
  onClick,
  color,
  isActive,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${isActive
        ? `${color} scale-105 text-white shadow-md`
        : 'border border-slate-200/60 bg-slate-50/80 text-slate-400 shadow-sm hover:border-slate-300 hover:bg-white hover:text-slate-700'
        }`}
    >
      {icon}

      <div className="pointer-events-none absolute left-full z-50 ml-4 translate-x-[-8px] whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100">
        {label}

        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
      </div>
    </button>
  );
}