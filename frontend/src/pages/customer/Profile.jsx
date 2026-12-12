import { useState, useEffect } from 'react';
import { User, MapPin, Plus, Trash2, Check } from 'lucide-react';
import client from '../../api/client';
import toast from 'react-hot-toast';

const EMPTY_ADDRESS = { label: 'Home', street: '', city: '', state: '', zipCode: '', isDefault: true };

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [pRes, aRes] = await Promise.all([
      client.get('/customers/profile'),
      client.get('/customers/addresses'),
    ]);
    setProfile(pRes.data.data);
    setAddresses(aRes.data.data || []);
  };

  useEffect(() => {
    load().catch(() => toast.error('Failed to load profile'));
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await client.post('/customers/addresses', form);
      toast.success('Address added');
      setForm({ ...EMPTY_ADDRESS, isDefault: addresses.length === 0 });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to add address');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await client.put(`/customers/addresses/${id}`, { isDefault: true });
      toast.success('Default address updated');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update address');
    }
  };

  const handleDelete = async (id) => {
    try {
      await client.delete(`/customers/addresses/${id}`);
      toast.success('Address deleted');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to delete address');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Profile & Addresses</h1>

      {profile && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
            <User className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-gray-900">{profile.firstName} {profile.lastName}</p>
            <p className="text-sm text-gray-500">{profile.email} · {profile.phone}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-500" />Saved Addresses
          </h2>
          {addresses.length === 0 ? (
            <p className="text-sm text-gray-500">No saved addresses yet. Add one using the form.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((a) => (
                <div key={a.id} className={`p-4 rounded-xl border ${a.isDefault ? 'border-orange-500 bg-orange-50' : 'border-gray-200'}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        {a.label} {a.isDefault && <span className="ml-1 text-xs text-orange-600 font-medium">(Default)</span>}
                      </p>
                      <p className="text-sm text-gray-600">{a.street}, {a.city}, {a.state} {a.zipCode}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!a.isDefault && (
                        <button onClick={() => handleSetDefault(a.id)} title="Set default" className="text-gray-400 hover:text-orange-500">
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(a.id)} title="Delete" className="text-gray-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-orange-500" />Add Delivery Address
          </h2>
          <form onSubmit={handleAddAddress} className="space-y-3">
            {[
              ['label', 'Label (e.g. Home, Work)', 'Home'],
              ['street', 'Street Address', '123 Main Street'],
              ['city', 'City', 'Lahore'],
              ['state', 'State / Province', 'Punjab'],
              ['zipCode', 'ZIP / Postal Code', '54000'],
            ].map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                <input
                  required
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm text-gray-700 pt-1">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
              />
              Set as default address
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
            >
              {saving ? 'Saving...' : 'Save Address'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
