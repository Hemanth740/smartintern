import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { restaurantService } from '../services/restaurantService';

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');

  const cuisines = ['italian', 'chinese', 'indian', 'mexican', 'american', 'thai', 'japanese', 'korean', 'mediterranean', 'fast_food'];

  useEffect(() => {
    fetchRestaurants();
  }, [cuisine]);

  const fetchRestaurants = async () => {
    try {
      const params = {};
      if (cuisine) params.cuisine = cuisine;
      if (search) params.search = search;
      const response = await restaurantService.getAll(params);
      setRestaurants(response.data.data);
    } catch (error) {
      console.error('Failed to fetch restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-orange-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-center mb-4">Delicious Food, Delivered Fast</h1>
          <p className="text-center text-orange-100 mb-8">Order from the best local restaurants</p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex gap-4 mb-6">
              <input
                type="text"
                placeholder="Search restaurants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 px-4 py-3 rounded-lg text-gray-800"
              />
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="px-4 py-3 rounded-lg text-gray-800"
              >
                <option value="">All Cuisines</option>
                {cuisines.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1).replace('_', ' ')}</option>
                ))}
              </select>
              <button type="submit" className="bg-white text-orange-500 px-6 py-3 rounded-lg font-medium hover:bg-orange-100">
                Search
              </button>
            </div>
            <div className="flex justify-center gap-4">
              <Link to="/login" className="bg-transparent border-2 border-white text-white px-6 py-2 rounded-lg font-medium hover:bg-white hover:text-orange-500 transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-white text-orange-500 px-6 py-2 rounded-lg font-medium hover:bg-orange-100 transition-colors">
                Register
              </Link>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">All Restaurants</h2>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map(restaurant => (
              <Link key={restaurant._id} to={`/restaurants/${restaurant._id}`} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{restaurant.name}</h3>
                    {restaurant.rating?.average > 0 && (
                      <span className="bg-green-500 text-white px-2 py-1 rounded text-sm">
                        {restaurant.rating.average.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{restaurant.cuisine.replace('_', ' ').toUpperCase()}</p>
                  <p className="text-gray-500 text-sm truncate">{restaurant.address?.street}, {restaurant.address?.city}</p>
                  <div className="flex justify-between items-center mt-3 text-sm text-gray-500">
                    <span>{restaurant.deliveryTime}</span>
                    {restaurant.deliveryFee === 0 ? (
                      <span className="text-green-600">Free Delivery</span>
                    ) : (
                      <span>₹{restaurant.deliveryFee} delivery</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && restaurants.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No restaurants found. Try different search criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantList;
