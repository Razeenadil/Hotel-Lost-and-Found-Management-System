import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './ShippingPage.css';
import { useUser } from './UserInfo';

function ShippingPage() {
  const navigate = useNavigate();
  const { item } = useParams();
  const { user } = useUser(); // Get user info from context
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');


  // State for delivery option
  const [deliveryOption, setDeliveryOption] = useState('pickup');

  // Shipping address fields
  const [streetAddress, setStreetAddress] = useState('');

  // Billing address fields
  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');

  //pickup date and time
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [today, setToday] = useState('');

  //make sure the user is authenticated
  useEffect(() => {
    const auth_token = localStorage.getItem('auth_token');
    if (!auth_token) {
      navigate('/');
    }
  }, [navigate]);
  useEffect(() => {
    const now = new Date();

    // Get todays
    const dateStr = now.toISOString().split('T')[0];
    setToday(dateStr);
    setPickupDate(dateStr);

    // Add 15 minutes to current time
    now.setMinutes(now.getMinutes() + 15);
    const timeStr = now.toTimeString().split(':').slice(0, 2).join(':');
    setPickupTime(timeStr);
  }, []);

  const getCurrentTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 15); // Add 15 min
    return now.toTimeString().split(':').slice(0, 2).join(':');
  };

  const getFutureDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
  
    const formatDate = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, formatDate); 
  };

  // Radio button change
  const handleDeliveryChange = (event) => {
    setDeliveryOption(event.target.value);
    setError('');
    setSuccessMessage('');
  };

  // Checkbox toggle for billing address
  const handleBillingSameChange = () => {
    setBillingSame(!billingSame);
  };

  const handleDeliverNow = async () => {
    setError('');
    setSuccessMessage('');
  
    // Delivery validation
    if (deliveryOption === 'deliver') {
      if (streetAddress.trim() === '') {
        setError("Please fill out your shipping address completely.");
        return;
      }
      if (!billingSame && billingAddress.trim() === '') {
        setError("Please fill out your billing address or select 'Same as shipping address'.");
        return;
      }
  
      setSuccessMessage(`Estimated Delivery: ${getFutureDate()}`);
    }
  
    // Pickup validation
    if (deliveryOption === 'pickup') {
      if (!pickupDate || !pickupTime) {
        setError("Please select both a pickup date and time.");
        return;
      }
  
      if (pickupDate === today && pickupTime < getCurrentTime()) {
        setError("Please select a future time for pickup.");
        return;
      }
  
      setSuccessMessage(`Pickup Appointment booked for ${pickupDate} at ${pickupTime}`);
    }
  
    try {
      const response = await fetch('http://localhost:8081/lostForm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userEmail: user.email,
          name: item
        })
      });
  
      const data = await response.json();

  
      if (!response.ok) {
        setError(data.message || "Item not found or already claimed.");
        return;
      }
  
      console.log('Item claimed successfully:', data);
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Server error. Please try again later.');
    }
  };

  return (
    <div className="shipping-page">
      {/* Header */}
      <div className="shipping-header">
        <h1>Shipping Page</h1>
      </div>

      {/* Delivery option: side-by-side radio buttons */}
      <div className="delivery-toggle">
      <button
        className={`toggle-btn ${deliveryOption === 'pickup' ? 'active' : ''}`}
        onClick={() => handleDeliveryChange({ target: { value: 'pickup' } })}
      >
        Pick up at the Hotel
      </button>
      <button
        className={`toggle-btn ${deliveryOption === 'deliver' ? 'active' : ''}`}
        onClick={() => handleDeliveryChange({ target: { value: 'deliver' } })}
      >
        Deliver to my Address
      </button>
    </div>

      {deliveryOption === 'deliver' && (
        <div>
          <div className="shipping-address address-card">
            <h2>Shipping Address</h2>
            <label>
              Email:
              <input
                type="email"
                value={user.email}
                readOnly
              />
            </label>
            <label>
              Street Address:
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Enter street address"
              />
            </label>
          </div>

          <div className="billing-address address-card">
            <h2>Billing Address</h2>
            <div className="billing-toggle">
              <button
                className={`toggle-btn ${billingSame ? 'active' : ''}`}
                onClick={handleBillingSameChange}
                type="button"
              >
                Same as shipping address
              </button>
            </div>
            {!billingSame && (
              <label>
                Street Address:
                <input
                  type="text"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  placeholder="Enter billing address"
                />
              </label>
            )}
          </div>
        </div>
      )}

      {deliveryOption === 'pickup' && (
        <div className="pickup-info address-card">
          <h2>Pickup Appointment</h2>
          <label>
            Email:
            <input
              type="email"
              value={user.email}
              readOnly
            />
          </label>
          <label>
            Select Date:
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              min={today}
            />
          </label>
          <label>
            Select Time:
            <input
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              min={pickupDate === today ? getCurrentTime() : undefined}
            />
          </label>
        </div>
      )}



      {/* Footer: estimated delivery + deliver now */}
      <div className="delivery-footer">
        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}
        <button className="deliver-now-button" onClick={handleDeliverNow}>
          {deliveryOption === 'deliver' ? 'Deliver Now' : 'Schedule Pickup'}
        </button>
      </div>
    </div>
  );
}

export default ShippingPage;
