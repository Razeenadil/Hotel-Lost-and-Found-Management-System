const express = require('express');
const mysql = require('mysql')
const cors = require('cors')
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use('/hotelImages', express.static(path.join(__dirname, 'hotelImages')));


const db = mysql.createConnection({
    host: 'db',
    user:  'root',
    password: '',
    database: 'seng513'
});

app.get('/', (re, res) => {
    res.send('Hello World');
});

//get all hotel names only
app.get('/hotelname', (req, res) => {
    const sql = "SELECT hotelname FROM hotels";

    db.query(sql, (err, data) => {
        if(err) return res.json(err);
        return res.json(data);
    });
});

//get all hotel information
app.get('/hotelinfo/:hotel', (req, res) => {
    const hotelName = req.params.hotel;
    const sql = "SELECT * FROM hotels WHERE hotelname = ?";

    db.query(sql, [hotelName], (err, data) => {
        if(err) return res.json(err);
        return res.json(data);
    });
});

//store user signup information in the database
app.post('/signup', async (req, res) => {
    const { username, email, password, type } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({ message: 'Email, username and password are required' });
    }

    try{
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "INSERT INTO users (`username`, `email`, `password`, `type`) VALUES (?, ?, ?, ?)";

        db.query(sql, [username, email, hashedPassword, type], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ message: 'An account with that email already exists' });
                }
              console.log(err);
              return res.status(500).json({ message: 'Database error' });
            }
            return res.status(201).json({ message: 'User registered successfully' });
        });
    }catch(error){
        return res.status(500).json({ message: 'Server error' });
    }
});
app.post('/logout', async (req, res) => {
  const { auth_token } = req.body;

  if (!auth_token) {
      return res.status(400).json({ message: 'Authentication Token is required' });
  }

  try{

      const sql = "UPDATE users SET authentication = NULL WHERE authentication = ?;";

      db.query(sql, [auth_token], (err, result) => {
          if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Database error' });
          }
          return res.status(200).json({ message: 'User Successfully Logged Out' });
      });
  }catch(error){
      return res.status(500).json({ message: 'Server error' });
  }
});

app.post('/addhotel', (req, res) => {
  const { auth_token, hotelname, address, phone, website, description, imageName, image } = req.body;
  if (!auth_token || !hotelname|| !address || !phone || !website || !description || !imageName ||!image) {
    return res.status(400).json({ message: 'Need all Fields filled' });
``}
  const sql1 = "SELECT * FROM users WHERE authentication = ? AND type = ?";
  db.query(sql1, [auth_token, "admin"], async (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
  });

  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
  fs.writeFile(`hotelImages/${imageName}`, base64Data, { encoding: 'base64' }, function(err) {
    if (err) {
      console.error('Error writing file:', err);
    } else {
      console.log('File created successfully');
    }
  });  
  
  

  const sql = "INSERT INTO `hotels`(`hotelname`, `address`, `phone`, `website`, `description`, `image`) VALUES (?,?,?,?,?,?)";
  db.query(sql, [hotelname, address, phone, website, description, `hotelImages/${imageName}`], async (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    
    // will be automatically deleted by the database after a set amount of time

    // Success - send user type back
    return res.status(200).json({ message: 'Hotel Added successfully' });
  });
});
app.post('/checkadmin', (req, res) => {
  const { auth_token } = req.body;

    
  if (!auth_token) {
      return res.status(400).json({ message: 'Invalid Credentials' });
  }

  const sql = "SELECT * FROM users WHERE authentication = ? AND type = ?";
  db.query(sql, [auth_token, "admin"], async (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.status(200).json({ message: 'Valid Credentials' });
  });
});
//sign in route 
app.post('/signin', (req, res) => {
    const { username, password } = req.body;

      
    if (!username || !password) {
        return res.status(400).json({ message: 'Email/Username and password are required' });
    }
  
    const sql = "SELECT * FROM users WHERE username = ? OR email = ?";
    db.query(sql, [username, username], async (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Server error' });
      }
  
      if (result.length === 0) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
  
      const user = result[0];
      const passwordMatch = await bcrypt.compare(password, user.password);
  
      if (!passwordMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const auth_token = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10); // we are going to rehash the hashed password and use that as the authentication token which 
      const auth_sql = "UPDATE users SET authentication = ?, auth_timestamp = NOW() WHERE username = ?";
      db.query(auth_sql, [auth_token, username], async (err, result) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ message: 'Server error' });
        }})
      
      // will be automatically deleted by the database after a set amount of time

      // Success - send user type back
      return res.status(200).json({ message: 'Login successful', type: user.type, email: user.email, auth_token: auth_token});
    });
});

