import { useState, useEffect } from 'react';
import { Search, Clock, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

function RestaurantCard({ r }) {
  return (
    <Link to={`/restaurants/${r.id}`} className="group block bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-gray-100">
      <div className="relative h-48 bg-gradient-to-br from-orange-100 to-amber-50 overflow-hidden">
        {r.imageUrl
          ? <img src={r.imageUrl} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>}
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-xs font-semibold px-3 py-1 rounded-full text-orange-700">{r.cuisineType}</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-lg group-hover:text-orange-500 transition-colors truncate">{r.name}</h3>
        {r.description && <p className="text-gray-500 text-sm mt-0.5 line-clamp-2">{r.description}</p>}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{r.openingTime}–{r.closingTime}</span>
          <span className="flex items-center gap-1"><Truck className="w-3 h-3" />$2.99</span>
        </div>
        <p className="text-xs text-gray-400 mt-1">Min. ${Number(r.minOrderAmount).toFixed(2)}</p>
      </div>
    </Link>
  );
}

const CUISINES = ['All','American','Japanese','Italian','Chinese','Mexican','Indian'];

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('All');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (cuisine !== 'All') params.cuisineType = cuisine;
    client.get('/restaurants', { params }).then(({ data }) => setRestaurants(data.data.data)).catch(console.error).finally(() => setLoading(false));
  }, [search, cuisine]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Order Food Online</h1>
        <p className="text-gray-500">Discover the best restaurants near you</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search restaurants..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CUISINES.map(c => (
            <button key={c} onClick={() => setCuisine(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${cuisine===c ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {loading ? <LoadingSpinner /> : restaurants.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🍽️</div>
          <h3 className="text-lg font-semibold text-gray-700">No restaurants found</h3>
          <p className="text-gray-500 text-sm mt-1">Try a different search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map(r => <RestaurantCard key={r.id} r={r} />)}
        </div>
      )}
    </div>
  );
}
