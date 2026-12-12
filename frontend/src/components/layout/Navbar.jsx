import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, UtensilsCrossed, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const dashboardPath = user?.role === 'SUPER_ADMIN' ? '/admin' :
    user?.role === 'RESTAURANT_ADMIN' ? '/restaurant' :
    user?.role === 'RIDER' ? '/rider' : '/orders';

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl" style={{color:'#f97316'}}>
            <UtensilsCrossed className="w-6 h-6" /><span>FoodDash</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link to="/restaurants" className="text-gray-600 hover:text-orange-500 font-medium transition-colors">Browse</Link>
            {user ? (
              <>
                {user.role === 'CUSTOMER' && (
                  <Link to="/cart" className="relative text-gray-600 hover:text-orange-500 transition-colors">
                    <ShoppingCart className="w-6 h-6" />
                    {itemCount > 0 && <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{itemCount}</span>}
                  </Link>
                )}
                <Link to={dashboardPath} className="flex items-center gap-1 text-gray-600 hover:text-orange-500 transition-colors">
                  <LayoutDashboard className="w-4 h-4" /><span className="font-medium">Dashboard</span>
                </Link>
                {user.role === 'CUSTOMER' ? (
                  <Link to="/profile" className="text-gray-700 hover:text-orange-500 font-medium flex items-center gap-1 text-sm">
                    <User className="w-4 h-4" />{user.firstName || user.email}
                  </Link>
                ) : (
                  <span className="text-gray-700 font-medium flex items-center gap-1 text-sm">
                    <User className="w-4 h-4" />{user.firstName || user.email}
                  </span>
                )}
                <button onClick={handleLogout} className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors text-sm">
                  <LogOut className="w-4 h-4" />Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-orange-500 font-medium transition-colors">Login</Link>
                <Link to="/register" className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors">Sign Up</Link>
              </>
            )}
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {open && (
          <div className="md:hidden py-4 border-t border-gray-100 space-y-2">
            <Link to="/restaurants" className="block text-gray-600 py-2" onClick={() => setOpen(false)}>Browse</Link>
            {user ? (
              <>
                <Link to={dashboardPath} className="block text-gray-600 py-2" onClick={() => setOpen(false)}>Dashboard</Link>
                {user.role === 'CUSTOMER' && <Link to="/orders" className="block text-gray-600 py-2" onClick={() => setOpen(false)}>My Orders</Link>}
                <button onClick={() => { handleLogout(); setOpen(false); }} className="block text-red-500 py-2 text-left w-full">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block text-gray-600 py-2" onClick={() => setOpen(false)}>Login</Link>
                <Link to="/register" className="block text-orange-500 font-medium py-2" onClick={() => setOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
