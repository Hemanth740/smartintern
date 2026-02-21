import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { adminService } from '../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, pendingRestaurants] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers({ limit: 10 }),
        adminService.getPendingRestaurants()
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setRestaurants(pendingRestaurants.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      await adminService.updateUser(userId, { isActive: !currentStatus });
      fetchData();
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const approveRestaurant = async (restaurantId) => {
    try {
      await adminService.approveRestaurant(restaurantId);
      fetchData();
    } catch (error) {
      console.error('Failed to approve restaurant:', error);
    }
  };

  const toggleRestaurantStatus = async (restaurantId, currentStatus) => {
    try {
      await adminService.toggleRestaurantStatus(restaurantId);
      fetchData();
    } catch (error) {
      console.error('Failed to toggle restaurant:', error);
    }
  };

  if (loading) {
    return <Layout><div className="text-center py-12">Loading...</div></Layout>;
  }

  return (
    <Layout title="Admin Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-600">Total Users</h3>
          <p className="text-3xl font-bold text-orange-500 mt-2">{stats?.users || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-600">Total Restaurants</h3>
          <p className="text-3xl font-bold text-blue-500 mt-2">{stats?.restaurants || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-600">Total Orders</h3>
          <p className="text-3xl font-bold text-green-500 mt-2">{stats?.orders || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-600">Pending Approvals</h3>
          <p className="text-3xl font-bold text-yellow-500 mt-2">{stats?.pendingRestaurants || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Revenue Overview</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Revenue</span>
              <span className="font-bold text-green-500">₹{stats?.totalRevenue?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Completed Orders</span>
              <span className="font-bold">{stats?.completedOrders || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pending Orders</span>
              <span className="font-bold text-yellow-500">{stats?.pendingOrders || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
          <div className="space-y-3">
            {users.slice(0, 5).map(user => (
              <div key={user._id} className="flex justify-between items-center">
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.role}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b flex gap-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`font-medium ${activeTab === 'pending' ? 'text-orange-500' : 'text-gray-500'}`}
          >
            Pending Restaurants ({restaurants.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`font-medium ${activeTab === 'all' ? 'text-orange-500' : 'text-gray-500'}`}
          >
            All Restaurants
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`font-medium ${activeTab === 'users' ? 'text-orange-500' : 'text-gray-500'}`}
          >
            Manage Users
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'pending' && (
            restaurants.length === 0 ? (
              <p className="text-center text-gray-500">No pending restaurants</p>
            ) : (
              <div className="divide-y">
                {restaurants.map(restaurant => (
                  <div key={restaurant._id} className="py-4 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold">{restaurant.name}</h4>
                      <p className="text-sm text-gray-500">{restaurant.cuisine} - {restaurant.address?.city}</p>
                      <p className="text-sm">{restaurant.owner?.name} ({restaurant.owner?.email})</p>
                    </div>
                    <button
                      onClick={() => approveRestaurant(restaurant._id)}
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'all' && (
            <div className="divide-y">
              {restaurants.map(restaurant => (
                <div key={restaurant._id} className="py-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{restaurant.name}</h4>
                    <p className="text-sm text-gray-500">{restaurant.cuisine}</p>
                    <p className={`text-sm ${restaurant.isApproved ? 'text-green-600' : 'text-yellow-600'}`}>
                      {restaurant.isApproved ? 'Approved' : 'Pending'}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleRestaurantStatus(restaurant._id, restaurant.isActive)}
                    className={`px-4 py-2 rounded ${restaurant.isActive ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}
                  >
                    {restaurant.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="divide-y">
              {users.map(user => (
                <div key={user._id} className="py-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{user.name}</h4>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <p className="text-sm capitalize">{user.role.replace('_', ' ')}</p>
                  </div>
                  <button
                    onClick={() => toggleUserStatus(user._id, user.isActive)}
                    className={`px-4 py-2 rounded ${user.isActive ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
