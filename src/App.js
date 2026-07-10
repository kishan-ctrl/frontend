import React, { lazy, Suspense }   from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster }      from 'react-hot-toast';
import { useSelector }  from 'react-redux';
import { selectIsAuth, selectUserRole } from './features/auth/authSlice';
import AppShell         from './components/layout/AppShell';
import LoginPage        from './pages/auth/LoginPage';

// ── Existing pages ────────────────────────────────────
const DashboardPage  = lazy(() => import('./pages/superadmin/DashboardPage'));
const OrdersPage     = lazy(() => import('./pages/superadmin/OrdersPage'));
const UsersPage      = lazy(() => import('./pages/superadmin/UsersPage'));
const BranchesPage   = lazy(() => import('./pages/superadmin/BranchesPage'));
const TablesPage     = lazy(() => import('./pages/superadmin/TablesPage'));
const ReportsPage    = lazy(() => import('./pages/superadmin/ReportsPage'));
const POSPage        = lazy(() => import('./pages/cashier/POSPage'));
const KitchenPage    = lazy(() => import('./pages/kitchen/KitchenPage'));
const WaiterPage     = lazy(() => import('./pages/waiter/WaiterPage'));


// ── Menu Management pages ─────────────────────────────
const AllMenusPage    = lazy(() => import('./pages/menu/AllMenusPage'));
const OnlineMenusPage = lazy(() => import('./pages/menu/OnlineMenusPage'));
const CategoriesPage  = lazy(() => import('./pages/menu/CategoriesPage'));
const ProductsPage    = lazy(() => import('./pages/menu/ProductsPage'));
const OptionsPage     = lazy(() => import('./pages/menu/OptionsPage'));
const SessionsPage    = lazy(() => import('./pages/superadmin/SessionsPage'));

const TakeawayDisplayPage = lazy(() => import('./pages/takeaway/TakeawayDisplayPage'));


const ProtectedRoute = ({ children, roles }) => {
  const isAuth   = useSelector(selectIsAuth);
  const roleType = useSelector(selectUserRole);
  if (!isAuth) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(roleType)) return <Navigate to="/unauthorized" replace />;
  return children;
};

const PageLoader = () => (
  <div className="flex items-center justify-center h-64">
    <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => (
  <BrowserRouter>
    <Toaster position="top-right" toastOptions={{ duration: 5000 }} />
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/display/:branchId" element={<TakeawayDisplayPage />} />

        <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Core pages */}
          <Route path="dashboard" element={<ProtectedRoute roles={['super_admin','admin','manager']}><DashboardPage /></ProtectedRoute>} />
          <Route path="orders"    element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
          <Route path="users"     element={<ProtectedRoute roles={['super_admin','admin']}><UsersPage /></ProtectedRoute>} />
          <Route path="branches"  element={<ProtectedRoute roles={['super_admin','admin']}><BranchesPage /></ProtectedRoute>} />
          <Route path="tables"    element={<ProtectedRoute><TablesPage /></ProtectedRoute>} />
          <Route path="reports"   element={<ProtectedRoute roles={['super_admin','admin','manager']}><ReportsPage /></ProtectedRoute>} />
          <Route path="pos"       element={<ProtectedRoute roles={['cashier','admin']}><POSPage /></ProtectedRoute>} />
          <Route path="kitchen"   element={<ProtectedRoute roles={['kitchen','super_admin','admin']}><KitchenPage /></ProtectedRoute>} />
          <Route path="waiter"    element={<ProtectedRoute roles={['waiter','super_admin','admin']}><WaiterPage /></ProtectedRoute>} />

          {/* ── Menu Management ─────────────────── */}
          <Route path="menu">
            <Route index          element={<ProtectedRoute><AllMenusPage /></ProtectedRoute>} />
            <Route path="online"  element={<ProtectedRoute><OnlineMenusPage /></ProtectedRoute>} />
            <Route path="categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
            <Route path="products"   element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
            <Route path="options"    element={<ProtectedRoute><OptionsPage /></ProtectedRoute>} />
          </Route>

          <Route path="unauthorized" element={
            <div className="flex items-center justify-center h-64 text-gray-500">Access Denied</div>
          } />
           </Route>

          {/* POS Utility Page */}

          <Route path="sessions" element={
         <ProtectedRoute roles={['super_admin','admin','manager']}>
        <SessionsPage />
  </ProtectedRoute>
} />

<Route path="/display/:branchId" element={<TakeawayDisplayPage />} />

{/* // Protected display (uses logged-in user's branch) */}
<Route path="takeaway-display" element={
  <ProtectedRoute roles={['super_admin','admin','manager','cashier','kitchen']}>
    <TakeawayDisplayPage />
  </ProtectedRoute>
} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;