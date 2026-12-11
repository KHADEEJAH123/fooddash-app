import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import client from '../../api/client';
import toast from 'react-hot-toast';

export default function MenuManager() {
  const [restaurantId, setRestaurantId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');

  const loadMenu = async (rId) => {
    const { data } = await client.get(`/restaurants/${rId}/menu`);
    const cats = data.data.categories;
    const { data: catData } = await client.get(`/restaurants/${rId}/categories`);
    setCategories(catData.data.map(c => ({ ...c, items: cats.find(mc => mc.id === c.id)?.items || [] })));
  };

  useEffect(() => {
    client.get('/restaurant/orders?pageSize=1').then(({ data }) => {
      const orders = data.data.data;
      if (orders.length > 0) { const rId = orders[0].restaurantId; setRestaurantId(rId); loadMenu(rId); }
    }).catch(console.error);
  }, []);

  const addCategory = async () => {
    if (!newCat.trim() || !restaurantId) return;
    try { const { data } = await client.post(`/restaurants/${restaurantId}/categories`, { name: newCat }); setCategories(c => [...c, { ...data.data, items: [] }]); setNewCat(''); toast.success('Category added'); }
    catch { toast.error('Failed'); }
  };

  const toggleItem = async (itemId, isAvailable) => {
    try {
      await client.patch(`/restaurants/${restaurantId}/items/${itemId}/availability`, { isAvailable: !isAvailable });
      setCategories(cats => cats.map(cat => ({ ...cat, items: cat.items.map(i => i.id===itemId ? {...i, isAvailable: !isAvailable} : i) })));
      toast.success(isAvailable ? 'Item hidden' : 'Item available');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Menu Manager</h1>
      <div className="flex gap-3 mb-8">
        <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="New category name"
          className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          onKeyDown={e => e.key==='Enter' && addCategory()} />
        <button onClick={addCategory} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors text-sm">
          <Plus className="w-4 h-4" />Add Category
        </button>
      </div>
      {categories.length === 0
        ? <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-gray-400 text-sm">No categories yet — add one above</div>
        : <div className="space-y-4">
            {categories.map(cat => (
              <div key={cat.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">{cat.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{cat.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                {cat.items?.length > 0
                  ? <div className="divide-y divide-gray-50">
                      {cat.items.map(item => (
                        <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                            <p className="text-orange-500 font-semibold text-sm">${Number(item.price).toFixed(2)}</p>
                          </div>
                          <button onClick={() => toggleItem(item.id, item.isAvailable)}
                            className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-colors ${item.isAvailable ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                            {item.isAvailable ? '✓ Available' : '✗ Unavailable'}
                          </button>
                        </div>
                      ))}
                    </div>
                  : <p className="px-6 py-4 text-sm text-gray-400 italic">No items</p>}
              </div>
            ))}
          </div>}
    </div>
  );
}
