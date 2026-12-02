import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoutes from "./Components/ProtectedRoutes/ProtectedRoutes";

import Login from "./Components/Login/Login";
import Dashboard from "./Pages/Dashboard/Dashboard";
import MainLayout from "./Layout/Mainlayout/Mainlayout";
import ProductPosting from "./Components/ProductPosting/ProductPosting";
import ProductManage from "./Components/ProductManage/ProductManage";
import ManageOrder from "./Components/ManageOrder/ManageOrder";
import UserManagement from "./Components/UserManagement/UserManagement";
import EnquryManagement from "./Components/EnquryManagement/EnquryManagement";
import Coupon from "./Components/Coupon/Coupon";
import Seeting from "./Components/Seeting/Seeting";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<MainLayout/>}>
            <Route index element={<Dashboard />} />
            <Route path="/products/add" element={<ProductPosting/>}/>
            <Route path="/products" element={<ProductManage/>}/>
            <Route path="/orders" element={<ManageOrder/>}/>
            <Route path="/users" element={<UserManagement/>}/>
            <Route path="/enquiry" element={<EnquryManagement/>}/>
            <Route path="/coupons" element={<Coupon/>}/>
            <Route path="/settings" element={<Seeting/>}/>
          </Route>
        </Route>

        {/* Catch All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;