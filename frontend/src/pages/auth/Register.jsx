import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', role: 'CUSTOMER' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await client.post('/auth/register', form);
      const user = await login(form.email, form.password);
      toast.success('Account created! Welcome 🎉');
      if (user.role === 'RESTAURANT_ADMIN') navigate('/restaurant');
      else if (user.role === 'RIDER') navigate('/rider');
      else navigate('/restaurants');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-2xl mb-4">
            <UtensilsCrossed className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
          <p className="text-gray-500 text-sm mt-1">Join FoodDash today</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[['firstName','First Name','John'],['lastName','Last Name','Doe']].map(([k,l,p]) => (
              <div key={k}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{l}</label>
                <input required value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder={p} />
              </div>
            ))}
          </div>
          {[['email','Email','email','you@example.com'],['phone','Phone','tel','5551234567'],['password','Password','password','Min 8 characters']].map(([k,l,t,p]) => (
            <div key={k}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{l}</label>
              <input type={t} required minLength={k==='password'?8:undefined} value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder={p} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">I am a</label>
            <select value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="CUSTOMER">Customer — order food</option>
              <option value="RESTAURANT_ADMIN">Restaurant Owner</option>
              <option value="RIDER">Delivery Rider</option>
            </select>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-6 text-center text-gray-500 text-sm">Already have an account? <Link to="/login" className="text-orange-500 font-semibold hover:underline">Sign in</Link></p>
      </div>
    </div>
  );
}
