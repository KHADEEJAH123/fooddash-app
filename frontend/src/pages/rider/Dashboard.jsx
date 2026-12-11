import { useState, useEffect } from 'react';
import { Bike } from 'lucide-react';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function RiderDashboard() {
  const [profile, setProfile] = useState(null);
  const [assignments, setAssignments] = useState([]);

  const load = () => {
    client.get('/rider/profile').then(({ data }) => setProfile(data.data)).catch(() => {});
    client.get('/rider/assignments').then(({ data }) => setAssignments(Array.isArray(data.data) ? data.data.filter(a => !['DELIVERED','REJECTED'].includes(a.status)) : [])).catch(() => {});
  };

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);

  const toggle = async () => {
    try { const { data } = await client.patch('/rider/profile/availability', { isAvailable: !profile?.isAvailable }); setProfile(data.data); toast.success(data.data.isAvailable ? '🟢 You are available' : '🔴 You are offline'); }
    catch { toast.error('Failed'); }
  };

  const act = async (id, endpoint) => {
    try { await client.post(`/rider/assignments/${id}/${endpoint}`); load(); toast.success('Done!'); }
    catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3"><Bike className="w-7 h-7 text-orange-500" /><h1 className="text-2xl font-bold text-gray-900">Rider Dashboard</h1></div>
        {profile && (
          <button onClick={toggle} className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${profile.isAvailable ? 'bg-green-500 hover:bg-green-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}>
            {profile.isAvailable ? '🟢 Online' : '🔴 Offline'}
          </button>
        )}
      </div>
      <h2 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wide text-gray-500">Active Assignments ({assignments.length})</h2>
      {assignments.length === 0
        ? <div className="text-center py-16 bg-white rounded-2xl border border-gray-100"><div className="text-5xl mb-3">🛵</div><p className="text-gray-500 font-medium">No active assignments</p><p className="text-gray-400 text-sm mt-1">Stay online to receive deliveries</p></div>
        : <div className="space-y-4">
            {assignments.map(a => (
              <div key={a.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <p className="font-bold text-gray-900">Assignment #{a.id}</p>
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">{a.status}</span>
                </div>
                {a.order && (
                  <div className="space-y-2 mb-5">
                    <div className="bg-orange-50 rounded-lg p-3"><p className="text-xs text-orange-600 font-semibold mb-1">📍 PICKUP</p><p className="text-gray-800 text-sm font-medium">{a.order.restaurant?.name}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 font-semibold mb-1">🏠 DELIVER TO</p><p className="text-gray-800 text-sm">{a.order.deliveryAddress?.street}, {a.order.deliveryAddress?.city}</p></div>
                    <p className="text-sm font-semibold text-orange-500 px-1">💰 ${Number(a.order.totalAmount).toFixed(2)} · {a.order.paymentMethod}</p>
                  </div>
                )}
                <div className="flex gap-3">
                  {a.status==='ASSIGNED' && (<>
                    <button onClick={() => act(a.id,'accept')} className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold text-sm">Accept</button>
                    <button onClick={() => act(a.id,'reject')} className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl font-semibold text-sm">Reject</button>
                  </>)}
                  {a.status==='ACCEPTED' && !a.pickedUpAt && <button onClick={() => act(a.id,'pickup')} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold">📦 Confirm Pickup</button>}
                  {a.pickedUpAt && !a.deliveredAt && <button onClick={() => act(a.id,'delivered')} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold">✅ Mark Delivered</button>}
                </div>
              </div>
            ))}
          </div>}
    </div>
  );
}
