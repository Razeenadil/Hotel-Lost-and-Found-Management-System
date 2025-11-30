import React, { useEffect, useState } from 'react';
import './LandingPage.css';
import { ReactComponent as Logo } from './images/logo.svg';
import { useNavigate } from 'react-router';
import { useUser } from './UserInfo'; 





function LandingPage() {
  const { user } = useUser(); // Get user info from context
  const [hotelList, setHotelList] = useState([]) //list of hotels
  const [filteredHotels, setFilteredHotels] = useState([]) //filtered hotels for search
  const [itemHistory, setItemHistory] = useState([]) //list of items
  const [searchBar, setSearchBar] = useState("") //search bar storage
  let navigate = useNavigate() //define navigator

  //get the hotel names from the database
  useEffect(() => {
    fetch('http://localhost:8081/hotelname')
    .then(res => res.json())
    .then(data => {
      const hotelNames = data.map(hotel => hotel.hotelname)
      setHotelList(hotelNames) //update state of hotelList
      setFilteredHotels(hotelNames) //update state of filteredHotels
    })
    .catch(err => console.log(err))
  }, []);
  //make sure the user is authenticated
  useEffect(() => {
    const auth_token = localStorage.getItem('auth_token');
    if (!auth_token) {
      navigate('/');
    }
  }, [navigate]);
  useEffect(() => {
    if (!user.email) return;
  
    fetch('http://localhost:8081/itemname', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: user.email })
    })
      .then(response => response.json())
      .then(data => {
        const itemNames = data.map(item => item.name); 
        setItemHistory(itemNames); // save list of item names
      })
      .catch(error => {
        console.error('Error fetching item history:', error);
      });
  }, [user.email]);


  const handleContactUs = () => { // Contact us function
    window.open("https://www.instagram.com/lj1_evan/", "_blank");
  };

  const handleSearchChange = (event) => { //handles searching
    setSearchBar(event.target.value)
  }

  const handleItemClick = (item) => {
    navigate(`/item/${item}` , { state: { isClaimed: true } });
  };

  
  const handleHotelClick = (hotel) => { // Navigate to the hotel page
    navigate(`/hotelpage/${hotel}`);
  };



  useEffect(() => { // Filter hotels based on search input
    setFilteredHotels(hotelList.filter((hotel) =>
      hotel.toLowerCase().includes(searchBar.toLowerCase())
    ));
  }, [searchBar]);

  return (
    <div className="landing-page">
      <h1>Main Landing Page</h1>
      <Logo className="logo" />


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
            <button key={index} className="horizontal-list-button" onClick={() => handleHotelClick(hotel)}>
              {hotel}
            </button>
          ))}
        </div>
      </div>

      <h2>Item History</h2>
      <div className="card-container">
        {itemHistory.length === 0 ? (
          <p className="no-history">No items in your history yet.</p>
        ) : (
        <div className="horizontal-list">
          {itemHistory.map((item, index) => (
            <button key={index} className="horizontal-list-button" onClick={() => handleItemClick(item)}>
              {item}
            </button>
          ))}
        </div>
        )}
      </div>

      <button className="contact-button" onClick={handleContactUs}>
        Contact Us
      </button>
    </div>
  );
}

export default LandingPage;
