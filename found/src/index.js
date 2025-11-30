import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import LandingPage from './pages/LandingPage';
import HotelPage from './pages/HotelPage';
import ItemPage from './pages/ItemPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ShippingPage from './pages/ShippingPage';
import AdminPage from './pages/AdminPage';
import ManagerPage from './pages/ManagerPage';
import PermissionsPage from './pages/PermissionsPage';
import { UserProvider } from './pages/UserInfo';
import { BrowserRouter, Routes, Route } from "react-router"; // Changed to react-router-dom
import Layout from './components/Layout';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <UserProvider>
    <BrowserRouter>
      <Routes>
        {/* Authentication Pages */}
        <Route path="/signInPage" element={<SignInPage />} />
        <Route path="/signUpPage" element={<SignUpPage />} />
        <Route path="/forgotPasswordPage" element={<ForgotPasswordPage />} />
        {/* Root route - Sign In page */}
        <Route path="/" element={<SignInPage />} />
        <Route element = {<Layout/>}>
        {/* Main Landing Page user */}
        <Route path="/LandingPage" element={<LandingPage />} /> 

        {/*This is the route to our hotel page which also has a param in the url for the specific hotel*/}
        <Route path="/hotelPage/:hotel" element={<HotelPage />} /> 
        <Route path="/item/:item" element={<ItemPage />} /> {/* New route to item page */}
        <Route path="/shipping/:item" element={<ShippingPage />} />
        
        
        
        {/* Managment Pages */}
        <Route path="/manager" element={<ManagerPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/permissions" element={<PermissionsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </UserProvider>
);