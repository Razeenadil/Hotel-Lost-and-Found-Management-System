import React, { useEffect, useState } from 'react';
import './LandingPage.css';
import { ReactComponent as Logo } from './images/logo.svg';
import { useNavigate } from 'react-router';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import './AdminPage.css';

function AdminPage() {
  const [hotelList, setHotelList] = useState([]); // list of hotels
  const [filteredHotels, setFilteredHotels] = useState([]); // filtered hotels for search
  const [searchBar, setSearchBar] = useState(""); // search bar storage
  const [formOpen, setFormOpen] = useState(false);  // boolean for hotel form
  const [hotelName, setHotelName] = useState("");
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [authentication, setAuthentication] = useState(null);
  
  const navigate = useNavigate();

  // get the hotel names from the database
  useEffect(() => {
    fetch('http://localhost:8081/hotelname')
      .then(res => res.json())
      .then(data => {
        const hotelNames = data.map(hotel => hotel.hotelname);
        setHotelList(hotelNames);
        setFilteredHotels(hotelNames);
      })
      .catch(err => console.log(err));
  }, []);

  // Check admin authentication
  useEffect(() => {
    async function checkAdmin() {
      const auth_token = localStorage.getItem('auth_token');
      setAuthentication(auth_token);
      if (!auth_token) {
        navigate('/');
      }
      const response = await fetch('http://localhost:8081/checkadmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token: auth_token })
      });
      if (!response.ok) {
        navigate('/');
      }
    }
    checkAdmin();
  }, [navigate]);

  // Filter hotels based on search input
  useEffect(() => {
    setFilteredHotels(hotelList.filter((hotel) =>
      hotel.toLowerCase().includes(searchBar.toLowerCase())
    ));
  }, [searchBar, hotelList]);

  // Navigate to hotel page when a hotel is clicked
  const handleHotelClick = (hotel) => {
    navigate(`/hotelpage/${hotel}`);
  };

  // Convert image to Base64
  const toBase64 = file =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });

  // Submit hotel form
  const handleHotelSubmit = async () =>{
    const response = await fetch('http://localhost:8081/addhotel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_token: await localStorage.getItem('auth_token'),
        hotelname: hotelName,
        address: address,
        phone: phone,
        website: website,
        description: description,
        imageName: image.name,
        image: await toBase64(image)
      })
    });
    const new_hotels = [...hotelList, hotelName];
    setHotelList(new_hotels)
    const data = await response.json();
    
  };

  // Open add hotel form
  const handleAddHotel = () => {
    setFormOpen(true);
  };

  // NEW: Function to navigate to the Permissions page
  const handlePermissions = () => {
    navigate("/permissions");
  };

  // Handle form submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    setFormOpen(false); 
    navigate("/admin");
  };

  // Handle search bar input
  const handleSearchChange = (event) => {
    setSearchBar(event.target.value);
  };

  return (
    <div className="landing-page">
      <h1>Admin Page</h1>
      <Logo className="logo" />
      <button className="contact-button" onClick={handleAddHotel}>
        Add Hotel
      </button>
      <input
        type="text"
        placeholder="search..."
        className="search-input"
        value={searchBar}
        onChange={handleSearchChange}
      />

      <h2>Hotels</h2>
      <div className="card-container">
        <div className="horizontal-list">
          {filteredHotels.map((hotel, index) => (
            <button 
              key={index} 
              className="horizontal-list-button" 
              onClick={() => handleHotelClick(hotel)}
            >
              {hotel}
            </button>
          ))}
        </div>
      </div>
      
      {/* Updated button using handlePermissions to navigate internally */}
      <button className="contact-button" onClick={handlePermissions}>
        Permissions
      </button>
      
      {formOpen && (
        <div className="form-background">
          <div className="form-content">
            <h2>Add Hotel Form</h2>
            <form onSubmit={handleFormSubmit}>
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
              <label>Phone Number:</label>
              <PhoneInput
                placeholder="Enter phone number"
                value={phone}
                onChange={setPhone}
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
              <label>Hotel Image:</label>
              <input
                type="file"
                name="image"
                onChange={(event) => {
                  setImage(event.target.files[0]);
                }}
              />
              <div className="form-buttons-container">
                <button 
                  type="submit" 
                  className="form-buttons"
                  onClick={handleHotelSubmit}
                >
                  Submit
                </button>
                <button 
                  type="button" 
                  className="form-buttons" 
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
