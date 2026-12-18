import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import Sales from './pages/Sales';
import SignIn from './pages/SignIn';
import OperationsManagerPage from './pages/Operations';
import BookOrderDialog from './components/Book';
import CEODashboard from './pages/CEOPage';
import WarehousePage from './pages/WarehousePage';
import productsData from "@/data/products";
import AdminPage from './admin/AdminPage';
import ProductPricing from './components/WarehouseOverview/ProductPricing.jsx';
import ExpectedDeliveriesPage from './pages/ExpectedDelivery.jsx';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductPage';
import FleetDashboardPage from './pages/FleetDashboardPage';
import PriceManagementPage from './pages/PriceManagementPage';
import FinanceDashboardPage from './pages/FinanacePage';
import SalesManagerDashboardPage from './pages/SalesManagerPage';
import StockIntakePage from './pages/StockIntakePage';
import ProcurementPage from './pages/ProcurementPage';
import SupplierOnboardingPage from './pages/SupplierOnboardingPage';
import SupplierList from './pages/SuppliersPage'
import SupplierDetailPage from './pages/SupplierDetailPage';
import PurchaseCreatePage from './pages/PurchaseCreatePage';
import PriceDetailPage from './pages/PriceDetailPage'
import ReceivingDeliveriesPage from './pages/ReceivingDeliveryPage'
import ReceivingAuditPage from './pages/ReceivingAuditPage';
import WarehouseManagement from './pages/WarehouseManagement';
import ReconciliationDetailView from './pages/ReconciliationViewDetailPage';
import InventoryPushDetailPage from './pages/InventoryPushDetailPage';
import SalePurchaseSuccessPage from './pages/SalesPurchasePage';
import CashierPage from './pages/CashierPage';



function App() {
  const [products, setProducts] = useState(
    productsData.map(p => ({ ...p, selectedSize: p.sizes[0] }))
  );
  const [reports, setReports] = useState([]);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const updateProductsOnServer = async () => {
      try {
        await fetch('/api/update-products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(products),
        });
      } catch (error) {
        console.error("Error updating products:", error);
      }
    };

    updateProductsOnServer();
  }, [products]);

  const handleReportSubmit = (newReport) => {
    setReports(prevReports => [...prevReports, newReport]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/sales-manager" element={<SalesManagerDashboardPage />} />
        {/* <Route path="/book-order" element={<BookOrderDialog />} /> */}
        <Route path="/sales-purchase/success/:purchaseCode" element={<SalePurchaseSuccessPage />} />

        <Route
          path="/cashier"
          element={<CashierPage />}
        />

        <Route
          path="/operations"
          element={<OperationsManagerPage products={products} reports={reports} />}
        />

        <Route path="/stock-intake" element={<StockIntakePage />} />
        <Route
          path="/products/:productId/pricing"
          element={<ProductPricing products={products} setProducts={setProducts} />}
        />

        <Route
          path="/products/categories"
          element={<CategoriesPage />}
        />

        <Route
          path="/products/list"
          element={<ProductsPage />}
        />


        <Route
          path="/finance"
          element={<FinanceDashboardPage />}
        />

        <Route
          path="/procurement"
          element={<ProcurementPage />}
        />

        <Route
          path="/procurement/create"
          element={<PurchaseCreatePage />}
        />

        <Route
          path="/supplier-onboarding"
          element={<SupplierOnboardingPage />}
        />

        <Route
          path="/suppliers"
          element={<SupplierList />}
        />

        <Route
          path="/supplier/:supplierId"
          element={<SupplierDetailPage />}
        />

        <Route
          path="/price/:id"
          element={<PriceDetailPage />}
        />

        <Route
          path="/products/pricing"
          element={<PriceManagementPage />}
        />

        <Route
          path="/products/:productId/pricing"
          element={<ProductPricing products={products} setProducts={setProducts} />}
        />


        <Route
          path="/inventory"
          element={
            <WarehousePage
              products={products}
              setProducts={setProducts}
              reports={reports}
              onReportSubmit={handleReportSubmit}
            />
          }
        />
        <Route
          path="/warehouse-management"
          element={<WarehouseManagement />}
        />


        <Route
          path="/expected-deliveries"
          element={<ExpectedDeliveriesPage />}
        />

        <Route
          path="/inbound-deliveries"
          element={<ReceivingDeliveriesPage />}
        />

        <Route
          path="/receiving-audit/:ledgerId"
          element={<ReceivingAuditPage />}
        />

        {/* Detail view nested under the ledger or as a separate sub-route */}
        <Route
          path="/receiving-reconciliation/detail/:detailId"
          element={<ReconciliationDetailView />}
        />

        //push to inventory
        <Route
          path="/inventory/push/:pushId"
          element={<InventoryPushDetailPage />}
        />


        <Route
          path="/fleet/manager"
          element={<FleetDashboardPage userRole="manager" />}
        />

        <Route
          path="/fleet/driver"
          element={<FleetDashboardPage userRole="driver" />}
        />
        <Route path="/ceo-analytics" element={<CEODashboard />} />
        <Route path='/admin/*' element={<AdminPage />}></Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
