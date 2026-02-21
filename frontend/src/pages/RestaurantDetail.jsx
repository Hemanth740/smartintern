import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { restaurantService } from '../services/restaurantService';
import { menuService } from '../services/menuService';
import { useAuth } from '../context/AuthContext';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [restaurantRes, menuRes] = await Promise.all([
        restaurantService.getOne(id),
        restaurantService.getMenu(id)
      ]);
      setRestaurant(restaurantRes.data.data);
      setMenuItems(menuRes.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    setCart(prev => ({
      ...prev,
      [item._id]: { ...item, quantity: (prev[item._id]?.quantity || 0) + 1 }
    }));
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId].quantity > 1) {
        newCart[itemId].quantity -= 1;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const getCartTotal = () => {
    return Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handlePlaceOrder = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const orderData = {
      restaurantId: id,
      items: Object.entries(cart).map(([id, item]) => ({
        menuItemId: id,
        quantity: item.quantity
      })),
      deliveryAddress: user.address,
      paymentMethod: 'cash'
    };
    sessionStorage.setItem('pendingOrder', JSON.stringify(orderData));
    navigate('/cart');
  };

  const categories = ['all', 'appetizer', 'main_course', 'side_dish', 'dessert', 'beverage'];
  const filteredItems = activeCategory === 'all'
    ? menuItems
    : menuItems.filter(item => item.category === activeCategory);

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!restaurant) {
    return <div className="text-center py-12">Restaurant not found</div>;
  }

  const cartItems = Object.values(cart);
  const total = getCartTotal();

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="relative h-64">
        <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <p className="mt-1">{restaurant.cuisine.replace('_', ' ').toUpperCase()}</p>
        </div>
      </div>

      {restaurant.buildingImage && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <img src={restaurant.buildingImage} alt="Restaurant building" className="w-full h-48 object-cover rounded-lg" />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <p className="text-gray-600">{restaurant.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Delivery Time:</span> {restaurant.deliveryTime}
              </div>
              <div>
                <span className="text-gray-500">Delivery Fee:</span> ₹{restaurant.deliveryFee}
              </div>
              <div>
                <span className="text-gray-500">Min Order:</span> ₹{restaurant.minOrderAmount}
              </div>
              <div>
                <span className="text-gray-500">Rating:</span> {restaurant.rating?.average?.toFixed(1) || 'N/A'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap ${
                    activeCategory === category
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category === 'all' ? 'All' : category.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredItems.map(item => (
                <div key={item._id} className="flex gap-4 border-b pb-4">
                  <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded" />
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-lg font-bold text-orange-500">₹{item.price.toFixed(2)}</span>
                      {item.isAvailable ? (
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600"
                        >
                          Add to Cart
                        </button>
                      ) : (
                        <span className="text-gray-400">Unavailable</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:w-80">
          <div className="bg-white rounded-lg shadow-md p-4 sticky top-4">
            <h2 className="text-lg font-bold mb-4">Your Order</h2>

            {cartItems.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Cart is empty</p>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  {cartItems.map(item => (
                    <div key={item._id} className="flex justify-between items-center">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-500 ml-2">x{item.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between font-bold text-lg mb-4">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>

                  {total >= restaurant.minOrderAmount ? (
                    <button
                      onClick={handlePlaceOrder}
                      className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600"
                    >
                      Place Order
                    </button>
                  ) : (
                    <p className="text-sm text-red-500 text-center">
                      Minimum order: ₹{restaurant.minOrderAmount}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetail;
