# Stage 1: Build React app with Node 22
FROM node:22 as build

WORKDIR /app
# Copy all React project files into the container
COPY . .

# Install dependencies and build the app
RUN npm install --legacy-peer-deps
RUN npm run build

# Stage 2: Serve with NGINX
FROM nginx:alpine
# Copy the build output from the previous stage to NGINX's html folder
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
