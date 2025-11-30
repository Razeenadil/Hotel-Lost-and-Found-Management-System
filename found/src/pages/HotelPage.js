import React, { useEffect, useState } from 'react';
import './hotelPage.css';
import { useParams, useNavigate } from 'react-router';

function HotelPage() {
  let { hotel } = useParams();
  let navigate = useNavigate();
  const [admin, setAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [hotelId, setHotelId] = useState(null);
  const [originalHotel, setOriginalHotel] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [originalAddress, setOriginalAddress] = useState('');
  const [address, setAddress] = useState('');
  const [originalPhone, setOriginalPhone] = useState('');
  const [phone, setPhone] = useState('');
  const [originalWebsite, setOriginalWebsite] = useState('');
  const [website, setWebsite] = useState('');
  const [originalDescription, setOriginalDescription] = useState('');
  const [description, setDescription] = useState('');
  const [originalImage, setOriginalImage] = useState('');
  const [image, setImage] = useState('');
  const [newImage, setNewImage] = useState(null);

  const [items, setItems] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('')
  const authToken = localStorage.getItem('authToken');

  useEffect(() => {
    fetch(`http://localhost:8081/hotelinfo/${hotel}`)
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          setHotelId(data[0].id);
          setOriginalHotel(data[0].hotelname);
          setHotelName(data[0].hotelname);
          setOriginalAddress(data[0].address);
          setAddress(data[0].address);
          setOriginalPhone(data[0].phone);
          setPhone(data[0].phone);
          setOriginalWebsite(data[0].website);
          setWebsite(data[0].website);
          setOriginalDescription(data[0].description);
          setDescription(data[0].description);
          setOriginalImage(data[0].image);
          setImage(data[0].image);
        }
      })
      .catch(err => console.log(err));
  }, [hotel]);

  useEffect(() => {
    async function checkAdmin() {
      const auth_token = localStorage.getItem('auth_token');
      if (!auth_token) navigate('/');
      const response = await fetch('http://localhost:8081/checkadmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token: auth_token })
      });
      if (response.ok) setAdmin(true);
    }
    checkAdmin();
  }, [navigate]);

  useEffect(() => {
    fetch(`http://localhost:8081/itemInventory/hotel/${hotel}`)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.log(err));
  }, [hotel]);

  const handleItemClick = (itemName) => {
    navigate(`/item/${itemName}`);
  };

  const toBase64 = file =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
    });

  const submitUpdate = async () => {
    if (!hotelId) return alert("Hotel ID not loaded yet.");

    let base64Image = null;
    if (newImage) {
      base64Image = await toBase64(newImage);
    }

    const response = await fetch("http://localhost:8081/edithotel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: hotelId,
        hotelname: hotelName,
        address,
        phone,
        website,
        description,
        image: base64Image
      })
    });

    const result = await response.json();
    if (response.ok && result.success) {
      setEditMode(false);
      setNewImage(null);
      navigate('/admin')
      window.location.reload();
      
    } else {
      navigate('/admin')
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this hotel?")) return;

    const response = await fetch('http://localhost:8081/deletehotel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ hotelname: originalHotel })
    });

    const result = await response.json();
    if (response.ok && result.success) {
      alert("Hotel deleted successfully!");
      navigate('/admin');
    } else {
      alert(result.message || "Delete failed.");
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setHotelName(originalHotel);
    setAddress(originalAddress);
    setPhone(originalPhone);
    setWebsite(originalWebsite);
    setDescription(originalDescription);
    setImage(originalImage);
    setNewImage(null);  // Clear the new image if the user cancels
  };

  return (
    <div className="hotel-page">
      <h1>{hotelName}</h1>

      {admin && !editMode && (
        <div className="control-buttons">
          <button className="contact-button" onClick={() => setEditMode(true)}>Edit</button>
          <button className="contact-button" onClick={handleDelete}>Delete</button>
        </div>
      )}

      {editMode && (
        <div className="form-content">
          <h2>Edit Hotel Details</h2>
          <form onSubmit={(e) => { e.preventDefault(); submitUpdate(); }}>
            <label>Hotel Name:</label>
            <input
              type="text"
              value={hotelName}
              onChange={(e) => setHotelName(e.target.value)}
              required
            />

            <label>Address:</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />

            <label>Phone:</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <label>Website:</label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              required
            />

            <label>Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <label>New Image (optional):</label>
            <input
              type="file"
              onChange={(e) => setNewImage(e.target.files[0])}
            />

            <div className="form-buttons-container">
              <button type="submit" className="form-buttons">Update</button>
              <button type="button" className="form-buttons" onClick={handleCancel}>Cancel</button>
            </div>
          </form>
        </div>
      )}


      {!editMode && (
        <>
          <img className="hotel" src={`http://localhost:8081/${image}`} alt="Hotel" />
          <h1 className="description">Description</h1>
          <p>{description}</p>
          <p>Address: {address}</p>
          <p>Phone Number: {phone}</p>
          <p>Website: <a href={website}>{website}</a></p>
        </>
      )}

      {!admin && (
        <div>
        
        <div className="inventory-header">
          <h2>Lost Items Inventory</h2>
        </div>

        

        {items.length === 0 && (
          <div className="no-items">
            <p>No items currently found for this hotel.</p>
          </div>
        
         
          
          
        )}
        {items.length > 0 && (
          <div className={`inventory-grid ${items.length === 1 ? 'single-item-flex' : ''}`}>
            {items.map((item) => (
              <div key={item.itemID} className="item-card">
                <img src={`http://localhost:8081/${item.image}`} alt={item.name} className="item-image" />
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <button className="claim-button" onClick={() => handleItemClick(item.name)}>Claim Item</button>
              </div>
            ))}
          </div>
        )}
        </div>
      )}

      




    </div>
  );
}

export default HotelPage;
