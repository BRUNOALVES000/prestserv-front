import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../../contexts/AuthContext";

export default function Layout() {
  const { usuario, realizarLogout } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 flex overflow-hidden">
      {menuAberto && (
        <div
          className="fixed inset-0 z-20 bg-black/50 transition-opacity md:hidden"
          onClick={() => setMenuAberto(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-blue-50 border-r border-blue-300 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex-shrink-0 ${
          menuAberto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar fecharMenu={() => setMenuAberto(false)} />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-blue-600 border-b border-blue-600 shadow-sm px-4 py-4 sm:px-6 flex items-center justify-between">
          <div>
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu"
              className="p-2 -ml-2 text-white rounded-md md:hidden hover:bg-blue-700 focus:outline-none focus:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
              <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">
                {usuario?.nome || "Usuário"}
              </p>
              <p className="text-xs text-gray-300">
                {usuario?.email || "Sem e-mail"}
              </p>
            </div>

            <button
              type="button"
              onClick={realizarLogout}
              title="Sair do sistema"
              aria-label="Sair do sistema"
              className="flex items-center justify-center w-10 h-10 bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm transition-colors focus:outline-none focus:bg-gray-600 focus:ring-2 focus:ring-gray-400"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
              </svg>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}