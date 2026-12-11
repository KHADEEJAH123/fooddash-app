import { useState, useEffect } from 'react';
import { Users, Store, ShoppingBag, DollarSign, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import client from '../../api/client';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users:'…', restaurants:'…', orders:'…', revenue:'…' });

  useEffect(() => {
    Promise.all([client.get('/admin/users'), client.get('/admin/restaurants'), client.get('/admin/orders'), client.get('/admin/reports/sales')])
      .then(([u, r, o, s]) => setStats({ users: u.data.data.pagination.total, restaurants: r.data.data.pagination.total, orders: o.data.data.pagination.total, revenue: `$${Number(s.data.data.totalRevenue).toFixed(2)}` }))
      .catch(console.error);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Admin Overview</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[{ label:'Users', value:stats.users, Icon:Users, color:'bg-blue-50 text-blue-600', link:'/admin/users' }, { label:'Restaurants', value:stats.restaurants, Icon:Store, color:'bg-purple-50 text-purple-600', link:'/admin/restaurants' }, { label:'Orders', value:stats.orders, Icon:ShoppingBag, color:'bg-orange-50 text-orange-600', link:'#' }, { label:'Revenue', value:stats.revenue, Icon:DollarSign, color:'bg-green-50 text-green-600', link:'/admin/reports' }].map(({ label, value, Icon, color, link }) => (
          <Link to={link} key={label} className="block bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className={`inline-flex p-3 rounded-xl ${color} mb-3`}><Icon className="w-5 h-5" /></div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-gray-500 text-sm mt-1">{label}</p>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[{ to:'/admin/users', label:'Manage Users', desc:'Activate or deactivate accounts' }, { to:'/admin/restaurants', label:'Restaurants', desc:'Approve or suspend restaurants' }, { to:'/admin/reports', label:'Reports', desc:'Sales, popular items and analytics' }].map(({ to, label, desc }) => (
          <Link to={to} key={to} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow flex items-center justify-between group">
            <div><p className="font-semibold text-gray-900 text-sm">{label}</p><p className="text-gray-400 text-xs mt-0.5">{desc}</p></div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
