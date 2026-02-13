import React from 'react';
import {ViewState} from '@/src/types.ts';
import {CalendarDays, LayoutDashboard, PlusCircle} from 'lucide-react';
import logoCross from '../assets/images/logo-cross-azul.svg';
import logoSymbol from '../assets/images/symbol-cross.svg';

interface HeaderProps {
    currentView: ViewState;
    setView: (view: ViewState) => void;
}

const Header: React.FC<HeaderProps> = ({currentView, setView}) => {
    return (
        <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => setView('HOME')}
                >
                    {/* Mobile */}
                    <img
                        src={logoSymbol}
                        alt="Cross Connection Logo"
                        className="block sm:hidden w-20 transition-transform group-hover:scale-105"
                    />
                    {/* sm+ */}
                    <img
                        src={logoCross}
                        alt="Cross Connection Logo"
                        className="hidden sm:block w-40 transition-transform group-hover:scale-105"
                    />
                </div>

                <nav
                    className="hidden lg:flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                    <button
                        onClick={() => setView('HOME')}
                        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                            currentView === 'HOME'
                                ? 'bg-white text-cross-primary shadow-sm ring-1 ring-slate-100'
                                : 'text-slate-400 hover:text-cross-primary hover:bg-white/50'
                        }`}
                    >
                        <LayoutDashboard size={14}/>
                        Início
                    </button>
                    <button
                        onClick={() => setView('RESERVATIONS')}
                        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                            currentView === 'RESERVATIONS'
                                ? 'bg-white text-cross-primary shadow-sm ring-1 ring-slate-100'
                                : 'text-slate-400 hover:text-cross-primary hover:bg-white/50'
                        }`}
                    >
                        <CalendarDays size={14}/>
                        Agenda Geral
                    </button>
                </nav>

                <button
                    onClick={() => setView('HOME')}
                    className="group relative bg-gradient-to-br from-cross-secondary to-[#0096C7] text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] shadow-[0_8px_15px_-3px_rgba(0,183,241,0.3)] hover:shadow-[0_12px_20px_-3px_rgba(0,183,241,0.4)] transition-all flex items-center gap-2.5 active:scale-95 border border-white/10"
                >
                    <div className="bg-white/20 p-0.5 rounded-md transition-transform group-hover:rotate-90">
                        <PlusCircle size={16}/>
                    </div>
                    <span className="relative z-10">Nova Reserva</span>
                </button>
            </div>
        </header>
    );
};

// Fix: Exporting Header as default to resolve App.tsx import error
export default Header;
