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
        return existingReservations.filter(r => r.roomId === room.id && r.date === formData.date);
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
        if (step < 2) setStep(2);
        else onConfirm({...formData, roomId: room.id});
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
                className="relative bg-white w-full max-w-4xl rounded-[32px] md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[95vh] md:max-h-[90vh]">

                {/* Progress Sidebar / Header on Mobile */}
                <div className="bg-cross-dark text-white p-6 md:p-10 md:w-80 flex flex-col shrink-0">
                    <div className="mb-6 md:mb-12">
                        <h4 className="text-[10px] font-black text-white/70 tracking-[0.3em] uppercase mb-2 md:mb-4">Módulo
                            de Reserva</h4>
                        <div className="space-y-2 md:space-y-3">
                            <h3 className="text-xl md:text-2xl font-bold font-heading leading-tight">{room.name}</h3>
                            <div className={`h-1 md:h-1.5 w-12 md:w-16 rounded-full ${roomAccentColor}`}></div>
                        </div>
                    </div>

                    <div
                        className="flex flex-row md:flex-col gap-4 md:gap-10 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 scrollbar-hide">
                        {[
                            {id: 1, label: 'Identificação', desc: 'Quem está reservando?', icon: User},
                            {id: 2, label: 'Agendamento', desc: 'Data e horários', icon: Calendar}
                        ].map(s => (
                            <div key={s.id}
                                 className={`flex gap-3 md:gap-5 transition-all duration-500 shrink-0 ${step === s.id ? 'opacity-100 translate-x-1' : 'opacity-20'}`}>
                                <div
                                    className={`w-9 h-9 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 transition-all ${step === s.id ? `${roomAccentColor} text-white shadow-lg` : 'bg-white/5 text-white'}`}>
                                    <s.icon size={18}/>
                                </div>
                                <div className="flex flex-col justify-center">
                                    <p className="text-[9px] font-black text-white/70 uppercase tracking-widest mb-0.5">Passo {s.id}</p>
                                    <p className="font-bold text-xs md:text-sm leading-tight">{s.label}</p>
                                    <p className="hidden md:block text-[10px] text-white/70 font-medium leading-tight mt-1">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden md:block mt-auto pt-8 border-t border-white/5">
                        <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div
                                className={`w-2 h-2 rounded-full ${isSmall ? 'bg-cross-secondary animate-pulse' : 'bg-white/20'}`}></div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">Conexão Ativa</span>
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-grow p-6 md:p-12 flex flex-col overflow-y-auto custom-scrollbar bg-white relative">
                    <button onClick={onClose}
                            className="absolute top-4 right-4 md:top-8 md:right-8 p-2 md:p-3 text-slate-300 hover:text-cross-primary hover:bg-slate-50 rounded-2xl transition-all z-10">
                        <X size={24}/>
                    </button>

                    <form onSubmit={handleSubmit} className="flex-grow flex flex-col">
                        {step === 1 && (
                            <div
                                className="space-y-6 md:space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <header>
                                    <div
                                        className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-lg border border-slate-100 mb-2 md:mb-4">
                                        <div className={`w-2 h-2 rounded-full ${roomAccentColor}`}></div>
                                        <span
                                            className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Informações Iniciais</span>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-bold text-cross-primary mb-1 md:mb-2">Quem
                                        irá participar?</h2>
                                    <p className="text-slate-400 text-sm">Insira os dados do organizador e o motivo da
                                        reunião.</p>
                                </header>

                                <div className="space-y-6 md:space-y-8">
                                    <div className="space-y-2 md:space-y-3">
                                        <label
                                            className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Seu
                                            Nome</label>
                                        <div className="relative group">
                                            <User size={18}
                                                  className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:${roomAccentText} transition-colors`}/>
                                            <input
                                                required
                                                type="text"
                                                value={formData.userName}
                                                onChange={e => setFormData(p => ({...p, userName: e.target.value}))}
                                                placeholder="Ex: João Silva"
                                                className={`w-full pl-12 pr-4 py-4 md:py-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none transition-all text-cross-primary font-bold placeholder:text-slate-300 placeholder:font-medium text-sm md:text-base ${roomAccentRing} ${roomAccentFocusBorder}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2 md:space-y-3">
                                        <label
                                            className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Assunto
                                            / Pauta</label>
                                        <div className="relative group">
                                            <FileText size={18}
                                                      className={`absolute left-4 top-6 text-slate-300 group-focus-within:${roomAccentText} transition-colors`}/>
                                            <textarea
                                                required
                                                rows={2}
                                                value={formData.description}
                                                onChange={e => setFormData(p => ({...p, description: e.target.value}))}
                                                placeholder="Sobre o que será a reunião?"
                                                className={`w-full pl-12 pr-4 py-4 md:py-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none transition-all resize-none text-cross-primary font-bold placeholder:text-slate-300 placeholder:font-medium text-sm md:text-base ${roomAccentRing} ${roomAccentFocusBorder}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                                        <div className="space-y-2 md:space-y-3">
                                            <label
                                                className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Número
                                                de Pessoas</label>
                                            <div
                                                className={`flex items-center bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl overflow-hidden transition-all ${roomAccentRing} ${roomAccentFocusBorder}`}>
                                                <button type="button" onClick={() => setFormData(p => ({
                                                    ...p,
                                                    participants: Math.max(1, p.participants - 1)
                                                }))}
                                                        className={`p-4 md:p-5 ${roomAccentText} hover:bg-white transition-colors`}>
                                                    <Minus size={18}/>
                                                </button>
                                                <input type="number" readOnly value={formData.participants}
                                                       className={`w-full bg-transparent text-center font-black ${roomAccentText} outline-none text-lg md:text-xl`}/>
                                                <button type="button" onClick={() => setFormData(p => ({
                                                    ...p,
                                                    participants: Math.min(room.capacity, p.participants + 1)
                                                }))}
                                                        className={`p-4 md:p-5 ${roomAccentText} hover:bg-white transition-colors`}>
                                                    <Plus size={18}/>
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2 md:space-y-3 flex flex-col justify-end">
                                            <div
                                                onClick={() => setFormData(p => ({...p, needsPrep: !p.needsPrep}))}
                                                className={`flex items-center gap-4 cursor-pointer p-4 md:p-5 rounded-2xl md:rounded-3xl border-2 transition-all ${
                                                    formData.needsPrep ? `bg-white ${roomAccentBorder}` : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                                                }`}
                                            >
                                                <div
                                                    className={`w-6 h-6 md:w-7 md:h-7 rounded-lg md:rounded-xl flex items-center justify-center shrink-0 transition-all ${
                                                        formData.needsPrep ? roomAccentColor + ' text-white shadow-md' : 'bg-slate-200 text-transparent'
                                                    }`}>
                                                    <Check size={14} strokeWidth={4}/>
                                                </div>
                                                <span
                                                    className={`text-xs md:text-sm font-black transition-colors ${formData.needsPrep ? 'text-cross-primary' : 'text-slate-400'}`}>Requer Preparo</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div
                                className="space-y-6 md:space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <header>
                                    <div
                                        className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-lg border border-slate-100 mb-2 md:mb-4">
                                        <div className={`w-2 h-2 rounded-full ${roomAccentColor}`}></div>
                                        <span
                                            className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cronograma</span>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-bold text-cross-primary mb-1 md:mb-2">Quando
                                        será?</h2>
                                    <p className="text-slate-400 text-sm">Escolha o dia e o intervalo de tempo na
                                        agenda.</p>
                                </header>

                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setShowCalendar(!showCalendar)}
                                        className="w-full p-4 md:p-4 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl flex items-center gap-3 md:gap-5 hover:shadow-md transition-all group text-left"
                                    >
                                        <div
                                            className={`w-10 h-10 md:w-8 md:h-8 bg-white ${roomAccentText} rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm group-hover:${roomAccentColor} group-hover:text-white transition-colors shrink-0`}>
                                            {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                            <Calendar size={20} className="md:w-7 md:h-7"/>
                                        </div>
                                        <div className="flex-grow">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5 md:mb-1">Data
                                                da Reserva</p>
                                            <p className="text-sm md:text-xl font-black text-cross-primary capitalize leading-tight">
                                                {new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <ChevronDown size={20}
                                                     className={`transition-transform duration-300 text-slate-300 ${showCalendar ? 'rotate-180' : ''}`}/>
                                    </button>

                                    {showCalendar && (
                                        <div
                                            className="absolute top-full left-0 right-0 z-30 mt-2 bg-white border border-slate-100 rounded-2xl md:rounded-[32px] shadow-2xl p-4 md:p-8 animate-in zoom-in-95 duration-200">
                                            <div
                                                className="flex items-center justify-between mb-4 md:mb-8 text-cross-primary">
                                                <button type="button"
                                                        onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                                                        className="p-2 md:p-3 hover:bg-slate-50 rounded-xl">
                                                    {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                                    <ChevronLeft size={20} className="md:w-6 md:h-6"/>
                                                </button>
                                                <span
                                                    className="text-[10px] md:text-sm font-black uppercase tracking-widest px-2">{currentMonth.toLocaleDateString('pt-BR', {
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}</span>
                                                <button type="button"
                                                        onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                                                        className="p-2 md:p-3 hover:bg-slate-50 rounded-xl">
                                                    {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                                    <ChevronRight size={20} className="md:w-6 md:h-6"/>
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-7 gap-1 md:gap-3 mb-2 text-center">
                                                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                                                    <div key={d}
                                                         className="text-[9px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest">{d}</div>
                                                ))}
                                            </div>

                                            <div className="grid grid-cols-7 gap-1 md:gap-2">
                                                {calendarDays.map((date, idx) => {
                                                    if (!date) return <div key={`empty-${idx}`}
                                                                           className="h-8 md:h-12"></div>;
                                                    const disabled = isBeforeToday(date) || date.getDay() === 0 || date.getDay() === 6;
                                                    const selected = isSelected(date);
                                                    return (
                                                        <button key={idx} type="button" disabled={disabled}
                                                                onClick={() => {
                                                                    setFormData(p => ({
                                                                        ...p,
                                                                        date: date.toISOString().split('T')[0],
                                                                        startTime: '',
                                                                        endTime: ''
                                                                    }));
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

                                <div className="space-y-6">
                                    <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
                                        <div className="flex-1 space-y-3">
                                            <label
                                                className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                                                <Clock size={14} className={roomAccentText}/>
                                                Entrada
                                            </label>
                                            <div
                                                className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-32 md:max-h-40 overflow-y-auto custom-scrollbar pr-1">
                                                {startOptions.map(slot => (
                                                    <button
                                                        key={slot}
                                                        type="button"
                                                        onClick={() => setFormData(p => ({
                                                            ...p,
                                                            startTime: slot,
                                                            endTime: ''
                                                        }))}
                                                        className={`py-2.5 md:py-3.5 rounded-xl md:rounded-2xl text-[10px] md:text-xs font-black transition-all border-2 ${
                                                            formData.startTime === slot
                                                                ? `${roomAccentColor} ${roomAccentBorder} text-white shadow-md`
                                                                : 'bg-white border-slate-100 text-slate-400 hover:border-cross-secondary hover:text-cross-secondary'
                                                        }`}
                                                    >
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-3">
                                            <label
                                                className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                                                <Clock size={14} className={roomAccentText}/>
                                                Saída
                                            </label>
                                            {!formData.startTime ? (
                                                <div
                                                    className="h-32 md:h-40 flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-300 text-center p-4 space-y-2">
                                                    <Clock size={20} className="opacity-10"/>
                                                    <p className="text-[9px] font-black uppercase tracking-widest leading-tight">Escolha
                                                        o início</p>
                                                </div>
                                            ) : (
                                                <div
                                                    className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-32 md:max-h-40 overflow-y-auto custom-scrollbar pr-1">
                                                    {endOptions.map(slot => (
                                                        <button
                                                            key={slot}
                                                            type="button"
                                                            onClick={() => setFormData(p => ({...p, endTime: slot}))}
                                                            className={`py-2.5 md:py-3.5 rounded-xl md:rounded-2xl text-[10px] md:text-xs font-black transition-all border-2 ${
                                                                formData.endTime === slot
                                                                    ? `${roomAccentColor} ${roomAccentBorder} text-white shadow-md`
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
                                        <div
                                            className="bg-slate-900 text-white p-4 md:p-4 rounded-2xl md:rounded-3xl flex items-center justify-between animate-in zoom-in-95 duration-500 shadow-xl">
                                            <div className="flex items-center gap-3 md:gap-4">
                                                <div
                                                    className={`w-10 h-10 md:w-12 md:h-12 ${roomAccentColor} rounded-xl flex flex-col items-center justify-center shadow-md text-white shrink-0`}>
                                                    {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                                    <Timer size={16} className="mb-0.5 md:w-[18px] md:h-[18px]"/>
                                                    <span
                                                        className="text-[9px] md:text-[10px] font-black">{duration}h</span>
                                                </div>
                                                <div>
                                                    <p className="text-[8px] md:text-[9px] font-black text-white/70 uppercase tracking-[0.3em] mb-0.5 md:mb-1">Resumo
                                                        do Período</p>
                                                    <div className="flex items-center gap-2 md:gap-3">
                                                        <span
                                                            className="text-base md:text-lg font-black">{formData.startTime}</span>
                                                        <div
                                                            className="w-3 md:w-4 h-0.5 bg-white/10 rounded-full"></div>
                                                        <span
                                                            className="text-base md:text-lg font-black">{formData.endTime}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div
                            className="mt-8 md:mt-auto pt-4 md:pt-8 flex gap-3 md:gap-4 border-t border-slate-50 md:border-0">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep(1);
                                        setShowCalendar(false);
                                    }}
                                    className="px-6 md:px-8 py-4 md:py-5 border border-slate-100 text-slate-400 font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] rounded-xl md:rounded-2xl flex items-center justify-center gap-2 md:gap-3 hover:bg-slate-50 transition-all active:scale-95 shrink-0"
                                >
                                    <ChevronLeft size={18}/>
                                    <span className="hidden sm:inline">Voltar</span>
                                </button>
                            )}
                            <button
                                disabled={!isFormValid && step === 2}
                                type="submit"
                                className={`flex-grow py-4 md:py-5 ${roomAccentColor} text-white font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] rounded-xl md:rounded-2xl flex items-center justify-center gap-2 md:gap-3 hover:opacity-90 shadow-xl transition-all active:scale-[0.98] disabled:opacity-30 disabled:grayscale`}
                            >
                                {step === 1 ? 'Prosseguir' : 'Confirmar Reserva'}
                                {step === 1 ? <ChevronRight size={18}/> : <CheckCircle2 size={18}/>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookingModal;
