import React, { useState, useEffect } from 'react';
import './LandingPage.css';
import './ManagerPage.css';
import { ReactComponent as Logo } from './images/logo.svg';
import { useNavigate } from 'react-router-dom';
import { useUser } from './UserInfo';

function ManagerPage() {
    const navigate = useNavigate();
    const { user, setUser } = useUser();

    const [hotelName, setHotelName] = useState("");
    const [items, setItems] = useState([]);
    const [filteredItems, setFilteredItems] = useState([]);
    const [searchBar, setSearchBar] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [itemName, setItemName] = useState("");
    const [itemDescription, setItemDescription] = useState("");
    const [image, setImage] = useState(null);

    // Restore auth state from localStorage on initial load
    useEffect(() => {
        const storedEmail = localStorage.getItem('user_email');
        const storedToken = localStorage.getItem('auth_token');
        
        if (storedEmail && storedToken && !user.email) {
            setUser({ email: storedEmail, auth_token: storedToken });
        }
    }, []);

    // Get hotel name for this manager
    useEffect(() => {
        async function fetchHotel() {
            const emailToUse = user.email || localStorage.getItem('user_email');
            if (!emailToUse) return;

            const response = await fetch('http://localhost:8081/managerinfo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailToUse })
            });
            const data = await response.json();
            if (data.hotelname) {
                setHotelName(data.hotelname);
            }
        }
        fetchHotel();
    }, [user.email]);

    // Fetch items belonging to this manager's hotel
    useEffect(() => {
        async function fetchItems() {
            const emailToUse = user.email || localStorage.getItem('user_email');
            if (!emailToUse) return;

            const response = await fetch('http://localhost:8081/manageritems', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailToUse })
            });
            const data = await response.json();
            if (data.items) {
                setItems(data.items);
                setFilteredItems(data.items);
            }
        }
        fetchItems();
    }, [user.email]);

    const handleSearchChange = (event) => {
        setSearchBar(event.target.value);
        setFilteredItems(
            items.filter(item => 
                item.name.toLowerCase().includes(event.target.value.toLowerCase())
            )
        );
    };

    const handleAddItemClick = () => setFormOpen(true);
    const handleCloseModal = () => {
        setFormOpen(false);
        setItemName("");
        setItemDescription("");
        setImage(null);
    };

    const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
    });

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleItemSubmit();
    };

    const handleItemSubmit = async () => {
        const base64Image = image ? await toBase64(image) : null;
        const emailToUse = user.email || localStorage.getItem('user_email');
        
        const response = await fetch('http://localhost:8081/additem', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userEmail: emailToUse,
                name: itemName,
                description: itemDescription,
                imageName: image?.name,
                image: base64Image,
                hotel: hotelName
            })
        });
        
        const result = await response.json();
        if (response.ok && result.success) {
            const newItem = { 
                name: itemName, 
                description: itemDescription,
                hotel: hotelName
            };
            setItems(prev => [...prev, newItem]);
            setFilteredItems(prev => [...prev, newItem]);
            handleCloseModal();
        } else {
            alert(result.message || 'Failed to add item.');
        }
    };

    const handleItemClick = (itemName) => {
        navigate(`/item/${itemName}`, { state: { fromManager: true } });
    };
      
    return (
        <div className="landing-page">
            <h1>Hotel Manager</h1>
            <Logo className='logo'/>
            <p><strong>Hotel:</strong> {hotelName || 'Loading...'}</p>
            <button className="contact-button" onClick={handleAddItemClick}>Add Item</button>

            <input
                type="text"
                placeholder="search..."
                className="search-input"
                value={searchBar}
                onChange={handleSearchChange}
            />

            <h2>Items</h2>
            <div className="card-container">
                <div className="horizontal-list">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item, index) => (
                            <button 
                                key={index} 
                                className="horizontal-list-button" 
                                onClick={() => handleItemClick(item.name)}
                            >
                                {item.name}
                            </button>
                        ))
                    ) : (
                        <p className="no-history">No items found.</p>
                    )}
                </div>
            </div>

            {formOpen && (
                <div className="form-background">
                    <div className="form-content">
                        <h2>Add Item Form</h2>
                        <form onSubmit={handleFormSubmit}>
                            <label>Item Name:</label>
                            <input
                                type="text"
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                required
                            />
                            <label>Description:</label>
                            <textarea
                                value={itemDescription}
                                onChange={(e) => setItemDescription(e.target.value)}
                                required
                            />
                            <label>Item Image:</label>
                            <input
                                type="file"
                                name="image"
                                onChange={(e) => setImage(e.target.files[0])}
                            />
                            <div className="form-buttons-container">
                                <button type="submit" className="form-buttons">Submit</button>
                                <button type="button" className="form-buttons" onClick={handleCloseModal}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManagerPage;