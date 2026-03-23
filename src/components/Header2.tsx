
import React, { useState, useEffect } from 'react';
import { ViewState } from '../types';
import { CalendarDays, LayoutDashboard, PlusCircle, Menu, X, Info, ExternalLink } from 'lucide-react';
import logoCross from '../../src/assets/images/logo-cross-azul.svg';
import symbolCross from '../../src/assets/images/symbol-cross.svg';


interface HeaderProps {
    currentView: ViewState;
    setView: (view: ViewState) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Fecha o menu ao trocar de rota ou redimensionar
    const handleNavigate = (view: ViewState) => {
        setView(view);
        setIsMenuOpen(false);
    };

    // Bloquear scroll quando o menu estiver aberto
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isMenuOpen]);

    return (
        <>
            <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 md:h-20 flex items-center justify-between gap-2">

                    {/* ESQUERDA (mobile): botão menu + logo simplificado */}
                    <div className="flex items-center gap-1 md:hidden shrink-0">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 text-cross-primary hover:bg-slate-50 rounded-xl transition-colors shrink-0"
                            aria-label="Abrir menu"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                        <div
                            className="flex items-center gap-2 cursor-pointer p-1"
                            onClick={() => handleNavigate('HOME')}
                        >
                            <img
                                src={symbolCross}
                                alt="Cross Connection Symbol"
                                className="h-10 w-auto transition-transform active:scale-95"
                            />
                        </div>
                    </div>

                    {/* LOGO (desktop): só aparece do md+ */}
                    <div
                        className="hidden md:flex items-center gap-3 cursor-pointer group shrink-0"
                        onClick={() => handleNavigate('HOME')}
                    >
                        <img
                            src={logoCross}
                            alt="Cross Connection Logo"
                            className="w-40 transition-transform group-hover:scale-105"
                        />
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                        <button
                            onClick={() => handleNavigate('HOME')}
                            className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                                currentView === 'HOME'
                                    ? 'bg-white text-cross-primary shadow-sm ring-1 ring-slate-100'
                                    : 'text-slate-400 hover:text-cross-primary'
                            }`}
                        >
                            <LayoutDashboard size={14} />
                            Início
                        </button>
                        <button
                            onClick={() => handleNavigate('RESERVATIONS')}
                            className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                                currentView === 'RESERVATIONS'
                                    ? 'bg-white text-cross-primary shadow-sm ring-1 ring-slate-100'
                                    : 'text-slate-400 hover:text-cross-primary'
                            }`}
                        >
                            <CalendarDays size={14} />
                            Agenda Geral
                        </button>
                    </nav>

                    {/* CTA Button - Otimizado para mobile */}
                    <button
                        onClick={() => {
                            if (currentView !== 'HOME') handleNavigate('HOME');
                            // Se já estiver na home, o usuário pode clicar diretamente nas salas
                        }}
                        className="group relative bg-gradient-to-br from-cross-secondary to-[#0096C7] text-white px-3 md:px-5 py-2 md:py-2.5 rounded-lg md:rounded-xl font-black text-[8px] md:text-[10px] uppercase tracking-[0.1em] md:tracking-[0.15em] shadow-lg hover:shadow-cyan-200/50 transition-all flex items-center gap-1.5 md:gap-2.5 active:scale-95 border border-white/10 shrink-0"
                    >
                        <div className="bg-white/20 p-0.5 rounded transition-transform group-hover:rotate-90">
                            <PlusCircle size={14} className="md:w-4 md:h-4" />
                        </div>
                        <span className="relative z-10 hidden xs:inline">Nova Reserva</span>
                        <span className="relative z-10 xs:hidden">Nova</span>
                    </button>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-40 md:hidden animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)}></div>
                    <div className="absolute top-[64px] left-0 right-0 bg-white border-b border-slate-100 shadow-2xl animate-in slide-in-from-top-4 duration-300">
                        <div className="p-6 space-y-6">
                            <div className="flex justify-center pb-4 border-b border-slate-50">
                                <img
                                    src={symbolCross}
                                    alt="Cross Connection Symbol"
                                    className="w-20"
                                />
                            </div>
                            <div className="space-y-2">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Navegação Principal</p>
                                <div className="grid grid-cols-1 gap-2">
                                    <button
                                        onClick={() => handleNavigate('HOME')}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                                            currentView === 'HOME' ? 'bg-cross-primary text-white' : 'bg-slate-50 text-slate-600'
                                        }`}
                                    >
                                        <LayoutDashboard size={20} />
                                        <span className="font-bold">Página Inicial</span>
                                    </button>
                                    <button
                                        onClick={() => handleNavigate('RESERVATIONS')}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                                            currentView === 'RESERVATIONS' ? 'bg-cross-primary text-white' : 'bg-slate-50 text-slate-600'
                                        }`}
                                    >
                                        <CalendarDays size={20} />
                                        <span className="font-bold">Agenda de Reservas</span>
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4 pt-6 border-t border-slate-100">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Suporte e Info</p>
                                <div className="flex flex-col gap-3">
                                    <a href="https://www.crossconection.com.br" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl text-slate-600 hover:text-cross-secondary transition-colors">
                                        <div className="flex items-center gap-4">
                                            <Info size={20} />
                                            <span className="text-sm font-bold">Site Oficial</span>
                                        </div>
                                        <ExternalLink size={16} />
                                    </a>
                                </div>
                            </div>

                            <div className="bg-cross-light p-5 rounded-[24px] flex items-center gap-4 border border-slate-100">
                                <div className="w-10 h-10 bg-cross-secondary/20 text-cross-secondary rounded-xl flex items-center justify-center">
                                    <PlusCircle size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-cross-primary">Precisando de ajuda?</p>
                                    <p className="text-[10px] text-slate-400 font-medium">Consulte os planos Cross Connection.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Header;
