import React from "react";
//import "./styles/global.css"
import AppRoutes from './router/AppRoutes';
import { AuthProvider } from "./contexts/AuthContext";
//import { Footer } from "./components/layout/Footer"
//import { Header } from "./components/layout/Header"
//{/*import { Navegation } from "./components/Navegation"*/}
//{/*import { Link } from "react-router";*/}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

  //(
    //<div>
      //{/*<h1>PrestServ - Sistema de Clientes</h1> */}
      //{/*<h2 class="text-3xl font-bold text-red-500">Funcionando!</h2> */}
      //{/*Navegação com recarregamento literal: <a href="/">Home</a>*/}
      //{/*Foi para Navigation<Link to="/">Home</Link>*/}
      //{/*<Navegation/>*/}
      //{/*<Header />*/}
      //<AppRoutes />
      //{/*<Footer />*/}
    //</div>
  //)
//}
 
//export default App
