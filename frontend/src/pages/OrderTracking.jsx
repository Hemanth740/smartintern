import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await orderService.getOne(id);
      setOrder(response.data.data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    const steps = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
    return steps.indexOf(status);
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  const currentStep = getStatusStep(order.status);

  const statusLabels = {
    pending: 'Order Placed',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered'
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-2xl font-bold mb-6">Order #{order._id.slice(-8)}</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Order Status</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              order.status === 'cancelled'
                ? 'bg-red-100 text-red-700'
                : order.status === 'delivered'
                ? 'bg-green-100 text-green-700'
                : 'bg-blue-100 text-blue-700'
            }`}>
              {order.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          {order.status !== 'cancelled' && (
            <div className="relative">
              <div className="absolute top-5 left-5 right-5 h-1 bg-gray-200" />
              <div
                className="absolute top-5 left-5 h-1 bg-orange-500 transition-all duration-300"
                style={{ width: `${(currentStep / 5) * 90}%` }}
              />
              <div className="flex justify-between relative">
                {Object.keys(statusLabels).slice(0, -1).map((step, index) => (
                  <div key={step} className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                      index <= currentStep ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-500'
                    }`}>
                      {index < currentStep ? '✓' : index + 1}
                    </div>
                    <span className="text-xs mt-2 text-center hidden sm:block">{statusLabels[step]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Order Details</h2>

          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between">
                <span>{item.name} x{item.quantity}</span>
                <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>₹{order.deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax</span>
              <span>₹{order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>₹{order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Delivery Address</h2>
          <p className="text-gray-600">{order.deliveryAddress?.street}</p>
          <p className="text-gray-600">
            {order.deliveryAddress?.city}, {order.deliveryAddress?.state} {order.deliveryAddress?.zipCode}
          </p>
          {order.specialInstructions && (
            <p className="text-gray-500 mt-2 text-sm">Note: {order.specialInstructions}</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Restaurant</h2>
          <p className="font-medium">{order.restaurant?.name}</p>
          <p className="text-gray-600 text-sm">{order.restaurant?.address?.street}</p>
          <p className="text-gray-600 text-sm">{order.restaurant?.address?.city}</p>
        </div>

        <Link to="/" className="block text-center text-orange-500 mt-6 hover:underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default OrderTracking;
