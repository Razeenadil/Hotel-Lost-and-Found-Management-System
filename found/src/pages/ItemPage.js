import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import './ItemPage.css';
import { useUser } from './UserInfo';

function ItemPage() {
  const { item } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromManager = location.state?.fromManager || false;
  const isClaimed = location.state?.isClaimed || false;
  const { user } = useUser();
  const [status, setStatus] = useState('');
  const [itemID, setID] = useState('');
  const [userEmail, setUserEmail] = useState(null);



  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [originalName, setOriginalName] = useState('');
  const [newImage, setNewImage] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8081/item/${item}`)
      .then(res => {
        if (!res.ok) throw new Error('Item not found');
        return res.json();
      })
      .then(data => {
        setItemName(data.name);
        setDescription(data.description);
        setImage(data.image);
        setHotelName(data.hotel);
        setStatus(data.status);
        setID(data.itemID);
        setUserEmail(data.userEmail);
      })
      .catch(err => {
        console.error('Fetch error:', err);
        setError(err.message);
      });
  }, [item]);
  

  useEffect(() => {
    async function checkAdmin() {
      const auth_token = localStorage.getItem('auth_token');
      if (!auth_token) {
        navigate('/');
      }
      const response = await fetch('http://localhost:8081/checkadmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token: auth_token })
      });
      if (response.ok) {
        setIsAdmin(true);
      }
    }
    checkAdmin();
  }, [navigate]);


  useEffect(() => {
    const auth_token = localStorage.getItem('auth_token');
    if (!auth_token) {
      navigate('/');
    }
  }, [navigate]);

  const handleConfirmClick = () => {
    navigate(`/shipping/${item}`);
  };

  const toggleClaimStatus = async () => {
    if (!userEmail || userEmail.trim() === '') {
      alert("Item has not been claimed by customer yet. Cannot update claim status.");
      return;
    }

    const newStatus = status === 'claimed' ? 'unclaimed' : 'claimed';
  
    const response = await fetch('http://localhost:8081/updatestatus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemID: itemID, status: newStatus })
    });
  
    const result = await response.json();
    if (response.ok && result.success) {
      setStatus(newStatus);
    } else {
      alert(result.message || "Failed to update status.");
    }
  };

  const handleEdit = () => {
    setEditMode(true);
    setOriginalName(itemName);
  };

  const toBase64 = file =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
    });

  const handleDelete = async () => {
    const confirmed = window.confirm("Are you sure you want to delete this item?");
    if (!confirmed) return;

    const response = await fetch('http://localhost:8081/deleteitem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: itemName, hotel: hotelName })
    });
    const result = await response.json();
    if (response.ok && result.success) {
      alert("Item deleted successfully!");
      navigate('/manager');
    } else {
      alert(result.message || "Delete failed.");
    }
  };

  const handleUpdate = async () => {
    let base64Image = null;
    if (newImage) {
      base64Image = await toBase64(newImage);
    }
    const response = await fetch('http://localhost:8081/edititem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originalName,
        userEmail: user.email,
        name: itemName,
        description,
        imageName: newImage ? newImage.name : null,
        image: base64Image,
        hotel: hotelName
      })
    });
    const result = await response.json();
    if (response.ok && result.success) {
      alert("Item updated successfully!");
      setOriginalName(itemName);
      setEditMode(false);
    } else {
      alert(result.message || "Update failed.");
    }
  };

  return (
    <div className="item-page">
      {error ? (
        <p className="error">{error}</p>
      ) : (
        <>
          <h1 className="item-page-title">Lost Item Page</h1>
          {fromManager && !editMode && (
            <div className="control-buttons">
              <button className="contact-button" onClick={handleEdit}>Edit</button>
              <button className="contact-button" onClick={handleDelete}>Delete</button>
              <button className="contact-button" onClick={toggleClaimStatus}>
                {status === 'claimed' ? 'Unclaim' : 'Claim'}
              </button>
            </div>
          )}



          {editMode && (
            <div className="form-content">
              <h2>Edit Lost Item</h2>
              <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
                <label>Item Name:</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />

                <label>Description:</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />

                <label>Upload New Image (optional):</label>
                <input
                  type="file"
                  onChange={(e) => setNewImage(e.target.files[0])}
                />

                <div className="form-buttons-container">
                  <button type="submit" className="form-buttons">Update</button>
                  <button
                    type="button"
                    className="form-buttons"
                    onClick={() => {
                      setEditMode(false);
                      setItemName(originalName);
                      fetch(`http://localhost:8081/item/${item}`)
                        .then(res => res.json())
                        .then(data => {
                          setDescription(data.description);
                          setHotelName(data.hotel);
                          setImage(data.image);
                        });
                      setNewImage(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}




          {image && (
            <img
              className="item-image"
              src={`http://localhost:8081/${image}`}
              alt={itemName}
            />
          )}
          <p className="item-description">
            <strong>{itemName}</strong> found at <em>{hotelName}</em>
            <br />
            {description}
          </p>
          {!fromManager && !isClaimed &&(
            <button className="confirm-button" onClick={handleConfirmClick}>
              This is mine! Confirm
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default ItemPage;
