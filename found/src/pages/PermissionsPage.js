import React, { useState, useEffect, use } from 'react';
import { useNavigate } from 'react-router';
import './PermissionsPage.css';  // Make sure this matches the name/path of your CSS file

function PermissionsPage() {
  const [hotelNames, setHotelNames] = useState([]);
  const [error, setError] = useState(""); 
  const [users, setUsers] = useState([]);

  let navigate = useNavigate()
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
        if (!response.ok) {
          navigate('/');
        }
      }
      checkAdmin();
    }, [navigate]);


    useEffect(() => { 
      async function fetchHotelNames() {
        try{
          const res = await fetch('http://localhost:8081/hotelname');

          const date = await res.json();
          const names = date.map(hotel => hotel.hotelname).sort();
          console.log('Extracted hotel names:', names);
          setHotelNames(names); // Update the hotel names state
        }catch (error) {
          console.error('Error fetching hotel names:', error);
        }
      }
      fetchHotelNames();
    }, []);

    useEffect(() => {
      loadUsers(); // Load users when the component mounts or hotel names change
      // async function fetchUsers() {
      //   try {
      //     const res = await fetch('http://localhost:8081/users/permissions');
      //     const data = await res.json();
      //     const formattedUsers = data.map((user, index) => ({
      //       id: index + 1,
      //       username: user.username,
      //       email: user.email,
      //       originalEmail: user.email,
      //       admin: user.type === 'admin',
      //       manager: user.type === 'manager',
      //       location: user.location || hotelNames[0] || '',
      //       isEditing: false
      //     }));
      //     setUsers(formattedUsers);
      //   } catch (error) {
      //     console.error('Failed to fetch users:', error);
      //   }
      // }
    
      // fetchUsers();
    }, [hotelNames]); // ensure hotelNames is loaded before mapping location defaults

    const loadUsers = async () => {
      try {
        const res = await fetch('http://localhost:8081/users/permissions');
        const data = await res.json();
        const formattedUsers = data.map((user, index) => ({
          id: index + 1,
          username: user.username,
          email: user.email,
          originalEmail: user.email,
          admin: user.type === 'admin',
          manager: user.type === 'manager',
          location: user.location || '',
          isEditing: false
        }));
        setUsers(formattedUsers);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };
    



  // Toggle edit mode for a user
  const handleEdit = (id) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, isEditing: !user.isEditing } : user
      )
    );
  };

  // Delete a user
  const handleDelete = async (id) => {
    const userToDelete = users.find((u) => u.id === id);
    if (!userToDelete) return;
  
    try {
      const res = await fetch('http://localhost:8081/users/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userToDelete.email }),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        setError(data.message || 'Failed to delete user');
        return;
      }
  
      // Reload users after deletion
      await loadUsers();
      setError('');
    } catch (error) {
      console.error('Delete error:', error);
      setError('Server error while deleting user');
    }
  };
  
  // Update a field for a user
  const handleInputChange = (id, field, value) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, [field]: value } : user
      )
    );
  };

  // Save changes (turn off edit mode)
  const handleSave = async (id) => {
    const user = users.find((u) => u.id === id);
  
    if (!user.username.trim()) return setError("Username is required.");
    if (!user.email.trim()) return setError("Email is required.");
    if (!user.admin && !user.manager) return setError("At least one role must be selected.");
    if (user.manager && (!user.location || !hotelNames.includes(user.location)))
      return setError("Please select a valid location.");
  
    const updatedType = user.admin ? 'admin' : 'manager';
    const locationValue = updatedType === 'manager' ? user.location : null;
    const url = user.originalEmail ? 'http://localhost:8081/users/update' : 'http://localhost:8081/users/create';
    const method = user.originalEmail ? 'PUT' : 'POST';
  
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(user.originalEmail && { originalEmail: user.originalEmail }), 
          username: user.username,
          email: user.email,
          type: updatedType,
          location: locationValue,
        }),
      });;
  
      const data = await res.json();
  
      if (!res.ok) {
        setError(data.message || 'Failed to update user.');
        return;
      }
  
      // Update frontend state
      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u.id === id ? { ...u, isEditing: false, originalEmail: user.email}: u
        )
      );
      await loadUsers(); // Reload users to reflect changes
      setError('');
    } catch (error) {
      console.error('Error saving user:', error);
      setError('Server error while saving user.');
    }
  };
  
  

  // Add a new user in edit mode
  const handleAddUser = () => {
    const nextId = users.length > 0 ? users[users.length - 1].id + 1 : 1;
    const newUser = {
      id: nextId,
      username: '',
      email: '',
      admin: false,
      manager: false,
      location: hotelNames[0] || '',
      originalEmail: null,
      isEditing: true,
    };
    setUsers((prevUsers) => [...prevUsers, newUser]);
  };

  const renderUserRow = (user) => {
    return user.isEditing ? (
      <tr key={user.id}>
        <td className="table-cell">
          <input
            type="text"
            value={user.username}
            onChange={(e) => handleInputChange(user.id, 'username', e.target.value)}
            className="input-field"
          />
        </td>
        <td className="table-cell">
          <input
            type="email"
            value={user.email}
            onChange={(e) => handleInputChange(user.id, 'email', e.target.value)}
            className="input-field"
          />
        </td>
        <td className="table-cell">
          <input
            type="checkbox"
            checked={user.admin}
            onChange={(e) => {
              const isChecked = e.target.checked;
              handleInputChange(user.id, 'admin', isChecked);
              if (isChecked) {
                handleInputChange(user.id, 'manager', false);
                handleInputChange(user.id, 'location', '');
              }
            }}
          />
        </td>
        <td className="table-cell">
          <input
            type="checkbox"
            checked={user.manager}
            onChange={(e) => {
              const isChecked = e.target.checked;
              handleInputChange(user.id, 'manager', isChecked);
              if (isChecked) {
                handleInputChange(user.id, 'admin', false);
                if (!user.location) {
                  handleInputChange(user.id, 'location', hotelNames[0] || '');
                }
              }
            }}
          />
        </td>
        <td className="table-cell">
          {user.admin ? 'N/A' : (
            <select
              value={user.location || ''}
              onChange={(e) => handleInputChange(user.id, 'location', e.target.value)}
              className="select-field"
            >
              {hotelNames.map((hotel, index) => (
                <option key={index} value={hotel}>{hotel}</option>
              ))}
            </select>
          )}
        </td>
        <td className="table-cell">
          <button className="contact-button" onClick={() => handleSave(user.id)}>Save</button>
          <button className="contact-button" onClick={() => handleEdit(user.id)}>Cancel</button>
        </td>
      </tr>
    ) : (
      <tr key={user.id}>
        <td className="table-cell">{user.username}</td>
        <td className="table-cell">{user.email}</td>
        <td className="table-cell">{user.admin ? '✔' : '✘'}</td>
        <td className="table-cell">{user.manager ? '✔' : '✘'}</td>
        <td className="table-cell">{user.admin ? 'N/A' : user.location}</td>
        <td className="table-cell">
          <button className="contact-button" onClick={() => handleEdit(user.id)}>Edit</button>
          <button className="contact-button" onClick={() => handleDelete(user.id)}>Delete</button>
        </td>
      </tr>
    );
  };

  return (
    <div className="permissions-container">
      <h1>Permissions Page</h1>

      <table className="permissions-table">
        <thead>
          <tr>
            <th className="table-header">User</th>
            <th className="table-header">Email</th>
            <th className="table-header">Admin</th>
            <th className="table-header">Manager</th>
            <th className="table-header">Location</th>
            <th className="table-header">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => renderUserRow(user))}
        </tbody>
      </table>

      <div style={{ textAlign: 'center' }}>
        {error && <p className="error-message">{error}</p>}
        <button className="contact-button add-user-button" onClick={handleAddUser}>Add User</button>
      </div>
    </div>
  );
}

export default PermissionsPage;