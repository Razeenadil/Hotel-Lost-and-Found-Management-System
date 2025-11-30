// components/Layout.js
import React from 'react';
import Header from './Header';
import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <>
      <Header />
      <main style={{ padding: '0px', margin: '0' }}>
        <Outlet />
      </main>
    </>
  );
}
