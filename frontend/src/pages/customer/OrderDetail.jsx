import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, ArrowLeft } from 'lucide-react';
import client from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ACTIVE = ['PENDING','ACCEPTED','PREPARING','READY_FOR_PICKUP','PICKED_UP'];
const STEPS = ['PENDING','ACCEPTED','PREPARING','READY_FOR_PICKUP','PICKED_UP','DELIVERED'];
const SC = { PENDING:'bg-yellow-100 text-yellow-700', ACCEPTED:'bg-blue-100 text-blue-700', PREPARING:'bg-blue-100 text-blue-700', READY_FOR_PICKUP:'bg-purple-100 text-purple-700', PICKED_UP:'bg-indigo-100 text-indigo-700', DELIVERED:'bg-green-100 text-green-700', CANCELLED:'bg-red-100 text-red-700', REJECTED:'bg-red-100 text-red-700' };

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const fetchOrder = useCallback(() => {
    client.get(`/orders/${id}`).then(({ data }) => setOrder(data.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetchOrder(); }, [fetchOrder]);
  useEffect(() => {
    if (!order || !ACTIVE.includes(order.status)) return;
    const t = setInterval(fetchOrder, 5000);
    return () => clearInterval(t);
  }, [order?.status, fetchOrder]);

  const cancel = async () => {
    if (!confirm('Cancel this order?')) return;
    try { await client.post(`/orders/${id}/cancel`); fetchOrder(); toast.success('Order cancelled'); }
    catch (err) { toast.error(err.response?.data?.error?.message || 'Cannot cancel'); }
  };

  const submitReview = async () => {
    setReviewing(true);
    try { await client.post(`/orders/${id}/review`, { rating, comment }); fetchOrder(); toast.success('Review submitted! 🌟'); }
    catch (err) { toast.error(err.response?.data?.error?.message || 'Review failed'); }
    finally { setReviewing(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!order) return <div className="text-center py-16 text-gray-500">Order not found.</div>;

  const stepIdx = STEPS.indexOf(order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/orders" className="flex items-center gap-2 text-gray-500 hover:text-orange-500 mb-6 text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" />Back to orders
      </Link>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
          <p className="text-gray-500 text-sm mt-1">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${SC[order.status]||'bg-gray-100 text-gray-700'}`}>{order.status.replace(/_/g,' ')}</span>
      </div>

      {order.status !== 'CANCELLED' && order.status !== 'REJECTED' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-5">Order Progress</h2>
          <div className="space-y-1">
            {STEPS.map((step, i) => (
              <div key={step} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i < stepIdx ? 'bg-green-500 text-white' : i===stepIdx ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    {i < stepIdx ? '✓' : i + 1}
                  </div>
                  {i < STEPS.length - 1 && <div className={`w-0.5 h-5 ${i < stepIdx ? 'bg-green-500' : 'bg-gray-200'}`} />}
                </div>
                <div className="pt-1.5 pb-3">
                  <p className={`text-sm font-medium ${i <= stepIdx ? 'text-gray-900' : 'text-gray-400'}`}>{step.replace(/_/g,' ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
        <h2 className="font-bold text-gray-900 mb-4">Items</h2>
        <div className="space-y-2 mb-4">
          {order.items?.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.quantity}× {item.name}</span>
              <span className="font-medium text-gray-900">${(Number(item.price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 space-y-1.5 text-sm text-gray-600">
          <div className="flex justify-between"><span>Subtotal</span><span>${Number(order.subtotal).toFixed(2)}</span></div>
          {Number(order.discountAmount) > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${Number(order.discountAmount).toFixed(2)}</span></div>}
          <div className="flex justify-between"><span>Tax</span><span>${Number(order.taxAmount).toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{Number(order.deliveryFee)===0 ? <span className="text-green-600">FREE</span> : `$${Number(order.deliveryFee).toFixed(2)}`}</span></div>
          <div className="flex justify-between font-bold text-gray-900 text-base border-t pt-2"><span>Total</span><span className="text-orange-500">${Number(order.totalAmount).toFixed(2)}</span></div>
        </div>
      </div>

      {order.deliveryAddress && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
          <p className="font-bold text-gray-900 mb-1 flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-orange-500" />Delivery Address</p>
          <p className="text-gray-600 text-sm">{order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state}</p>
        </div>
      )}

      {order.status === 'PENDING' && (
        <button onClick={cancel} className="w-full mb-4 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-3 rounded-xl transition-colors">Cancel Order</button>
      )}

      {order.status === 'DELIVERED' && !order.review && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm"><Star className="w-4 h-4 text-orange-500" />Leave a Review</h2>
          <div className="flex gap-1 mb-4">
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setRating(n)} className={`text-3xl transition-transform hover:scale-110 ${n<=rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</button>
            ))}
          </div>
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your experience..." rows={3}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-3" />
          <button onClick={submitReview} disabled={reviewing}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors">
            {reviewing ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      )}
      {order.review && <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-green-700 text-sm text-center">✓ Reviewed {'★'.repeat(order.review.rating)}</div>}
    </div>
  );
}
