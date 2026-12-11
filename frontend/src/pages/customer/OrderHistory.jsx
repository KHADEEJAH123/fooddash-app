import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import client from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SC = { PENDING:'bg-yellow-100 text-yellow-700', ACCEPTED:'bg-blue-100 text-blue-700', PREPARING:'bg-blue-100 text-blue-700', READY_FOR_PICKUP:'bg-purple-100 text-purple-700', PICKED_UP:'bg-indigo-100 text-indigo-700', DELIVERED:'bg-green-100 text-green-700', CANCELLED:'bg-red-100 text-red-700', REJECTED:'bg-red-100 text-red-700' };

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { client.get('/orders').then(({ data }) => setOrders(data.data.data)).catch(console.error).finally(() => setLoading(false)); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700">No orders yet</h3>
          <Link to="/restaurants" className="text-orange-500 hover:underline mt-2 inline-block text-sm">Order something delicious →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(o => (
            <Link to={`/orders/${o.id}`} key={o.id} className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow group">
              <div>
                <p className="font-bold text-gray-900">{o.restaurant?.name}</p>
                <p className="text-gray-500 text-sm mt-0.5">{o.items?.length} item{o.items?.length !== 1 ? 's' : ''} · <span className="font-semibold text-gray-700">${Number(o.totalAmount).toFixed(2)}</span></p>
                <p className="text-gray-400 text-xs mt-1">{new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${SC[o.status]||'bg-gray-100 text-gray-600'}`}>{o.status.replace(/_/g,' ')}</span>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
