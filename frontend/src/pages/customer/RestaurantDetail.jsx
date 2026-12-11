import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, MapPin, Plus } from 'lucide-react';
import client from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import toast from 'react-hot-toast';

export default function RestaurantDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    client.get(`/restaurants/${id}/menu`)
      .then(({ data }) => { setData(data.data); setActiveCategory(data.data.categories[0]?.id); })
      .catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async (item) => {
    if (!user) { toast.error('Please log in to add items'); navigate('/login'); return; }
    try { await addItem(item.id, 1); toast.success(`${item.name} added!`); }
    catch (err) { toast.error(err.response?.data?.error?.message || 'Could not add item'); }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-center py-16 text-gray-500">Restaurant not found.</div>;

  const { restaurant, categories } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="relative h-64 rounded-2xl overflow-hidden mb-8 bg-gradient-to-br from-orange-200 to-amber-100">
        {restaurant.imageUrl && <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-6 left-6 text-white">
          <span className="bg-orange-500 text-xs font-semibold px-3 py-1 rounded-full mb-2 inline-block">{restaurant.cuisineType}</span>
          <h1 className="text-3xl font-bold drop-shadow-lg">{restaurant.name}</h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-white/80">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{restaurant.openingTime}–{restaurant.closingTime}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{restaurant.city}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-8">
        <div className="hidden lg:block w-44 shrink-0">
          <div className="sticky top-24 space-y-1">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => { setActiveCategory(cat.id); document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeCategory===cat.id ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 space-y-10">
          {categories.map(cat => (
            <div key={cat.id} id={`cat-${cat.id}`}>
              <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">{cat.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cat.items.map(item => (
                  <div key={item.id} className="bg-white border border-gray-100 rounded-xl p-4 flex gap-4 hover:shadow-md transition-shadow">
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-orange-50 shrink-0 flex items-center justify-center">
                      {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-3xl">🍴</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                      {item.description && <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{item.description}</p>}
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-orange-500 font-bold">${Number(item.price).toFixed(2)}</span>
                        {user?.role === 'CUSTOMER' && (
                          <button onClick={() => handleAdd(item)}
                            className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
                            <Plus className="w-3.5 h-3.5" />Add
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
