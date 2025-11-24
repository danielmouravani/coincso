import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Coins, PiggyBank, BarChart3, Coffee } from 'lucide-react';

const Layout: React.FC = () => {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center w-full py-3 text-xs font-medium transition-colors duration-200 ${
      isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Coffee className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">KatiaMelloCoffee</h1>
              <p className="text-xs text-slate-500">Clínica Gestão</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl mx-auto w-full p-4 pb-24">
        <Outlet />
        
        {/* Footer Credits */}
        <div className="mt-12 text-center">
          <p className="text-xs text-slate-400 font-medium flex items-center justify-center gap-1">
            Desenvolvido com <span className="text-red-400">❤️</span> Tech Vani
          </p>
        </div>
      </main>

      {/* Bottom Navigation (Mobile First) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 safe-area-bottom z-20">
        <div className="max-w-3xl mx-auto flex justify-around">
          <NavLink to="/" className={navClass}>
            <BarChart3 className="w-6 h-6 mb-1" />
            Relatório
          </NavLink>
          <NavLink to="/collect" className={navClass}>
            <Coins className="w-6 h-6 mb-1" />
            Coletar
          </NavLink>
          <NavLink to="/deposit" className={navClass}>
            <PiggyBank className="w-6 h-6 mb-1" />
            Depositar
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default Layout;