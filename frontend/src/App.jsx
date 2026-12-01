import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ScrollToTop from './components/common/ScrollToTop';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/admin/DashboardLayout';
import UserDashboardLayout from './layouts/user/UserDashboardLayout';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import PrivacyPolicy from './pages/PrivacyPolicyPage';
import PublicGrievanceForm from './pages/PublicGrievanceForm';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import AcceptInvitation from './pages/AcceptInvitation';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderStatus from './pages/OrderStatus';
import OrdersLanding from './pages/OrdersLanding';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import MyOrders from './pages/user/MyOrders';
import Quotations from './pages/user/Quotations';
import Profile from './pages/user/Profile';
import SavedAddresses from './pages/user/SavedAddresses';
import EmailPreferences from './pages/user/EmailPreferences';

// Admin Pages
import DashboardHome from './pages/admin/DashboardHome';
import DashboardProducts from './pages/admin/DashboardProducts';
import DashboardProductDetails from './pages/admin/DashboardProductDetails';
import DashboardOrders from './pages/admin/DashboardOrders';
import DashboardUsers from './pages/admin/DashboardUsers';
import DashboardAnalytics from './pages/admin/DashboardAnalytics';
import DashboardCategories from './pages/admin/DashboardCategories';
import DashboardCategoryDetails from './pages/admin/DashboardCategoryDetails';
import DashboardMedia from './pages/admin/DashboardMedia';
import DashboardCatalogConfig from './pages/admin/DashboardCatalogConfig';
import DashboardMaintenance from './pages/admin/DashboardMaintenance';
import DashboardDeliveryRates from './pages/admin/DashboardDeliveryRates';
import DashboardPrivacy from './pages/admin/DashboardPrivacy';
import StaffManagement from './pages/admin/StaffManagement';
import ActivityLogs from './pages/admin/ActivityLogs';
import DashboardDiscrepancies from './pages/admin/DashboardDiscrepancies';
import SystemParameters from './pages/admin/SystemParameters';
import SystemAnalytics from './pages/admin/SystemAnalytics';

// Security and Auth
import { useAuth } from './context/AuthContext';
import { PERMISSIONS } from './constants/permissions';
import { ROLES } from './constants/roles';
import { ProtectedRoute, AccessDenied } from './components/common/SecurityGuards';

const ProtectedAdminRoute = ({ children }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  const isAdmin = user.isSuperAdmin || user.isSystemAdmin || user.isAdmin || user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.role === 'SYSTEM_ADMIN' || Object.values(ROLES).includes(user.role);
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

const PermissionRoute = ({ permission, children }) => {
  const { user, hasPermission } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (permission && !hasPermission(permission)) {
    return <AccessDenied requiredPermission={permission} />;
  }
  
  return children;
};

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* PUBLIC ROUTES (Storefront) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductListing />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/privacy-notice" element={<PrivacyPolicy />} />
          <Route path="/privacy-grievance" element={<PublicGrievanceForm />} />
          
          {/* Customer Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/accept-invitation/:token" element={<AcceptInvitation />} />
          <Route path="/accept-invite" element={<AcceptInvitation />} />

          {/* E-Commerce Cart, Checkout & Order/Payment Status */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<OrdersLanding />} />
          <Route path="/orders/:orderNumber" element={<OrderStatus />} />
        </Route>

        {/* CUSTOMER DASHBOARD ROUTES */}
        <Route path="/user" element={
          <ProtectedRoute>
            <UserDashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="quotations" element={<Quotations />} />
          <Route path="favorites" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="profile" element={<Profile />} />
          <Route path="addresses" element={<SavedAddresses />} />
          <Route path="preferences" element={<EmailPreferences />} />
        </Route>

        {/* ADMIN ROUTES (Admin Panel) */}
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <DashboardLayout />
          </ProtectedAdminRoute>
        }>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          
          <Route path="dashboard" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_DASHBOARD}>
              <DashboardHome />
            </PermissionRoute>
          } />
          
          <Route path="categories" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_CATEGORIES}>
              <DashboardCategories />
            </PermissionRoute>
          } />
          <Route path="categories/:id" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_CATEGORIES}>
              <DashboardCategoryDetails />
            </PermissionRoute>
          } />
          
          <Route path="products" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_PRODUCTS}>
              <DashboardProducts />
            </PermissionRoute>
          } />
          <Route path="products/:id" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_PRODUCTS}>
              <DashboardProductDetails />
            </PermissionRoute>
          } />
          
          <Route path="catalog-config" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_CONFIG}>
              <DashboardCatalogConfig />
            </PermissionRoute>
          } />
          
          <Route path="delivery-rates" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_DELIVERY_RATES}>
              <DashboardDeliveryRates />
            </PermissionRoute>
          } />

          <Route path="privacy" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_USERS}>
              <DashboardPrivacy />
            </PermissionRoute>
          } />

          <Route path="maintenance" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_MAINTENANCE}>
              <DashboardMaintenance />
            </PermissionRoute>
          } />
          
          <Route path="orders" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_ORDERS}>
              <DashboardOrders />
            </PermissionRoute>
          } />
          
          <Route path="users" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_USERS}>
              <DashboardUsers />
            </PermissionRoute>
          } />

          <Route path="staff" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_STAFF}>
              <StaffManagement />
            </PermissionRoute>
          } />

          <Route path="discrepancies" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_DISCREPANCIES}>
              <DashboardDiscrepancies />
            </PermissionRoute>
          } />

          <Route path="logs" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_LOGS}>
              <ActivityLogs />
            </PermissionRoute>
          } />
          
          <Route path="media" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_MEDIA}>
              <DashboardMedia />
            </PermissionRoute>
          } />
          
          <Route path="analytics" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_ANALYTICS}>
              <DashboardAnalytics />
            </PermissionRoute>
          } />

          <Route path="system-parameters" element={
            <PermissionRoute permission={PERMISSIONS.MANAGE_SYSTEM_PARAMETERS}>
              <SystemParameters />
            </PermissionRoute>
          } />

          <Route path="system-analytics" element={
            <PermissionRoute permission={PERMISSIONS.VIEW_SYSTEM_ANALYTICS}>
              <SystemAnalytics />
            </PermissionRoute>
          } />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer 
        position="bottom-right" 
        autoClose={3000} 
        transition={Slide}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;
