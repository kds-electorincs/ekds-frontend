import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Box, CircularProgress } from '@mui/material';
import ScrollToTop from './components/common/ScrollToTop';
import AnalyticsTracker from './components/common/AnalyticsTracker';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import SeoHead from './components/common/SeoHead';

// Layouts
import PublicLayout from './layouts/PublicLayout';
const DashboardLayout = lazy(() => import('./layouts/admin/DashboardLayout'));
const UserDashboardLayout = lazy(() => import('./layouts/user/UserDashboardLayout'));

// Public Pages (Home eager for LCP; secondary routes code-split)
import Home from './pages/Home';
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicyPage'));
const PublicGrievanceForm = lazy(() => import('./pages/PublicGrievanceForm'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const AcceptInvitation = lazy(() => import('./pages/AcceptInvitation'));
const ProductListing = lazy(() => import('./pages/ProductListing'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderStatus = lazy(() => import('./pages/OrderStatus'));
const OrdersLanding = lazy(() => import('./pages/OrdersLanding'));
const NotFound = lazy(() => import('./pages/NotFound'));

// User Pages (code-split)
const UserDashboard = lazy(() => import('./pages/user/UserDashboard'));
const MyOrders = lazy(() => import('./pages/user/MyOrders'));
const Quotations = lazy(() => import('./pages/user/Quotations'));
const Profile = lazy(() => import('./pages/user/Profile'));
const SavedAddresses = lazy(() => import('./pages/user/SavedAddresses'));
const EmailPreferences = lazy(() => import('./pages/user/EmailPreferences'));

// Admin Pages (code-split)
const DashboardHome = lazy(() => import('./pages/admin/DashboardHome'));
const DashboardProducts = lazy(() => import('./pages/admin/DashboardProducts'));
const DashboardProductDetails = lazy(() => import('./pages/admin/DashboardProductDetails'));
const DashboardOrders = lazy(() => import('./pages/admin/DashboardOrders'));
const DashboardUsers = lazy(() => import('./pages/admin/DashboardUsers'));
const DashboardAnalytics = lazy(() => import('./pages/admin/DashboardAnalytics'));
const DashboardCategories = lazy(() => import('./pages/admin/DashboardCategories'));
const DashboardCategoryDetails = lazy(() => import('./pages/admin/DashboardCategoryDetails'));
const DashboardMedia = lazy(() => import('./pages/admin/DashboardMedia'));
const DashboardCatalogConfig = lazy(() => import('./pages/admin/DashboardCatalogConfig'));
const DashboardMaintenance = lazy(() => import('./pages/admin/DashboardMaintenance'));
const DashboardDeliveryRates = lazy(() => import('./pages/admin/DashboardDeliveryRates'));
const DashboardPrivacy = lazy(() => import('./pages/admin/DashboardPrivacy'));
const StaffManagement = lazy(() => import('./pages/admin/StaffManagement'));
const ActivityLogs = lazy(() => import('./pages/admin/ActivityLogs'));
const DashboardDiscrepancies = lazy(() => import('./pages/admin/DashboardDiscrepancies'));
const SystemParameters = lazy(() => import('./pages/admin/SystemParameters'));
const SystemAnalytics = lazy(() => import('./pages/admin/SystemAnalytics'));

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
      <SeoHead />
      <AnalyticsTracker />
      <Suspense
        fallback={
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50dvh' }} role="status" aria-label="Loading page">
            <CircularProgress size={36} color="primary" />
          </Box>
        }
      >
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
          <Route path="*" element={<NotFound />} />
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
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>

      <CookieConsentBanner />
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
