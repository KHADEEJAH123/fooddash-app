import { useState, useEffect } from 'react';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');

  const load = () => { client.get(`/admin/users${role?`?role=${role}`:''}`).then(({ data }) => setUsers(data.data.data)).catch(console.error); };
  useEffect(() => { load(); }, [role]);

  const toggle = async (id, isActive) => { try { await client.patch(`/admin/users/${id}`, { isActive: !isActive }); load(); toast.success('Updated'); } catch { toast.error('Failed'); } };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">User Management</h1>
      <select value={role} onChange={e => setRole(e.target.value)} className="mb-6 border border-gray-300 rounded-xl px-4 py-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
        <option value="">All Roles</option>
        {['CUSTOMER','RESTAURANT_ADMIN','RIDER','SUPER_ADMIN'].map(r => <option key={r} value={r}>{r}</option>)}
      </select>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['Name','Email','Role','Status','Action'].map(h => <th key={h} className="text-left px-6 py-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900">{u.firstName} {u.lastName}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{u.email}</td>
                <td className="px-6 py-4"><span className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full font-medium">{u.role}</span></td>
                <td className="px-6 py-4"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td className="px-6 py-4">
                  <button onClick={() => toggle(u.id, u.isActive)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${u.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
