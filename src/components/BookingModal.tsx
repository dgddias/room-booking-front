
import React, {useState, useMemo} from 'react';
import {Room, Reservation} from '../types';
import {TIME_SLOTS} from '../constants';
import {
    X,
    Calendar,
    Clock,
    User,
    FileText,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    ChevronDown,
    Minus,
    Plus,
    Check,
    AlertCircle,
    Timer
} from 'lucide-react';

interface BookingModalProps {
    room: Room;
    existingReservations: Reservation[];
    onClose: () => void;
    onConfirm: (reservation: Omit<Reservation, 'id' | 'createdAt'>) => void;
}

const BookingModal: React.FC<BookingModalProps> = ({room, existingReservations, onClose, onConfirm}) => {
    const [step, setStep] = useState(1);
    const [showCalendar, setShowCalendar] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const [formData, setFormData] = useState({
        userName: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '',
        endTime: '',
        participants: room.capacity > 1 ? 2 : 1,
        needsPrep: false
    });

    // Lógica de Cores Dinâmicas para DETALHES (Accents)
    const isSmall = room.id === 'sala-pequena';
    const roomAccentColor = isSmall ? 'bg-cross-secondary' : 'bg-cross-primary';
    const roomAccentText = isSmall ? 'text-cross-secondary' : 'text-cross-primary';
    const roomAccentBorder = isSmall ? 'border-cross-secondary' : 'border-cross-primary';
    const roomAccentRing = isSmall ? 'focus:ring-cross-secondary/10' : 'focus:ring-cross-primary/10';
    const roomAccentFocusBorder = isSmall ? 'focus:border-cross-secondary' : 'focus:border-cross-primary';

    const reservationsOnDate = useMemo(() => {
        const safeReservations = Array.isArray(existingReservations) ? existingReservations : [];
        return safeReservations.filter(r => r.roomId === room.id && r.date === formData.date);
    }, [formData.date, existingReservations, room.id]);

    const startOptions = useMemo(() => {
        return TIME_SLOTS.slice(0, -1).filter(slot => {
            const isReserved = reservationsOnDate.some(res =>
                slot >= res.startTime && slot < res.endTime
            );
            return !isReserved;
        });
    }, [reservationsOnDate]);

    const endOptions = useMemo(() => {
        if (!formData.startTime) return [];
        const startIdx = TIME_SLOTS.indexOf(formData.startTime);
        const possibleEnds = TIME_SLOTS.slice(startIdx + 1);
        const validEnds = [];
        for (const slot of possibleEnds) {
            if (reservationsOnDate.some(res => res.startTime >= formData.startTime && res.startTime < slot)) break;
            validEnds.push(slot);
        }
        return validEnds;
    }, [formData.startTime, reservationsOnDate]);

    const duration = useMemo(() => {
        if (!formData.startTime || !formData.endTime) return 0;
        const start = parseInt(formData.startTime.split(':')[0]);
        const end = parseInt(formData.endTime.split(':')[0]);
        return end - start;
    }, [formData.startTime, formData.endTime]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 2) {
            setShowCalendar(false);
            setStep(2);
        } else {
            onConfirm({...formData, roomId: room.id});
        }
    };

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const startDay = new Date(year, month, 1).getDay();
        const days = [];
        for (let i = 0; i < startDay; i++) days.push(null);
        for (let i = 1; i <= totalDays; i++) days.push(new Date(year, month, i));
        return days;
    }, [currentMonth]);

    const isSelected = (date: Date) => date.toISOString().split('T')[0] === formData.date;
    const isBeforeToday = (date: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date < today;
    };

    const isFormValid = formData.userName && formData.description && formData.date && formData.startTime && formData.endTime;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose}></div>

            <div
                className="relative bg-white w-full max-w-5xl rounded-[32px] md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[720px] animate-in zoom-in-95 duration-300">

                {/* Progress Sidebar - No mobile fica no topo */}
                <div className="bg-cross-dark text-white p-6 md:p-12 md:w-80 flex flex-col shrink-0">
                    <div className="mb-4 md:mb-16">
                        <h4 className="text-[10px] font-black text-white/50 tracking-[0.3em] uppercase mb-1 md:mb-4">Reserva de Espaço</h4>
                        <div className="space-y-1 md:space-y-4">
                            <h3 className="text-lg md:text-3xl font-bold font-heading leading-tight">{room.name}</h3>
                            <div className={`h-1 w-12 md:h-1.5 md:w-16 rounded-full ${roomAccentColor}`}></div>
                        </div>
                    </div>

                    <div className="flex flex-row md:flex-col gap-4 md:gap-12 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-hide shrink-0">
                        {[
                            {id: 1, label: 'Identificação', desc: 'Dados do responsável', icon: User},
                            {id: 2, label: 'Agendamento', desc: 'Data e horários', icon: Calendar}
                        ].map(s => (
                            <div key={s.id}
                                 className={`flex gap-3 md:gap-6 transition-all duration-500 shrink-0 ${step === s.id ? 'opacity-100' : 'opacity-20'}`}>
                                <div
                                    className={`w-10 h-10 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all ${step === s.id ? `${roomAccentColor} text-white shadow-xl` : 'bg-white/5 text-white'}`}>
                                    <s.icon size={step === s.id ? 20 : 18}/>
                                </div>
                                <div className="flex flex-col justify-center">
                                    <p className="text-[8px] md:text-[9px] font-black text-white/50 uppercase tracking-widest mb-0.5 md:mb-1">Passo {s.id}</p>
                                    <p className="font-bold text-xs md:text-lg leading-tight">{s.label}</p>
                                    <p className="hidden md:block text-[11px] text-white/40 font-medium leading-tight mt-1.5">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden md:block mt-auto">
                        <div className="p-6 bg-white/5 rounded-[24px] border border-white/5 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${roomAccentColor} animate-pulse`}></div>
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Sistema Online</span>
                            </div>
                            <p className="text-[10px] text-white/40 font-medium leading-relaxed">
                                Suas informações são processadas em tempo real com os servidores da Cross Connection.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content Area - min-h-0 é crucial aqui para flex-grow + overflow funcionar */}
                <div className="flex-grow flex flex-col min-w-0 min-h-0 bg-white relative">
                    {/* Close button fixo no topo direito do conteúdo */}
                    <button onClick={onClose}
                            className="absolute top-4 right-4 md:top-6 md:right-6 p-2 md:p-3 text-slate-300 hover:text-cross-primary hover:bg-slate-50 rounded-xl md:rounded-2xl transition-all z-20">
                        <X size={20} className="md:w-6 md:h-6"/>
                    </button>

                    <form onSubmit={handleSubmit} className="flex flex-col h-full min-h-0">
                        {/* Area de scroll do formulário - Ocupa o espaço restante e permite scroll */}
                        <div className="flex-grow overflow-y-auto custom-scrollbar p-6 md:p-12 scroll-smooth">
                            {step === 1 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <header>
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 mb-4">
                                            <div className={`w-2 h-2 rounded-full ${roomAccentColor}`}></div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Informações do Responsável</span>
                                        </div>
                                        <h2 className="text-2xl md:text-4xl font-bold text-cross-primary mb-2">Quem irá participar?</h2>
                                        <p className="text-sm md:text-base text-slate-400 font-medium">Insira os dados organizacionais da reunião.</p>
                                    </header>

                                    <div className="space-y-6 md:space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Seu Nome Completo</label>
                                            <div className="relative group">
                                                <User size={20} className={`absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:${roomAccentText} transition-colors`}/>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.userName}
                                                    onChange={e => setFormData(p => ({...p, userName: e.target.value}))}
                                                    placeholder="Ex: Carlos Oliveira"
                                                    className={`w-full pl-14 pr-6 py-4 md:py-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[24px] outline-none transition-all text-cross-primary font-bold placeholder:text-slate-300 placeholder:font-medium text-base ${roomAccentRing} ${roomAccentFocusBorder}`}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Assunto / Tópico Principal</label>
                                            <div className="relative group">
                                                <FileText size={20} className={`absolute left-5 top-6 text-slate-300 group-focus-within:${roomAccentText} transition-colors`}/>
                                                <textarea
                                                    required
                                                    rows={3}
                                                    value={formData.description}
                                                    onChange={e => setFormData(p => ({...p, description: e.target.value}))}
                                                    placeholder="Qual o objetivo desta reserva?"
                                                    className={`w-full pl-14 pr-6 py-4 md:py-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[24px] outline-none transition-all resize-none text-cross-primary font-bold placeholder:text-slate-300 placeholder:font-medium text-base ${roomAccentRing} ${roomAccentFocusBorder}`}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Total de Participantes</label>
                                                <div className={`flex items-center bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[24px] overflow-hidden transition-all ${roomAccentRing} ${roomAccentFocusBorder}`}>
                                                    <button type="button" onClick={() => setFormData(p => ({...p, participants: Math.max(1, p.participants - 1)}))}
                                                            className={`p-4 md:p-5 ${roomAccentText} hover:bg-white transition-colors`}>
                                                        <Minus size={20} strokeWidth={3}/>
                                                    </button>
                                                    <input type="number" readOnly value={formData.participants}
                                                           className={`w-full bg-transparent text-center font-black ${roomAccentText} outline-none text-lg md:text-xl`}/>
                                                    <button type="button" onClick={() => setFormData(p => ({...p, participants: Math.min(room.capacity, p.participants + 1)}))}
                                                            className={`p-4 md:p-5 ${roomAccentText} hover:bg-white transition-colors`}>
                                                        <Plus size={20} strokeWidth={3}/>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="space-y-3 flex flex-col justify-end">
                                                <div
                                                    onClick={() => setFormData(p => ({...p, needsPrep: !p.needsPrep}))}
                                                    className={`flex items-center gap-4 md:gap-5 cursor-pointer p-4 md:p-5 rounded-2xl md:rounded-[24px] border-2 transition-all ${
                                                        formData.needsPrep ? `bg-white ${roomAccentBorder} shadow-lg shadow-blue-50` : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                                                    }`}
                                                >
                                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                                                        formData.needsPrep ? roomAccentColor + ' text-white' : 'bg-slate-200 text-transparent'
                                                    }`}>
                                                        <Check size={16} strokeWidth={4}/>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${formData.needsPrep ? 'text-cross-primary' : 'text-slate-400'}`}>Requer Preparo</span>
                                                        <span className="text-[8px] md:text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Limpeza / Configuração</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-4">
                                    <header>
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 mb-4">
                                            <div className={`w-2 h-2 rounded-full ${roomAccentColor}`}></div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cronograma de Uso</span>
                                        </div>
                                        <h2 className="text-2xl md:text-4xl font-bold text-cross-primary mb-2">Quando será?</h2>
                                        <p className="text-sm md:text-base text-slate-400 font-medium">Selecione o dia e o horário desejado.</p>
                                    </header>

                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setShowCalendar(!showCalendar)}
                                            className="w-full p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-[24px] flex items-center gap-4 md:gap-5 hover:shadow-xl transition-all group text-left"
                                        >
                                            <div className={`w-12 h-12 md:w-14 md:h-14 bg-white ${roomAccentText} rounded-xl md:rounded-[18px] flex items-center justify-center shadow-sm group-hover:${roomAccentColor} group-hover:text-white transition-all shrink-0`}>
                                                <Calendar size={24} className="md:w-7 md:h-7"/>
                                            </div>
                                            <div className="flex-grow">
                                                <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5 md:mb-1">Data da Reunião</p>
                                                <p className="text-base md:text-2xl font-black text-cross-primary capitalize leading-none">
                                                    {new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                                                        day: '2-digit',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <ChevronDown size={20} className={`transition-transform duration-300 text-slate-300 ${showCalendar ? 'rotate-180' : ''}`}/>
                                        </button>

                                        {showCalendar && (
                                            <div className="absolute top-full left-0 right-0 z-50 mt-4 bg-white border border-slate-100 rounded-[24px] md:rounded-[32px] shadow-2xl p-4 md:p-8 animate-in zoom-in-95 duration-200">
                                                <div className="flex items-center justify-between mb-6 md:mb-8 text-cross-primary">
                                                    <button type="button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                                                            className="p-2 md:p-3 hover:bg-slate-50 rounded-xl">
                                                        <ChevronLeft size={18} className="md:w-5 md:h-5"/>
                                                    </button>
                                                    <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em]">{currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                                                    <button type="button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                                                            className="p-2 md:p-3 hover:bg-slate-50 rounded-xl">
                                                        <ChevronRight size={18} className="md:w-5 md:h-5"/>
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                                                    {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                                                        <div key={d} className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase">{d}</div>
                                                    ))}
                                                </div>

                                                <div className="grid grid-cols-7 gap-1 md:gap-2">
                                                    {calendarDays.map((date, idx) => {
                                                        if (!date) return <div key={`empty-${idx}`} className="h-8 md:h-12"></div>;
                                                        const disabled = isBeforeToday(date) || date.getDay() === 0 || date.getDay() === 6;
                                                        const selected = isSelected(date);
                                                        return (
                                                            <button key={idx} type="button" disabled={disabled}
                                                                    onClick={() => {
                                                                        setFormData(p => ({...p, date: date.toISOString().split('T')[0], startTime: '', endTime: ''}));
                                                                        setShowCalendar(false);
                                                                    }}
                                                                    className={`h-8 md:h-12 rounded-lg md:rounded-2xl text-[10px] md:text-xs font-black transition-all flex items-center justify-center ${
                                                                        disabled ? 'text-slate-100 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-50'
                                                                    } ${selected ? `${roomAccentColor} text-white shadow-lg` : ''}`}
                                                            >
                                                                {date.getDate()}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-8">
                                        <div className="flex flex-col lg:flex-row gap-8">
                                            <div className="flex-1 space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                                                    <Clock size={16} className={roomAccentText}/> Início
                                                </label>
                                                <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 md:max-h-48 overflow-y-auto custom-scrollbar pr-1">
                                                    {startOptions.map(slot => (
                                                        <button key={slot} type="button" onClick={() => setFormData(p => ({...p, startTime: slot, endTime: ''}))}
                                                                className={`py-3 md:py-4 rounded-xl text-[10px] md:text-xs font-black transition-all border-2 ${
                                                                    formData.startTime === slot
                                                                        ? `${roomAccentColor} ${roomAccentBorder} text-white shadow-lg`
                                                                        : 'bg-white border-slate-100 text-slate-400 hover:border-cross-secondary hover:text-cross-secondary'
                                                                }`}
                                                        >
                                                            {slot}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex-1 space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                                                    <Clock size={16} className={roomAccentText}/> Fim
                                                </label>
                                                {!formData.startTime ? (
                                                    <div className="h-40 md:h-48 flex flex-col items-center justify-center bg-slate-50 rounded-2xl md:rounded-[24px] border border-dashed border-slate-200 text-slate-300 text-center p-6 space-y-2 md:space-y-3">
                                                        <Timer size={28} className="opacity-10 md:w-8 md:h-8" />
                                                        <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">Selecione o horário<br/>de entrada primeiro</p>
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 md:max-h-48 overflow-y-auto custom-scrollbar pr-1">
                                                        {endOptions.map(slot => (
                                                            <button key={slot} type="button" onClick={() => setFormData(p => ({...p, endTime: slot}))}
                                                                    className={`py-3 md:py-4 rounded-xl text-[10px] md:text-xs font-black transition-all border-2 ${
                                                                        formData.endTime === slot
                                                                            ? `${roomAccentColor} ${roomAccentBorder} text-white shadow-lg`
                                                                            : 'bg-white border-slate-100 text-slate-400 hover:border-cross-secondary hover:text-cross-secondary'
                                                                    }`}
                                                            >
                                                                {slot}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {formData.startTime && formData.endTime && (
                                            <div className="bg-cross-dark text-white p-5 md:p-6 rounded-2xl md:rounded-[24px] flex items-center justify-between animate-in zoom-in-95 duration-500 shadow-2xl">
                                                <div className="flex items-center gap-4 md:gap-5">
                                                    <div className={`w-12 h-12 md:w-14 md:h-14 ${roomAccentColor} rounded-xl md:rounded-2xl flex flex-col items-center justify-center shadow-lg text-white shrink-0`}>
                                                        <Timer size={18} className="mb-0.5 md:mb-1"/>
                                                        <span className="text-[10px] md:text-xs font-black">{duration}h</span>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] md:text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-1 md:mb-1.5">Resumo do Horário</p>
                                                        <div className="flex items-center gap-2 md:gap-3">
                                                            <span className="text-xl md:text-2xl font-black">{formData.startTime}</span>
                                                            <div className="w-4 md:w-6 h-1 bg-white/20 rounded-full"></div>
                                                            <span className="text-xl md:text-2xl font-black">{formData.endTime}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer Fixo do Modal - shrink-0 garante que ele não seja espremido pelo scroll do form */}
                        <div className="p-6 md:p-12 pt-4 md:pt-8 bg-white border-t border-slate-50 flex gap-4 md:gap-6 shrink-0 mt-auto">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep(1);
                                        setShowCalendar(false);
                                    }}
                                    className="px-6 md:px-12 py-4 md:py-5 border border-slate-100 text-slate-400 font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] rounded-xl md:rounded-2xl flex items-center justify-center gap-2 md:gap-3 hover:bg-slate-50 transition-all active:scale-95 shrink-0"
                                >
                                    <ChevronLeft size={18} className="md:w-5 md:h-5"/>
                                    <span className="hidden xs:inline">Voltar</span>
                                </button>
                            )}
                            <button
                                disabled={!isFormValid && step === 2}
                                type="submit"
                                className={`flex-grow py-4 md:py-5 ${roomAccentColor} text-white font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] rounded-xl md:rounded-2xl flex items-center justify-center gap-2 md:gap-3 hover:opacity-90 shadow-2xl transition-all active:scale-[0.98] disabled:opacity-30 disabled:grayscale`}
                            >
                                {step === 1 ? 'Continuar' : 'Confirmar Reserva'}
                                {step === 1 ? <ChevronRight size={18} className="md:w-5 md:h-5"/> : <CheckCircle2 size={18} className="md:w-5 md:h-5"/>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookingModal;
