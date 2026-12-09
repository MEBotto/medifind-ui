import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { PageLoader } from "@/components/common/PageLoader";
import { ScrollToTop } from "@/components/common/ScrollToTop";
import { AppErrorBoundary } from "@/components/common/AppErrorBoundary";
import { ConnectionStatus } from "@/components/common/ConnectionStatus";
import { RequireSession } from "@/features/auth/RequireSession";
import { AuthDialogProvider } from "@/features/auth/context/AuthDialogProvider";
const DashboardLayout = lazy(() => import("@/layouts/DashboardLayout"));
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const AdminHome = lazy(() => import("@/pages/admin/AdminHomePage"));
const AdminUsers = lazy(() => import("@/pages/admin/AdminUsersPage"));
const AdminCatalogRequests = lazy(
  () => import("@/pages/admin/AdminCatalogRequestsPage"),
);
const AdminCatalogProducts = lazy(
  () => import("@/pages/admin/AdminCatalogProductsPage"),
);
const AdminCatalogReferences = lazy(
  () => import("@/pages/admin/AdminCatalogReferencesPage"),
);
const AdminPharmacies = lazy(() => import("@/pages/admin/AdminPharmaciesPage"));
const Login = lazy(() => import("@/pages/auth/LoginPage"));
const Register = lazy(() => import("@/pages/auth/RegisterPage"));
const DashboardIndex = lazy(() => import("@/pages/dashboard/DashboardPage"));
const Products = lazy(() => import("@/pages/dashboard/ProductsPage"));
const ProductDetail = lazy(() => import("@/pages/dashboard/ProductDetailPage"));
const PharmacyProductDetail = lazy(
  () => import("@/pages/dashboard/PharmacyProductDetailPage"),
);
const ListingDetail = lazy(() => import("@/pages/dashboard/ListingDetailPage"));
const Pharmacies = lazy(() => import("@/pages/dashboard/PharmaciesPage"));
const PharmacyDetail = lazy(
  () => import("@/pages/dashboard/PharmacyDetailPage"),
);
const Cart = lazy(() => import("@/pages/dashboard/CartPage"));
const Account = lazy(() => import("@/pages/dashboard/AccountPage"));
const Checkout = lazy(() => import("@/pages/dashboard/CheckoutPage"));
const Orders = lazy(() => import("@/pages/dashboard/OrdersPage"));
const Reports = lazy(() => import("@/pages/dashboard/ReportsPage"));
const MyProducts = lazy(() => import("@/pages/dashboard/MyProductsPage"));
const PharmacyOrders = lazy(
  () => import("@/pages/dashboard/PharmacyOrdersPage"),
);
const MyPharmacy = lazy(() => import("@/pages/dashboard/MyPharmacyPage"));
function App() {
  return (
    <>
      <ConnectionStatus />
      <AppErrorBoundary>
        <AuthDialogProvider>
          <ScrollToTop />
          <Suspense fallback={<PageLoader fullScreen />}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminHome />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="account" element={<Account />} />
                <Route path="pharmacies" element={<AdminPharmacies />} />
                <Route
                  path="catalog/products"
                  element={<AdminCatalogProducts />}
                />
                <Route
                  path="catalog/categories"
                  element={
                    <AdminCatalogReferences
                      key="categories"
                      kind="categories"
                    />
                  }
                />
                <Route
                  path="catalog/laboratories"
                  element={
                    <AdminCatalogReferences
                      key="laboratories"
                      kind="laboratories"
                    />
                  }
                />
                <Route
                  path="catalog/requests"
                  element={<AdminCatalogRequests />}
                />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardIndex />} />
                <Route path="products" element={<Products />} />
                <Route path="products/:productId" element={<ProductDetail />} />
                <Route
                  path="products/:productId/pharmacies/:pharmacyId"
                  element={<PharmacyProductDetail />}
                />
                <Route path="listings/:listingId" element={<ListingDetail />} />
                <Route path="pharmacies" element={<Pharmacies />} />
                <Route
                  path="pharmacies/:pharmacyId"
                  element={<PharmacyDetail />}
                />
                <Route path="cart" element={<Cart />} />
                <Route element={<RequireSession />}>
                  <Route path="account" element={<Account />} />
                  <Route path="checkout" element={<Checkout />} />
                  <Route path="orders" element={<Orders />} />
                </Route>
                <Route element={<RequireSession staff />}>
                  <Route path="pharmacy-orders" element={<PharmacyOrders />} />
                  <Route path="my_products" element={<MyProducts />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="my-pharmacy" element={<MyPharmacy />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </AuthDialogProvider>
      </AppErrorBoundary>
      <Toaster position="top-center" richColors />
    </>
  );
}
export default App;
