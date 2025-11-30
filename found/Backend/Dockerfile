FROM node:22

WORKDIR /

# Copy all backend files into the container
COPY . .

# Install dependencies
RUN npm install --legacy-peer-deps

# Install nodemon globally
RUN npm install -g nodemon

EXPOSE 8081

# Start your server using nodemon (assuming "start" script in package.json uses nodemon)
CMD ["npm", "start"]

