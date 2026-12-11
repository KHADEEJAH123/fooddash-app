import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, CreditCard, Banknote, CheckCircle } from 'lucide-react';
import client from '../../api/client';
import { useCart } from '../../contexts/CartContext';
import toast from 'react-hot-toast';

export default function Checkout() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { cart, fetchCart } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    client.get('/customers/addresses').then(({ data }) => {
      setAddresses(data.data);
      const def = data.data.find(a => a.isDefault) || data.data[0];
      if (def) setSelectedAddress(def.id);
    });
  }, []);

  const subtotal = cart?.subtotal || 0;
  const discount = state?.coupon?.discountAmount || 0;
  const tax = Math.round((subtotal - discount) * 0.10 * 100) / 100;
  const deliveryFee = subtotal >= 30 ? 0 : 2.99;
  const total = Math.round((subtotal - discount + tax + deliveryFee) * 100) / 100;

  const placeOrder = async () => {
    if (!selectedAddress) return toast.error('Please select a delivery address');
    setLoading(true);
    try {
      const payload = { deliveryAddressId: selectedAddress, paymentMethod };
      if (state?.coupon?.coupon?.code) payload.couponCode = state.coupon.coupon.code;
      const { data } = await client.post('/orders', payload);
      await fetchCart();
      toast.success('🎉 Order placed!');
      navigate(`/orders/${data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-orange-500" />Delivery Address</h2>
            {addresses.length === 0
              ? <p className="text-gray-500 text-sm">No saved addresses. <a href="/profile" className="text-orange-500">Add one first.</a></p>
              : <div className="space-y-3">
                  {addresses.map(a => (
                    <label key={a.id} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddress===a.id ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="address" checked={selectedAddress===a.id} onChange={() => setSelectedAddress(a.id)} className="mt-1" />
                      <div><p className="font-semibold text-gray-900 text-sm">{a.label}</p><p className="text-gray-500 text-sm">{a.street}, {a.city}, {a.state}</p></div>
                    </label>
                  ))}
                </div>}
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-orange-500" />Payment Method</h2>
            <div className="grid grid-cols-2 gap-4">
              {[{ id:'CASH', label:'Cash on Delivery', Icon:Banknote, note:'Pay when delivered' }, { id:'CARD', label:'Card (Simulated)', Icon:CreditCard, note:'⚠ No real charge' }].map(({ id, label, Icon, note }) => (
                <label key={id} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod===id ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment" checked={paymentMethod===id} onChange={() => setPaymentMethod(id)} className="mt-0.5" />
                  <div><div className="flex items-center gap-1.5"><Icon className="w-4 h-4 text-gray-500" /><span className="font-medium text-sm text-gray-900">{label}</span></div><p className="text-xs text-gray-400 mt-0.5">{note}</p></div>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-fit shadow-sm space-y-3">
          <h2 className="font-bold text-gray-900 text-lg">Order Summary</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
            <div className="flex justify-between"><span>Tax (10%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{deliveryFee===0 ? <span className="text-green-600 font-medium">FREE</span> : `$${deliveryFee.toFixed(2)}`}</span></div>
          </div>
          <div className="flex justify-between font-bold text-gray-900 text-xl border-t pt-3">
            <span>Total</span><span className="text-orange-500">${total.toFixed(2)}</span>
          </div>
          <button onClick={placeOrder} disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            <CheckCircle className="w-5 h-5" />{loading ? 'Placing...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
