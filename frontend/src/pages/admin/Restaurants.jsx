import { useState, useEffect } from 'react';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function AdminRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const load = () => { client.get('/admin/restaurants').then(({ data }) => setRestaurants(data.data.data)).catch(console.error); };
  useEffect(() => { load(); }, []);

  const approve = async id => { try { await client.patch(`/admin/restaurants/${id}/approve`); load(); toast.success('Approved!'); } catch { toast.error('Failed'); } };
  const suspend = async id => { try { await client.patch(`/admin/restaurants/${id}/suspend`); load(); toast.success('Suspended'); } catch { toast.error('Failed'); } };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Restaurant Management</h1>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Restaurant','Cuisine','City','Approved','Active','Actions'].map(h => <th key={h} className="text-left px-6 py-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {restaurants.map(r => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900">{r.name}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{r.cuisineType}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{r.city}</td>
                <td className="px-6 py-4"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{r.isApproved ? 'Approved' : 'Pending'}</span></td>
                <td className="px-6 py-4"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.isActive ? 'Active' : 'Suspended'}</span></td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {!r.isApproved && <button onClick={() => approve(r.id)} className="text-xs bg-green-50 text-green-600 hover:bg-green-100 px-3 py-1.5 rounded-lg font-semibold transition-colors">Approve</button>}
                    {r.isActive && <button onClick={() => suspend(r.id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-semibold transition-colors">Suspend</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
