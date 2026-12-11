import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import client from '../../api/client';

export default function AdminReports() {
  const [sales, setSales] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    client.get('/admin/reports/sales').then(({ data }) => setSales(data.data)).catch(console.error);
    client.get('/admin/reports/popular-items').then(({ data }) => setItems(data.data)).catch(console.error);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Reports & Analytics</h1>
      {sales && (
        <div className="grid grid-cols-3 gap-5 mb-8">
          {[['Total Orders', sales.totalOrders, 'all time'], ['Revenue', `$${Number(sales.totalRevenue).toFixed(2)}`, 'all time'], ['Discounts Given', `$${Number(sales.totalDiscounts).toFixed(2)}`, 'total savings']].map(([l, v, s]) => (
            <div key={l} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <p className="text-gray-500 text-sm">{l}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{v}</p>
              <p className="text-gray-400 text-xs mt-1">{s}</p>
            </div>
          ))}
        </div>
      )}
      {items.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-6">Top Items by Orders</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={items.slice(0,10)} margin={{ bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={70} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius:'12px', border:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="totalOrdered" fill="#f97316" radius={[6,6,0,0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
