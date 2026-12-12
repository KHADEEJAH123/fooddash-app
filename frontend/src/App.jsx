import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import RestaurantList from './pages/customer/RestaurantList';
import RestaurantDetail from './pages/customer/RestaurantDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Profile from './pages/customer/Profile';
import OrderHistory from './pages/customer/OrderHistory';
import OrderDetail from './pages/customer/OrderDetail';
import RestaurantDashboard from './pages/restaurant/Dashboard';
import RestaurantOrders from './pages/restaurant/Orders';
import MenuManager from './pages/restaurant/MenuManager';
import RiderDashboard from './pages/rider/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminRestaurants from './pages/admin/Restaurants';
import AdminReports from './pages/admin/Reports';

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '14px' } }} />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Layout><RestaurantList /></Layout>} />
            <Route path="/restaurants" element={<Layout><RestaurantList /></Layout>} />
            <Route path="/restaurants/:id" element={<Layout><RestaurantDetail /></Layout>} />
            <Route path="/cart" element={<Layout><ProtectedRoute><Cart /></ProtectedRoute></Layout>} />
            <Route path="/checkout" element={<Layout><ProtectedRoute><Checkout /></ProtectedRoute></Layout>} />
            <Route path="/profile" element={<Layout><ProtectedRoute><Profile /></ProtectedRoute></Layout>} />
            <Route path="/orders" element={<Layout><ProtectedRoute><OrderHistory /></ProtectedRoute></Layout>} />
            <Route path="/orders/:id" element={<Layout><ProtectedRoute><OrderDetail /></ProtectedRoute></Layout>} />
            <Route path="/restaurant" element={<RoleRoute roles={['RESTAURANT_ADMIN']}><Layout><RestaurantDashboard /></Layout></RoleRoute>} />
            <Route path="/restaurant/orders" element={<RoleRoute roles={['RESTAURANT_ADMIN']}><Layout><RestaurantOrders /></Layout></RoleRoute>} />
            <Route path="/restaurant/menu" element={<RoleRoute roles={['RESTAURANT_ADMIN']}><Layout><MenuManager /></Layout></RoleRoute>} />
            <Route path="/rider" element={<RoleRoute roles={['RIDER']}><Layout><RiderDashboard /></Layout></RoleRoute>} />
            <Route path="/admin" element={<RoleRoute roles={['SUPER_ADMIN']}><Layout><AdminDashboard /></Layout></RoleRoute>} />
            <Route path="/admin/users" element={<RoleRoute roles={['SUPER_ADMIN']}><Layout><AdminUsers /></Layout></RoleRoute>} />
            <Route path="/admin/restaurants" element={<RoleRoute roles={['SUPER_ADMIN']}><Layout><AdminRestaurants /></Layout></RoleRoute>} />
            <Route path="/admin/reports" element={<RoleRoute roles={['SUPER_ADMIN']}><Layout><AdminReports /></Layout></RoleRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
