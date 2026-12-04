import { lazy, Suspense } from "react";

import { Navigate, Route, Routes } from "react-router-dom";

import { Toaster } from "@/components/ui/sonner";

import { PageLoader } from "@/components/common/PageLoader";

import { ScrollToTop } from "@/components/common/ScrollToTop";

import { AppErrorBoundary } from "@/components/common/AppErrorBoundary";

import { ConnectionStatus } from "@/components/common/ConnectionStatus";

import { RequireSession } from "@/features/auth/RequireSession";

import { AuthDialogProvider } from "@/features/auth/context/AuthDialogProvider";

// Layouts

const DashboardLayout = lazy(() => import("@/layouts/DashboardLayout"));

// Authentication

const Login = lazy(() => import("@/pages/auth/LoginPage"));

const Register = lazy(() => import("@/pages/auth/RegisterPage"));

// Public pages

const DashboardIndex = lazy(() => import("@/pages/dashboard/DashboardPage"));

const Products = lazy(() => import("@/pages/dashboard/ProductsPage"));

const ProductDetail = lazy(() => import("@/pages/dashboard/ProductDetailPage"));

const PharmacyProductDetail = lazy(
  () => import("@/pages/dashboard/PharmacyProductDetailPage"),
);

// Legacy listing route

const ListingDetail = lazy(() => import("@/pages/dashboard/ListingDetailPage"));

// Pharmacies

const Pharmacies = lazy(() => import("@/pages/dashboard/PharmaciesPage"));

const PharmacyDetail = lazy(
  () => import("@/pages/dashboard/PharmacyDetailPage"),
);

// Cart

const Cart = lazy(() => import("@/pages/dashboard/CartPage"));

// Authenticated pages

const Account = lazy(() => import("@/pages/dashboard/AccountPage"));

const Checkout = lazy(() => import("@/pages/dashboard/CheckoutPage"));

const Orders = lazy(() => import("@/pages/dashboard/OrdersPage"));

// Staff pages

const Reports = lazy(() => import("@/pages/dashboard/ReportsPage"));

const MyProducts = lazy(() => import("@/pages/dashboard/MyProductsPage"));

const PharmacyOrders = lazy(
  () => import("@/pages/dashboard/PharmacyOrdersPage"),
);

const MyPharmacy = lazy(() => import("@/pages/dashboard/MyPharmacyPage"));

// Application

function App() {
  return (
    <>
      {/* Global connection status */}

      <ConnectionStatus />

      {/* Application error protection */}

      <AppErrorBoundary>
        <AuthDialogProvider>
          <ScrollToTop />

          <Suspense fallback={<PageLoader fullScreen />}>
            <Routes>
              {/* Root redirect */}

              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Authentication */}

              <Route path="/login" element={<Login />} />

              <Route path="/register" element={<Register />} />

              {/* Dashboard */}

              <Route path="/dashboard" element={<DashboardLayout />}>
                {/* Home */}

                <Route index element={<DashboardIndex />} />

                {/* Public catalog */}

                <Route path="products" element={<Products />} />

                <Route path="products/:productId" element={<ProductDetail />} />

                <Route
                  path="products/:productId/pharmacies/:pharmacyId"
                  element={<PharmacyProductDetail />}
                />

                {/* Legacy listing route */}

                <Route path="listings/:listingId" element={<ListingDetail />} />

                {/* Public pharmacies */}

                <Route path="pharmacies" element={<Pharmacies />} />

                <Route
                  path="pharmacies/:pharmacyId"
                  element={<PharmacyDetail />}
                />

                {/* Public cart */}

                <Route path="cart" element={<Cart />} />

                {/* Authenticated routes */}

                <Route element={<RequireSession />}>
                  <Route path="account" element={<Account />} />

                  <Route path="checkout" element={<Checkout />} />

                  <Route path="orders" element={<Orders />} />
                </Route>

                {/* Staff routes */}

                {/* Staff routes */}

                <Route element={<RequireSession staff />}>
                  <Route path="pharmacy-orders" element={<PharmacyOrders />} />

                  <Route path="my_products" element={<MyProducts />} />

                  <Route path="reports" element={<Reports />} />

                  <Route path="my-pharmacy" element={<MyPharmacy />} />
                </Route>
              </Route>

              {/* Fallback */}

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </AuthDialogProvider>
      </AppErrorBoundary>

      {/* Global notifications */}

      <Toaster position="top-center" richColors />
    </>
  );
}

export default App;