//forgot password route
app.post('/reset-password', async (req, res) => {
    const { email, newPassword } = req.body;
  
    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Email and new password are required' });
    }
  
    try {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      const sql = "UPDATE users SET password = ? WHERE email = ?";
  
      db.query(sql, [hashedPassword, email], (err, result) => {
        if (err) {
          console.error('DB error:', err);
          return res.status(500).json({ message: 'Database error' });
        }
  
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'No user found with that email' });
        }
  
        return res.status(200).json({ message: 'Password updated successfully' });
      });
    } catch (error) {
      console.error('Server error:', error);
      res.status(500).json({ message: 'Server error' });
    }
});

//update item 
app.post('/lostForm', (req, res) => {
  const { userEmail, name } = req.body;

  const sql = "UPDATE item SET userEmail = ? WHERE name = ? AND userEmail IS NULL";

  db.query(sql, [userEmail, name], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Item not found or already claimed.' });
    }

    return res.status(200).json({ message: 'Item successfully claimed' });
  });
});


//item data 
app.get('/item/:itemName', (req, res) => {
  const itemName = req.params.itemName;

  const sql = "SELECT itemID, name, description, image, hotel, status, userEmail FROM item WHERE name = ? LIMIT 1";

  db.query(sql, [itemName], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json(results[0]);
  });
});


//get all item names only
app.post('/itemname', (req, res) => {
  const { email } = req.body;
  const sql = "SELECT name FROM item WHERE userEmail = ?";

  
  db.query(sql, [email], (err, data) => {
      if(err) return res.json(err);
      return res.json(data);
  });
});


//full item inventory
// Get all items for a specific hotel
app.get('/itemInventory/hotel/:hotelName', (req, res) => {
  const hotelName = req.params.hotelName;
  const sql = "SELECT itemID, name, description, image FROM item WHERE hotel = ? AND status = 'unclaimed'";

  db.query(sql, [hotelName], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.status(200).json(results);
  });
});



// Get all admin or manager users for permissions page
app.get('/users/permissions', (req, res) => {
  const sql = `SELECT username, email, type, location FROM users WHERE type = 'admin' OR type = 'manager'`;

  db.query(sql, (err, data) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ message: 'Database error' });
    }
    return res.status(200).json(data);
  });
});


app.put('/users/update', (req, res) => {
  const { originalEmail, username, email, type, location } = req.body;

  if (!originalEmail || !username || !email || !type) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const sql = `UPDATE users SET username = ?, email = ?, type = ?, location = ? WHERE email = ?`;

  db.query(sql, [username, email, type, type === 'manager' ? location : null, originalEmail], (err, result) => {

    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Email already exists' });
      }

      console.error('Database update error:', err);
      return res.status(500).json({ message: 'Failed to update user' });
    }

    return res.status(200).json({ message: 'User updated successfully' });
  });
});


app.delete('/users/delete', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required for deletion' });
  }

  const sql = `DELETE FROM users WHERE email = ?`;

  db.query(sql, [email], (err, result) => {
    if (err) {
      console.error('Failed to delete user:', err);
      return res.status(500).json({ message: 'Database error during deletion' });
    }

    return res.status(200).json({ message: 'User deleted successfully' });
  });
});


app.post('/users/create', async (req, res) => {
  const { username, email, type, location } = req.body;

  if (!username || !email || !type) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const defaultPassword = 'newpassword';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  const sql = `INSERT INTO users (username, email, password, type, location) VALUES (?, ?, ?, ?, ?)`;

  db.query(sql, [username, email, hashedPassword, type, type === 'admin' ? null : location], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'User with this email already exists' });
      }
      console.error('DB Error:', err);
      return res.status(500).json({ message: 'Failed to create user' });
    }

    return res.status(201).json({ message: 'User created successfully' });
  });
});



//Route to get hotel assigned to a manager
app.post('/managerinfo', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required' });

  const sql = "SELECT hotelname FROM hotels WHERE managerEmail = ?";
  db.query(sql, [email], (err, result) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (result.length === 0) return res.status(404).json({ message: 'No hotel assigned to this manager' });
    return res.status(200).json({ hotelname: result[0].hotelname });
  });
});

//Route to get items for manager's hotel
app.post('/manageritems', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required' });

  const hotelSql = "SELECT hotelname FROM hotels WHERE managerEmail = ?";
  db.query(hotelSql, [email], (err, result) => {
    if (err || result.length === 0) {
      return res.status(500).json({ message: 'Error finding hotel for manager' });
    }

    const hotel = result[0].hotelname;
    const itemSql = "SELECT * FROM item WHERE hotel = ?";
    db.query(itemSql, [hotel], (err, items) => {
      if (err) return res.status(500).json({ message: 'Error retrieving items' });
      return res.status(200).json({ items, hotel });
    });
  });
});

