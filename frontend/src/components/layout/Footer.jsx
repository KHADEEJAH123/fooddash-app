import { UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <UtensilsCrossed className="w-5 h-5 text-orange-500" /><span>FoodDash</span>
          </div>
          <div className="flex gap-6 text-sm">
            <Link to="/restaurants" className="hover:text-white transition-colors">Restaurants</Link>
            <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            <Link to="/register" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
          <p className="text-sm text-gray-500">© 2024 FoodDash. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
