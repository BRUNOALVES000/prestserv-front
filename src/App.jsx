import React from "react";
//import "./styles/global.css"
import AppRoutes from './router/AppRoutes';
import { AuthProvider } from "./contexts/AuthContext";
//{/*import { Link } from "react-router";*/}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
