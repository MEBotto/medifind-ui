import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { PageLoader } from "@/components/common/PageLoader";

import { RequireSession } from "@/features/auth/RequireSession";

const DashboardLayout = lazy(() => import("@/layouts/DashboardLayout"));
const Login = lazy(() => import("@/pages/auth/LoginPage"));
const Register = lazy(() => import("@/pages/auth/RegisterPage"));
const DashboardIndex = lazy(() => import("@/pages/dashboard/DashboardPage"));
const Account = lazy(() => import("@/pages/dashboard/AccountPage"));
const Checkout = lazy(() => import("@/pages/dashboard/CheckoutPage"));
const Orders = lazy(() => import("@/pages/dashboard/OrdersPage"));
const Pharmacies = lazy(() => import("@/pages/dashboard/PharmaciesPage"));
const Reports = lazy(() => import("@/pages/dashboard/ReportsPage"));
const Cart = lazy(() => import("@/pages/dashboard/CartPage"));
const MyProducts = lazy(() => import("@/pages/dashboard/MyProductsPage"));


const ProductDetail = lazy(() => import('@/pages/dashboard/ProductDetailPage'));
const ListingDetail = lazy(() => import('@/pages/dashboard/ListingDetailPage'));

function App() {
  return (
    <>
      <Suspense fallback={<PageLoader fullScreen />}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<DashboardLayout />} >
          <Route index element={<DashboardIndex />} />
          <Route path="products/:productId" element={<ProductDetail />} />
          <Route path="listings/:listingId" element={<ListingDetail />} />
          <Route element={<RequireSession />}>
            <Route path="account" element={<Account />} />
          </Route>
          <Route element={<RequireSession />}>
            <Route path="checkout" element={<Checkout />} />
          </Route>
          <Route element={<RequireSession />}>
            <Route path="orders" element={<Orders />} />
          </Route>
          <Route path="pharmacies" element={<Pharmacies />} />
          <Route element={<RequireSession staff />}>
            <Route path="reports" element={<Reports />} />
          </Route>
          <Route element={<RequireSession staff />}>
            <Route path="my_products" element={<MyProducts />} />
          </Route>
          <Route path="cart" element={<Cart />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </Suspense>
      <Toaster position="top-center" richColors />
    </>
  );
}

export default App;
