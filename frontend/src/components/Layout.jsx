import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children, title }) => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    const links = {
      admin: '/admin-dashboard',
      restaurant_owner: '/restaurant-dashboard',
      customer: '/customer-dashboard'
    };
    return links[user.role] || '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-orange-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold">SB Foods</Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link to="/" className="hover:text-orange-200 transition-colors">Home</Link>

              {user ? (
                <>
                  <Link to={getDashboardLink()} className="hover:text-orange-200 transition-colors">
                    {user.role === 'admin' ? 'Admin' : user.role === 'restaurant_owner' ? 'My Restaurant' : 'Dashboard'}
                  </Link>
                  <span className="text-orange-200">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="bg-orange-600 px-4 py-2 rounded hover:bg-orange-700 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hover:text-orange-200 transition-colors">Login</Link>
                  <Link
                    to="/register"
                    className="bg-white text-orange-500 px-4 py-2 rounded hover:bg-orange-100 transition-colors"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {title && (
        <div className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2024 SB Foods. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