//Route to allow manager to add items
app.post('/additem', (req, res) => {
  const { name, description, image, hotel, userEmail } = req.body;

  if (!name || !description || !hotel || !userEmail || !image) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const imageName = name.replace(/\s+/g, '_') + '_' + Date.now() + '.jpeg';
  const imagePath = `hotelImages/${imageName}`;

  const imageBuffer = Buffer.from(image, 'base64');
  fs.writeFile(imagePath, imageBuffer, (err) => {
    if (err) {
      console.error('Error saving image:', err);
      return res.status(500).json({ message: 'Image upload failed' });
    }

    const sql = "INSERT INTO item (name, description, image, hotel, userEmail, status) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [name, description, imagePath, hotel, userEmail, 'unclaimed'], (err, result) => {
      if (err) {
        console.error('Error inserting item:', err);
        return res.status(500).json({ message: 'Database error' });
      }

      return res.status(200).json({ success: true, message: 'Item added successfully' });
      });
    });
  });

// Route to allow manager to edit items
app.post('/edititem', (req, res) => {
  const { originalName, name, description, image, hotel, userEmail } = req.body;

  // Proceed without rejecting for missing fields

  const imageName = name?.replace(/\s+/g, '_') + '_' + Date.now() + '.jpeg';
  const imagePath = image ? `hotelImages/${imageName}` : null;

  const updateItem = () => {
    const sql = "UPDATE item SET name = ?, description = ?, hotel = ?, userEmail = ?" + (imagePath ? ", image = ?" : "") + " WHERE name = ? AND hotel = ?";
    const values = imagePath
      ? [name, description, hotel, userEmail, imagePath, originalName, hotel]
      : [name, description, hotel, userEmail, originalName, hotel];

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error('Error updating item:', err);
        return res.status(500).json({ message: 'Database error' });
      }
      return res.status(200).json({ success: true, message: 'Item updated successfully' });
    });
  };

  if (image) {
    const imageBuffer = Buffer.from(image, 'base64');
    fs.writeFile(imagePath, imageBuffer, (err) => {
      if (err) {
        console.error('Image save failed:', err);
        return res.status(500).json({ message: 'Image save failed' });
      }
      updateItem();
    });
  } else {
    updateItem();
  }
});


  //Route to allow manager to delete items
  app.post('/deleteitem', (req, res) => {
    const { name, hotel } = req.body;
  
    if (!name || !hotel) {
      return res.status(400).json({ message: 'Missing name or hotel' });
    }
  
    const sql = "DELETE FROM item WHERE name = ? AND hotel = ?";
    db.query(sql, [name, hotel], (err, result) => {
      if (err) {
        console.error('Error deleting item:', err);
        return res.status(500).json({ message: 'Database error' });
      }
      return res.status(200).json({ success: true, message: 'Item deleted successfully' });
    });
  });


  // Route to allow admin to edit hotel
app.post('/edithotel', (req, res) => {
  const { id, hotelname, address, phone, website, description, image } = req.body;

  // Required fields validation
  if (!id || !hotelname || !address || !phone || !website || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const imageName = hotelname.replace(/\s+/g, '_') + '_' + Date.now() + '.jpeg';
  const imagePath = `hotelImages/${imageName}`;

  const updateHotel = (finalImagePath) => {
    const sql = `
      UPDATE hotels
      SET hotelname = ?, address = ?, phone = ?, website = ?, description = ?, image = ?
      WHERE id = ?
    `;
    db.query(sql, [hotelname, address, phone, website, description, finalImagePath, id], (err, result) => {
      if (err) {
        console.error('Error updating hotel:', err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Hotel not found' });
      }
      return res.status(200).json({ success: true, message: 'Hotel updated successfully' });
    });
  };

  if (image) {
    // Save new image
    const imageBuffer = Buffer.from(image, 'base64');
    fs.writeFile(imagePath, imageBuffer, (err) => {
      if (err) {
        console.error('Image save failed:', err);
        return res.status(500).json({ message: 'Image save failed' });
      }
      updateHotel(imagePath);
    });
  } else {
    // No image sent → use existing image
    const sql = "SELECT image FROM hotels WHERE id = ?";
    db.query(sql, [id], (err, results) => {
      if (err || results.length === 0) {
        console.error('Failed to fetch old image:', err);
        return res.status(500).json({ message: 'Failed to retrieve existing image' });
      }
      const oldImagePath = results[0].image;
      updateHotel(oldImagePath);
    });
  }
});

  
// Route to allow admin to delete hotel
app.post('/deletehotel', (req, res) => {
  const { hotelname } = req.body;

  if (!hotelname) {
    return res.status(400).json({ message: 'Missing hotel name' });
  }

  const sql = "DELETE FROM hotels WHERE hotelname = ?";
  db.query(sql, [hotelname], (err, result) => {
    if (err) {
      console.error('Error deleting hotel:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    return res.status(200).json({ success: true, message: 'Hotel deleted successfully' });
  });
});



app.post('/updatestatus', (req, res) => {
  const { itemID, status } = req.body;

  const sql = "UPDATE item SET status = ? WHERE itemID = ?";
  db.query(sql, [status, itemID], (err, result) => {
    if (err) {
      console.error("Database update error:", err);
      return res.status(500).json({ success: false, message: 'Failed to update status.' });
    }
    res.json({ success: true });
  });
});


app.listen(8081, () => {
    console.log('Server is running on port 8081');
});  