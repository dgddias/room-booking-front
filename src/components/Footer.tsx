
import React from 'react';
import logoCross from '../../src/assets/images/logo-cross-azul.svg';

const Footer: React.FC = () => {
    return (
        <footer className="bg-white border-t border-slate-100 py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex flex-col items-center md:items-start gap-4">
                        <img
                            src={logoCross}
                            alt="Cross Connection Logo"
                            className="w-48"
                        />
                        <p className="text-slate-500 text-sm max-w-xs text-center md:text-left">
                            Soluções inteligentes para espaços de trabalho produtivos e colaborativos.
                        </p>
                    </div>

                    <div className="flex flex-col items-center md:items-end gap-2">
                        <div className="flex gap-6 mb-4">
                            <a href="#" className="text-slate-400 hover:text-cross-secondary transition-colors text-sm font-medium">Privacidade</a>
                            <a href="#" className="text-slate-400 hover:text-cross-secondary transition-colors text-sm font-medium">Termos</a>
                            <a href="#" className="text-slate-400 hover:text-cross-secondary transition-colors text-sm font-medium">Contato</a>
                        </div>
                        <p className="text-slate-400 text-xs">© 2026 Cross Connection. Todos os direitos reservados.</p>
                        <p className="text-[10px] font-black text-cross-secondary uppercase tracking-[0.2em] mt-1">Developed by Dias</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
