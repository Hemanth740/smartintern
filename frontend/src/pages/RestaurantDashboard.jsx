import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api, { uploadImage, uploadMenuItemImage } from '../services/api';
import { orderService } from '../services/orderService';
import { restaurantService } from '../services/restaurantService';
import { menuService } from '../services/menuService';

const RestaurantDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [showRestaurantForm, setShowRestaurantForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [menuForm, setMenuForm] = useState({
    name: '', description: '', price: '', category: 'main_course', isVegetarian: false, isVegan: false, isGlutenFree: false, image: '', preparationTime: '15-20 min'
  });
  const [restaurantForm, setRestaurantForm] = useState({
    name: '', description: '', cuisine: 'other', phone: '', email: '', deliveryTime: '30-45 min', minOrderAmount: 0, deliveryFee: 0,
    address: { street: '', city: '', state: '', zipCode: '' }
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingMenuImage, setUploadingMenuImage] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const userResponse = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ₹{token}` }
      });

      const userData = userResponse.data.data;
      const myRestaurant = userData.restaurant;

      setRestaurant(myRestaurant || null);

      if (myRestaurant) {
        localStorage.setItem('userId', userData.user?.id || userData.user?._id || userData.id || userData._id);
        localStorage.setItem('restaurantId', myRestaurant._id);

        const [ordersRes, menuRes] = await Promise.all([
          orderService.getRestaurantOrders(),
          menuService.getAll({ restaurant: myRestaurant._id })
        ]);

        setOrders(ordersRes.data.data || []);
        setMenuItems(menuRes.data.data || []);

        setRestaurantForm({
          name: myRestaurant.name || '',
          description: myRestaurant.description || '',
          cuisine: myRestaurant.cuisine || 'other',
          phone: myRestaurant.phone || '',
          email: myRestaurant.email || '',
          deliveryTime: myRestaurant.deliveryTime || '30-45 min',
          minOrderAmount: myRestaurant.minOrderAmount || 0,
          deliveryFee: myRestaurant.deliveryFee || 0,
          address: myRestaurant.address || { street: '', city: '', state: '', zipCode: '' }
        });
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userId');
        localStorage.removeItem('restaurantId');
      }
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...menuForm,
        price: parseFloat(menuForm.price),
        image: menuForm.image || 'https://via.placeholder.com/200x200?text=Food+Item',
        restaurantId: restaurant._id
      };
      await menuService.create(restaurant._id, data);
      showToast('Menu item added successfully');
      closeMenuForm();
      fetchData();
    } catch (error) {
      console.error('Error adding menu item:', error);
      showToast(error.response?.data?.message || 'Failed to add menu item', 'error');
    }
  };

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...menuForm,
        price: parseFloat(menuForm.price),
        image: menuForm.image || 'https://via.placeholder.com/200x200?text=Food+Item'
      };
      await menuService.update(editingItem._id, data);
      showToast('Menu item updated successfully');
      closeMenuForm();
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update menu item', 'error');
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await menuService.delete(itemId);
      showToast('Menu item deleted');
      fetchData();
    } catch (error) {
      showToast('Failed to delete menu item', 'error');
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    try {
      await restaurantService.create(restaurantForm);
      showToast('Restaurant created successfully');
      setShowRestaurantForm(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create restaurant', 'error');
    }
  };

  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    try {
      await restaurantService.update(restaurant._id, restaurantForm);
      showToast('Restaurant profile updated');
      setShowRestaurantForm(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update restaurant', 'error');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      await uploadImage(restaurant._id, file);
      showToast('Image uploaded successfully');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to upload image', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleBuildingImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      await uploadImage(restaurant._id, file, 'building');
      showToast('Building image uploaded successfully');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to upload building image', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleMenuImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!editingItem) {
      showToast('Please save the menu item first, then upload image', 'error');
      return;
    }

    setUploadingMenuImage(true);
    try {
      const response = await uploadMenuItemImage(editingItem._id, file);
      setMenuForm({ ...menuForm, image: response.data.image });
      showToast('Menu image uploaded successfully');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to upload image', 'error');
    } finally {
      setUploadingMenuImage(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderService.updateStatus(orderId, status);
      showToast(`Order status updated to ₹{status}`);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update order', 'error');
    }
  };

  const closeMenuForm = () => {
    setShowMenuForm(false);
    setEditingItem(null);
    setMenuForm({
      name: '', description: '', price: '', category: 'main_course', isVegetarian: false, isVegan: false, isGlutenFree: false, image: '', preparationTime: '15-20 min'
    });
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    setMenuForm({
      name: item.name || '',
      description: item.description || '',
      price: item.price?.toString() || '',
      category: item.category || 'main_course',
      isVegetarian: item.isVegetarian || false,
      isVegan: item.isVegan || false,
      isGlutenFree: item.isGlutenFree || false,
      image: item.image || '',
      preparationTime: item.preparationTime || '15-20 min'
    });
    setShowMenuForm(true);
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => ['confirmed', 'preparing'].includes(o.status));
  const readyOrders = orders.filter(o => ['ready', 'out_for_delivery'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const categoryIcons = {
    appetizer: '🥗',
    main_course: '🍽️',
    side_dish: '🍟',
    dessert: '🍰',
    beverage: '🥤',
    breakfast: '🍳',
    lunch: '🥪',
    dinner: '🍲'
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </Layout>
    );
  }

  if (!restaurant) {
    return (
      <Layout title="Restaurant Dashboard">
        {toast.show && (
          <div className={`fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ₹{toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
            {toast.message}
          </div>
        )}
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🍽️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Restaurant Found</h2>
          <p className="text-gray-600 mb-6">You need to create a restaurant profile to get started.</p>
          <button
            onClick={() => setShowRestaurantForm(true)}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600"
          >
            Create Restaurant
          </button>
        </div>

        {showRestaurantForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <h3 className="text-xl font-bold">Create Restaurant</h3>
              </div>
              <form onSubmit={handleCreateRestaurant} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
                    <input
                      type="text"
                      value={restaurantForm.name}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cuisine Type</label>
                    <select
                      value={restaurantForm.cuisine}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisine: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="italian">Italian</option>
                      <option value="chinese">Chinese</option>
                      <option value="indian">Indian</option>
                      <option value="mexican">Mexican</option>
                      <option value="american">American</option>
                      <option value="thai">Thai</option>
                      <option value="japanese">Japanese</option>
                      <option value="korean">Korean</option>
                      <option value="mediterranean">Mediterranean</option>
                      <option value="fast_food">Fast Food</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={restaurantForm.description}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={restaurantForm.phone}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={restaurantForm.email}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={restaurantForm.address.street}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, street: e.target.value } })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      value={restaurantForm.address.city}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, city: e.target.value } })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                    <input
                      type="text"
                      value={restaurantForm.address.state}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, state: e.target.value } })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                    <input
                      type="text"
                      value={restaurantForm.address.zipCode}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, zipCode: e.target.value } })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time</label>
                    <input
                      type="text"
                      value={restaurantForm.deliveryTime}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, deliveryTime: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Order (₹)</label>
                    <input
                      type="number"
                      value={restaurantForm.minOrderAmount}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, minOrderAmount: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      value={restaurantForm.deliveryFee}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, deliveryFee: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-4 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowRestaurantForm(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600"
                  >
                    Create Restaurant
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Layout>
    );
  }

  return (
    <Layout title={restaurant?.name || 'Restaurant Dashboard'}>
      {toast.show && (
        <div className={`fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ₹{toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
          {toast.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-3xl font-bold text-orange-500">{orders.length}</p>
            </div>
            <span className="text-3xl">📦</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-3xl font-bold text-yellow-500">{pendingOrders.length}</p>
            </div>
            <span className="text-3xl">⏳</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-3xl font-bold text-green-500">{completedOrders.length}</p>
            </div>
            <span className="text-3xl">✅</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Revenue</p>
              <p className="text-3xl font-bold text-blue-500">₹{totalRevenue.toFixed(2)}</p>
            </div>
            <span className="text-3xl">💰</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b flex flex-wrap gap-4 justify-between items-center">
          <div className="flex gap-4">
            {['dashboard', 'orders', 'menu', 'profile'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium capitalize ₹{
                  activeTab === tab
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          {activeTab === 'menu' && (
            <button
              onClick={() => setShowMenuForm(true)}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <span>+</span> Add Item
            </button>
          )}
        </div>

        <div className="p-6">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Recent Orders</h3>
                {orders.slice(0, 5).map(order => (
                  <div key={order._id} className="p-4 border rounded-lg mb-3 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">Order #{order._id.slice(-8)}</p>
                        <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ₹{
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'preparing' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'ready' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {order.status}
                        </span>
                        <p className="font-bold mt-1">₹{order.total?.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Popular Items</h3>
                {menuItems.slice(0, 5).map(item => (
                  <div key={item._id} className="p-4 border rounded-lg mb-3 hover:bg-gray-50 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{categoryIcons[item.category] || '🍴'}</span>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.category}</p>
                      </div>
                    </div>
                    <span className="font-bold text-orange-500">₹{item.price?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No orders yet</div>
              ) : (
                orders.map(order => (
                  <div key={order._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <div>
                        <h4 className="font-semibold text-lg">Order #{order._id.slice(-8)}</h4>
                        <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                        <p className="text-sm mt-1">
                          <span className="font-medium">Customer:</span> {order.customer?.name} | {order.customer?.phone}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Address:</span> {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ₹{
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'preparing' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'ready' ? 'bg-green-100 text-green-700' :
                          order.status === 'out_for_delivery' ? 'bg-indigo-100 text-indigo-700' :
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                        <p className="text-2xl font-bold text-orange-500 mt-2">₹{order.total?.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="border-t pt-4 mb-4">
                      <h5 className="font-medium mb-2">Items:</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {order.items?.map((item, i) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span>{item.name} x{item.quantity}</span>
                            <span className="text-gray-500">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order._id, 'confirmed')}
                            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                          >
                            Accept Order
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order._id, 'cancelled')}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {order.status === 'confirmed' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'preparing')}
                          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'ready')}
                          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                        >
                          Mark Ready
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'out_for_delivery')}
                          className="bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600"
                        >
                          Out for Delivery
                        </button>
                      )}
                      {order.status === 'out_for_delivery' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'delivered')}
                          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                        >
                          Mark as Delivered
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'menu' && (
            <div>
              {menuItems.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-6xl mb-4">🍽️</p>
                  <p>No menu items yet. Add your first item!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {menuItems.map(item => (
                    <div key={item._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                      <img
                        src={item.image || 'https://via.placeholder.com/300x200?text=Food'}
                        alt={item.name}
                        className="w-full h-40 object-cover"
                      />
                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-lg">{item.name}</h4>
                          <span className="text-xl font-bold text-orange-500">₹{item.price?.toFixed(2)}</span>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">{categoryIcons[item.category]} {item.category}</p>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.isVegetarian && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Veg</span>}
                          {item.isVegan && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">Non-Veg</span>}
                          {item.isGlutenFree && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Protein</span>}
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t">
                          <span className={`text-sm ₹{item.isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                            {item.isAvailable ? '✓ Available' : '✗ Unavailable'}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEditForm(item)}
                              className="text-blue-500 hover:text-blue-700 text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteMenuItem(item._id)}
                              className="text-red-500 hover:text-red-700 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-2xl">
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Restaurant Image</h3>
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={restaurant.image || 'https://via.placeholder.com/200x200?text=Restaurant'}
                    alt={restaurant.name}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <div>
                    <label className="block">
                      <span className="sr-only">Choose photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                    </label>
                    {uploadingImage && <p className="text-sm text-gray-500 mt-2">Uploading...</p>}
                    <p className="text-sm text-gray-500 mt-2">JPG, PNG, GIF up to 5MB</p>
                  </div>
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Building Image</h3>
                <div className="flex items-center gap-4">
                  <img
                    src={restaurant.buildingImage || 'https://via.placeholder.com/200x200?text=Building'}
                    alt="Building"
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <div>
                    <label className="block">
                      <span className="sr-only">Choose photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBuildingImageUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                    </label>
                    {uploadingImage && <p className="text-sm text-gray-500 mt-2">Uploading...</p>}
                    <p className="text-sm text-gray-500 mt-2">Show customers what your restaurant looks like</p>
                  </div>
                </div>
              </div>
              <form onSubmit={handleUpdateRestaurant} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    value={restaurantForm.name}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cuisine</label>
                  <select
                    value={restaurantForm.cuisine}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisine: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="italian">Italian</option>
                    <option value="chinese">Chinese</option>
                    <option value="indian">Indian</option>
                    <option value="mexican">Mexican</option>
                    <option value="american">American</option>
                    <option value="thai">Thai</option>
                    <option value="japanese">Japanese</option>
                    <option value="korean">Korean</option>
                    <option value="mediterranean">Mediterranean</option>
                    <option value="fast_food">Fast Food</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={restaurantForm.description}
                  onChange={(e) => setRestaurantForm({ ...restaurantForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={restaurantForm.phone}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={restaurantForm.email}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time</label>
                  <input
                    type="text"
                    value={restaurantForm.deliveryTime}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, deliveryTime: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={restaurantForm.minOrderAmount}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, minOrderAmount: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={restaurantForm.deliveryFee}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, deliveryFee: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
                <input
                  type="text"
                  value={restaurantForm.address.street}
                  onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, street: e.target.value } })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={restaurantForm.address.city}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, city: e.target.value } })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    value={restaurantForm.address.state}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, state: e.target.value } })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                  <input
                    type="text"
                    value={restaurantForm.address.zipCode}
                    onChange={(e) => setRestaurantForm({ ...restaurantForm, address: { ...restaurantForm.address, zipCode: e.target.value } })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600"
              >
                Save Changes
              </button>
            </form>
            </div>
          )}
        </div>
      </div>

      {showMenuForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              <button onClick={closeMenuForm} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
            </div>
            <form onSubmit={editingItem ? handleUpdateMenuItem : handleAddMenuItem} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="appetizer">Appetizer</option>
                    <option value="main_course">Main Course</option>
                    <option value="side_dish">Side Dish</option>
                    <option value="dessert">Dessert</option>
                    <option value="beverage">Beverage</option>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="special">Special</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                <div className="flex items-center gap-4 mb-2">
                  {menuForm.image && (
                    <img
                      src={menuForm.image}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded"
                    />
                  )}
                  <label className="block">
                    <span className="sr-only">Choose photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMenuImageUpload}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                    />
                  </label>
                  {uploadingMenuImage && <span className="text-sm text-gray-500">Uploading...</span>}
                </div>
                <input
                  type="url"
                  value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                  placeholder="Or enter image URL..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preparation Time</label>
                <input
                  type="text"
                  value={menuForm.preparationTime}
                  onChange={(e) => setMenuForm({ ...menuForm, preparationTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={menuForm.isVegetarian}
                      onChange={(e) => setMenuForm({ ...menuForm, isVegetarian: e.target.checked })}
                    />
                    <span className="text-sm">Veg</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={menuForm.isVegan}
                      onChange={(e) => setMenuForm({ ...menuForm, isVegan: e.target.checked })}
                    />
                    <span className="text-sm">Non-Veg</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={menuForm.isGlutenFree}
                      onChange={(e) => setMenuForm({ ...menuForm, isGlutenFree: e.target.checked })}
                    />
                    <span className="text-sm">Protein</span>
                  </label>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeMenuForm}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600"
                >
                  {editingItem ? 'Update' : 'Add'} Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default RestaurantDashboard;
