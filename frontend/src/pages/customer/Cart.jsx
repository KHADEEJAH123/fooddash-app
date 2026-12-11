import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function Cart() {
  const { cart, updateItem, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = coupon?.discountAmount || 0;
  const tax = Math.round((subtotal - discount) * 0.10 * 100) / 100;
  const deliveryFee = subtotal >= 30 ? 0 : 2.99;
  const total = Math.round((subtotal - discount + tax + deliveryFee) * 100) / 100;

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const { data } = await client.post('/coupons/validate', { code: couponCode, subtotal });
      setCoupon(data.data);
      toast.success(`Coupon applied! -$${data.data.discountAmount.toFixed(2)}`);
    } catch (err) { setCouponError(err.response?.data?.error?.message || 'Invalid coupon'); setCoupon(null); }
  };

  if (!items.length) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <ShoppingCart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
      <p className="text-gray-500 text-sm mb-6">Add items from a restaurant to get started</p>
      <Link to="/restaurants" className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors inline-block">Browse Restaurants</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 shadow-sm">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{item.foodItem?.name || 'Item'}</h3>
                <p className="text-gray-500 text-sm">${Number(item.unitPrice).toFixed(2)} each</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-semibold text-gray-700 transition-colors">−</button>
                <span className="w-6 text-center font-semibold text-gray-900">{item.quantity}</span>
                <button onClick={() => updateItem(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-semibold text-gray-700 transition-colors">+</button>
              </div>
              <span className="font-bold text-gray-900 w-16 text-right shrink-0">${(Number(item.unitPrice) * item.quantity).toFixed(2)}</span>
              <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 transition-colors shrink-0"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={clearCart} className="text-sm text-gray-400 hover:text-red-500 transition-colors mt-1">Clear cart</button>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-fit space-y-4 shadow-sm">
          <h2 className="font-bold text-gray-900 text-lg">Summary</h2>
          <div className="flex gap-2">
            <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-w-0"
              onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
            <button onClick={applyCoupon} className="bg-gray-800 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors shrink-0"><Tag className="w-4 h-4" /></button>
          </div>
          {couponError && <p className="text-red-500 text-xs">{couponError}</p>}
          {coupon && <p className="text-green-600 text-xs font-medium">✓ Saving ${coupon.discountAmount.toFixed(2)}</p>}
          <div className="space-y-2 text-sm text-gray-600 border-t pt-3">
            <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
            <div className="flex justify-between"><span>Tax (10%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{deliveryFee===0 ? <span className="text-green-600 font-medium">FREE</span> : `$${deliveryFee.toFixed(2)}`}</span></div>
          </div>
          <div className="flex justify-between font-bold text-gray-900 text-lg border-t pt-3">
            <span>Total</span><span className="text-orange-500">${total.toFixed(2)}</span>
          </div>
          <button onClick={() => navigate('/checkout', { state: { coupon } })}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
