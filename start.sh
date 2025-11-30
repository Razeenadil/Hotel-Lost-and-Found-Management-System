#!/bin/bash

# Start MySQL service
service mysql start

# Wait until MySQL is ready
echo "Waiting for MySQL to be ready..."
until mysqladmin ping >/dev/null 2>&1; do
  sleep 1
done

# Create the seng513 database and import schema/data
echo "Setting up MySQL database..."
mysql -u root -e "CREATE DATABASE IF NOT EXISTS seng513;"
mysql -u root seng513 < /seng513.sql

# Start Apache
service apache2 start

# Start Node backend
cd /app/found/backend
node server.js &

# Keep the container alive
tail -f /dev/null

