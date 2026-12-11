import { useState, useEffect } from 'react';
import client from '../../api/client';
import toast from 'react-hot-toast';

const TABS = ['ALL','PENDING','ACCEPTED','PREPARING','READY_FOR_PICKUP','DELIVERED','CANCELLED'];
const SC = { PENDING:'bg-yellow-100 text-yellow-700', ACCEPTED:'bg-blue-100 text-blue-700', PREPARING:'bg-orange-100 text-orange-700', READY_FOR_PICKUP:'bg-purple-100 text-purple-700', DELIVERED:'bg-green-100 text-green-700', CANCELLED:'bg-red-100 text-red-700', REJECTED:'bg-red-100 text-red-700' };
const NEXT = { ACCEPTED:'PREPARING', PREPARING:'READY_FOR_PICKUP' };

export default function RestaurantOrders() {
  const [tab, setTab] = useState('ALL');
  const [orders, setOrders] = useState([]);

  const load = () => { client.get(`/restaurant/orders${tab!=='ALL'?`?status=${tab}`:''}`).then(({ data }) => setOrders(data.data.data)).catch(console.error); };
  useEffect(() => { load(); }, [tab]);

  const updateStatus = async (id, status) => {
    try { await client.post(`/restaurant/orders/${id}/status`, { status }); load(); toast.success('Updated'); }
    catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Order Management</h1>
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${tab===t ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'}`}>
            {t.replace(/_/g,' ')}
          </button>
        ))}
      </div>
      {orders.length === 0
        ? <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-gray-400">No orders found</div>
        : <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold text-gray-900">Order #{o.id}</p>
                    <p className="text-gray-400 text-sm">{new Date(o.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${SC[o.status]||'bg-gray-100 text-gray-700'}`}>{o.status.replace(/_/g,' ')}</span>
                    <p className="text-orange-500 font-bold mt-1">${Number(o.totalAmount).toFixed(2)}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-600 mb-3 space-y-0.5">{o.items?.map(i => <p key={i.id}>{i.quantity}× {i.name}</p>)}</div>
                {NEXT[o.status] && (
                  <button onClick={() => updateStatus(o.id, NEXT[o.status])}
                    className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-5 py-2 rounded-lg font-medium transition-colors">
                    → Mark as {NEXT[o.status].replace(/_/g,' ')}
                  </button>
                )}
              </div>
            ))}
          </div>}
    </div>
  );
}
