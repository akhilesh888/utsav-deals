import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useSearchParams,
} from "react-router-dom";
import PromoMessage from "./components/common/PromoMessage.jsx";
import ProductCard from "./components/products/ProductCard.jsx";
import products from "./data/products.js";
import Header from "./components/layout/Header.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import MyOrder from "./pages/MyOrders.jsx";
import AdminOrders from "./pages/AdminOrders";
import Products from "./pages/Products.jsx";
import Footer from "./components/layout/Footer.jsx";
import OrderConfirmation from "./pages/OrderConfirmation.jsx";
import MiniCart from "./components/cart/MiniCart.jsx";
import Home from "./pages/Home.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import { useCustomerAuth } from "./context/CustomerAuthContext.jsx";
import CustomerLogin from "./pages/CustomerLogin.jsx";
import CustomerRegister from "./pages/CustomerRegister.jsx";
import CustomerAccount from "./pages/CustomerAccount.jsx";
import Notification from "./components/common/Notification.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import TermsConditions from "./pages/TermsConditions.jsx";
import ReturnsPolicy from "./pages/ReturnsPolicy.jsx";
import Contact from "./pages/Contact.jsx";
import Blog from "./pages/Blog.jsx";
import BlogDetails from "./pages/BlogDetails.jsx";
import About from "./pages/About.jsx";
import TodaysDeals from "./pages/TodaysDeals.jsx";
import BestSellers from "./pages/BestSellers.jsx";

import {
  AdminAuthProvider,
  useAdminAuth,
} from "./context/AdminAuthContext.jsx";

function AdminProtectedRoute({ children }) {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return <main>Checking admin session...</main>;
  }

  if (!admin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
function CustomerProtectedRoute({ children }) {
  const { customer, loading } = useCustomerAuth();

  if (loading) {
    return <Notification message="Verifying your account" loading={true} />;
  }

  if (!customer) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <BrowserRouter>
        <AdminAuthProvider>
          <Header />
          <MiniCart />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/best-sellers" element={<BestSellers />} />
            <Route path="/todays-deals" element={<TodaysDeals />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/categories/:categoryId" element={<CategoryPage />} />
            <Route path="/product/:productId" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<CustomerLogin />} />
            <Route path="/register" element={<CustomerRegister />} />
            <Route
              path="/account"
              element={
                <CustomerProtectedRoute>
                  <CustomerAccount />
                </CustomerProtectedRoute>
              }
            />
            <Route path="/my-orders" element={<MyOrder />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            <Route
              path="/admin/orders"
              element={
                <AdminProtectedRoute>
                  <AdminOrders />
                </AdminProtectedRoute>
              }
            />
            <Route
              path="/order-confirmation/:orderId"
              element={<OrderConfirmation />}
            />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsConditions />} />
            <Route path="/returns-policy" element={<ReturnsPolicy />} />

            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogDetails />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </AdminAuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
