import { useState, useEffect } from 'react';
import { ShoppingBag, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function RestaurantDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => { client.get('/restaurant/orders?status=PENDING').then(({ data }) => setOrders(data.data.data)).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);

  const accept = async id => { try { await client.post(`/restaurant/orders/${id}/accept`); load(); toast.success('Accepted!'); } catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); } };
  const reject = async id => { try { await client.post(`/restaurant/orders/${id}/reject`); load(); toast.success('Rejected'); } catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); } };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <ShoppingBag className="w-7 h-7 text-orange-500" />
          <div><h1 className="text-2xl font-bold text-gray-900">Incoming Orders</h1><p className="text-gray-400 text-sm">Auto-refreshes every 10 seconds</p></div>
        </div>
        <div className="flex gap-4 text-sm">
          <Link to="/restaurant/orders" className="text-orange-500 hover:underline font-medium">All orders →</Link>
          <Link to="/restaurant/menu" className="text-orange-500 hover:underline font-medium">Menu →</Link>
        </div>
      </div>
      {loading ? <div className="animate-pulse space-y-4">{[1,2].map(i => <div key={i} className="h-40 bg-gray-100 rounded-2xl" />)}</div>
        : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold text-gray-700">No pending orders</h3>
            <p className="text-gray-400 text-sm mt-1">New orders will appear automatically</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-gray-900 text-lg">Order #{order.id}</p>
                    <p className="text-gray-500 text-sm">{order.customer?.firstName} {order.customer?.lastName} · {order.customer?.phone}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{new Date(order.createdAt).toLocaleTimeString()}</p>
                  </div>
                  <p className="text-2xl font-bold text-orange-500">${Number(order.totalAmount).toFixed(2)}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-1">
                  {order.items?.map(i => <p key={i.id} className="text-sm text-gray-700">{i.quantity}× {i.name}</p>)}
                </div>
                {order.deliveryAddress && <p className="text-xs text-gray-400 mb-4">📍 {order.deliveryAddress.street}, {order.deliveryAddress.city}</p>}
                <div className="flex gap-3">
                  <button onClick={() => accept(order.id)} className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold transition-colors">
                    <CheckCircle className="w-4 h-4" />Accept
                  </button>
                  <button onClick={() => reject(order.id)} className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl font-semibold transition-colors">
                    <XCircle className="w-4 h-4" />Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
