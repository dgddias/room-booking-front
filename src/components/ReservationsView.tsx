
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Reservation, Room } from '../types';
import { Calendar, Clock, MapPin, Trash2, Users, ClipboardCheck, AlertCircle, X, Check, CalendarDays, Timer, Search, Filter, Eraser, ChevronLeft, ChevronRight, ChevronDown, History } from 'lucide-react';

interface ReservationsViewProps {
    reservations: Reservation[];
    rooms: Room[];
    onDelete: (id: string) => void;
}

const ReservationsView: React.FC<ReservationsViewProps> = ({ reservations, rooms, onDelete }) => {
    const [reservationToDelete, setReservationToDelete] = useState<string | null>(null);
    const [showPastReservations, setShowPastReservations] = useState(false);
    const calendarRef = useRef<HTMLDivElement>(null);

    // Estados para Filtros
    const [filterRoom, setFilterRoom] = useState<string>('all');
    const [filterDate, setFilterDate] = useState<string>('');
    const [filterSearch, setFilterSearch] = useState<string>('');

    // Estados para o Calendário Customizado
    const [showCalendar, setShowCalendar] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // Fechar calendário ao clicar fora
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
                setShowCalendar(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Lógica de Cores da Marca para o Calendário (Usando Ciano como destaque de busca)
    const accentColor = 'bg-cross-secondary';
    const accentText = 'text-cross-secondary';

    // Lógica de Geração dos Dias do Calendário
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

    const isSelected = (date: Date) => date.toISOString().split('T')[0] === filterDate;

    const isTodayDate = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    // Lógica de Filtragem e Agrupamento
    const filteredAndGroupedReservations = useMemo(() => {
        // Garantia de que reservations é um array para evitar erro "is not iterable"
        const safeReservations = Array.isArray(reservations) ? reservations : [];
        let filtered = [...safeReservations];

        const todayStr = new Date().toISOString().split('T')[0];

        if (!showPastReservations && !filterDate) {
            filtered = filtered.filter(res => res.date >= todayStr);
        }

        if (filterRoom !== 'all') {
            filtered = filtered.filter(res => res.roomId === filterRoom);
        }

        if (filterDate) {
            filtered = filtered.filter(res => res.date === filterDate);
        }

        if (filterSearch) {
            const search = filterSearch.toLowerCase();
            filtered = filtered.filter(res =>
                res.userName.toLowerCase().includes(search) ||
                res.description.toLowerCase().includes(search) ||
                res.id.toLowerCase().includes(search)
            );
        }

        const sorted = filtered.sort((a, b) => {
            const dateCompare = a.date.localeCompare(b.date);
            if (dateCompare !== 0) return dateCompare;
            return a.startTime.localeCompare(b.startTime);
        });

        const groups: Record<string, Reservation[]> = {};
        sorted.forEach(res => {
            if (!groups[res.date]) groups[res.date] = [];
            groups[res.date].push(res);
        });

        return Object.entries(groups).sort(([dateA], [dateB]) => dateA.localeCompare(dateB));
    }, [reservations, filterRoom, filterDate, filterSearch, showPastReservations]);

    const handleConfirmDelete = () => {
        if (reservationToDelete) {
            onDelete(reservationToDelete);
            setReservationToDelete(null);
        }
    };

    const clearFilters = () => {
        setFilterRoom('all');
        setFilterDate('');
        setFilterSearch('');
        setShowCalendar(false);
    };

    const hasActiveFilters = filterRoom !== 'all' || filterDate !== '' || filterSearch !== '';

    // Cálculo do total de eventos visíveis
    const totalEventsVisible = useMemo(() => {
        return filteredAndGroupedReservations.reduce((acc, [_, dayRes]) => acc + dayRes.length, 0);
    }, [filteredAndGroupedReservations]);

    return (
        <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-10">
            {/* Header da Agenda */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-200 pb-6 md:pb-10">
                <div className="space-y-1">
                    <h2 className="text-3xl md:text-4xl font-bold text-cross-primary tracking-tight">Agenda Geral</h2>
                    <p className="text-slate-400 text-sm md:text-base font-medium">Acompanhe todos os compromissos nos espaços.</p>
                </div>
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 w-full md:w-auto">
                    <button
                        onClick={() => setShowPastReservations(!showPastReservations)}
                        className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 flex items-center justify-center gap-2 ${
                            showPastReservations 
                            ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200' 
                            : 'bg-white border-cross-secondary text-cross-secondary hover:bg-cross-secondary/5'
                        }`}
                    >
                        <History size={16} />
                        {showPastReservations ? 'Esconder Passadas' : 'Ver Histórico'}
                    </button>
                    <div className="bg-cross-primary text-white px-5 py-3 rounded-2xl shadow-lg flex items-center justify-center md:justify-start gap-3">
                        <CalendarDays size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.1em]">{totalEventsVisible} Eventos</span>
                    </div>
                </div>
            </div>

            {/* Barra de Filtros */}
            <div className="bg-white p-4 md:p-6 rounded-[24px] md:rounded-[32px] border border-slate-100 shadow-sm space-y-4 md:space-y-6">
                <div className="flex items-center gap-2 mb-1">
                    <Filter size={14} className="text-cross-secondary" />
                    <h4 className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Filtros de Pesquisa</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                    {/* Busca por Nome/Pauta */}
                    <div className="relative group">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-cross-secondary transition-colors" />
                        <input
                            type="text"
                            placeholder="Buscar organizador ou pauta..."
                            value={filterSearch}
                            onChange={(e) => setFilterSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none focus:border-cross-secondary focus:ring-4 focus:ring-cross-secondary/5 transition-all text-xs md:text-sm font-bold placeholder:font-medium placeholder:text-slate-300"
                        />
                    </div>

                    {/* Filtro por Sala */}
                    <div className="relative">
                        <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                        <select
                            value={filterRoom}
                            onChange={(e) => setFilterRoom(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none focus:border-cross-secondary focus:ring-4 focus:ring-cross-secondary/5 transition-all text-xs md:text-sm font-bold appearance-none text-slate-600"
                        >
                            <option value="all">Todas as Salas</option>
                            {rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                            <ChevronDown size={16} />
                        </div>
                    </div>

                    {/* Filtro por Data */}
                    <div className="relative" ref={calendarRef}>
                        <button
                            onClick={() => setShowCalendar(!showCalendar)}
                            className={`w-full flex items-center gap-3 pl-11 pr-4 py-3.5 bg-slate-50 border rounded-xl md:rounded-2xl outline-none transition-all text-xs md:text-sm font-bold text-left ${
                                showCalendar ? 'border-cross-secondary ring-4 ring-cross-secondary/5' : 'border-slate-100'
                            } ${filterDate ? 'text-slate-600' : 'text-slate-300'}`}
                        >
                            <Calendar size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${showCalendar || filterDate ? 'text-cross-secondary' : 'text-slate-300'}`} />
                            {filterDate
                                ? new Date(filterDate + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
                                : 'Todas as Datas'
                            }
                            <ChevronDown size={16} className={`ml-auto transition-transform duration-300 ${showCalendar ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown do Calendário */}
                        {showCalendar && (
                            <div className="absolute top-full left-0 right-0 md:left-auto md:w-[320px] z-50 mt-2 bg-white border border-slate-100 rounded-[28px] shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                                <div className="flex items-center justify-between mb-6 text-cross-primary">
                                    <button type="button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                                        <ChevronLeft size={18} />
                                    </button>
                                    <span className="text-[9px] font-black uppercase tracking-widest">{currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                                    <button type="button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                                        <ChevronRight size={18} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                                    {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                                        <div key={d} className="text-[8px] font-black text-slate-300 uppercase">{d}</div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-7 gap-1">
                                    {calendarDays.map((date, idx) => {
                                        if (!date) return <div key={`empty-${idx}`} className="h-8"></div>;
                                        const selected = isSelected(date);
                                        const isToday = isTodayDate(date);
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => {
                                                    setFilterDate(date.toISOString().split('T')[0]);
                                                    setShowCalendar(false);
                                                }}
                                                className={`h-8 rounded-lg text-[9px] font-bold transition-all flex flex-col items-center justify-center relative ${
                                                    selected
                                                        ? `${accentColor} text-white shadow-md`
                                                        : isToday
                                                            ? `bg-slate-50 border-2 border-slate-200 ${accentText}`
                                                            : 'text-slate-500 hover:bg-slate-50'
                                                }`}
                                            >
                                                {date.getDate()}
                                                {isToday && !selected && (
                                                    <div className={`absolute bottom-1 w-1 h-1 rounded-full ${accentColor}`}></div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-4 pt-4 border-t border-slate-50">
                                    <button
                                        onClick={() => { setFilterDate(''); setShowCalendar(false); }}
                                        className="w-full py-2.5 bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-colors"
                                    >
                                        Remover Filtro de Data
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {hasActiveFilters && (
                    <div className="flex justify-center md:justify-end pt-1">
                        <button
                            onClick={clearFilters}
                            className="flex items-center gap-2 text-[9px] font-black text-cross-secondary uppercase tracking-widest hover:text-cross-primary transition-colors"
                        >
                            <Eraser size={12} />
                            Limpar Filtros
                        </button>
                    </div>
                )}
            </div>

            {/* Timeline de Reservas */}
            {filteredAndGroupedReservations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center animate-in fade-in duration-700">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-6">
                        {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                        <Search className="w-8 h-8 md:w-10 md:h-10" />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-cross-primary mb-2">Nenhum resultado</h3>
                    <p className="text-slate-400 text-xs md:text-sm max-w-[240px] md:max-w-xs mx-auto font-medium">Ajuste seus filtros para encontrar outros horários.</p>
                    <button onClick={clearFilters} className="mt-6 text-[10px] font-black text-cross-secondary uppercase tracking-widest underline underline-offset-4">Limpar Filtros</button>
                </div>
            ) : (
                <div className="space-y-12 md:space-y-16">
                    {filteredAndGroupedReservations.map(([date, dayReservations]) => {
                        const isToday = date === new Date().toISOString().split('T')[0];

                        return (
                            <div key={date} className="relative">
                                {/* Header do Dia */}
                                <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8 sticky top-[80px] z-10 py-2 bg-cross-light/95 backdrop-blur-md">
                                    <div className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[9px] md:text-[11px] font-black uppercase tracking-widest border-2 shrink-0 ${
                                        isToday ? 'bg-cross-secondary border-cross-secondary text-white shadow-lg shadow-cyan-100' : 'bg-white border-slate-100 text-slate-400'
                                    }`}>
                                        {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                                    </div>
                                    <h3 className="text-lg md:text-xl font-bold text-cross-primary capitalize truncate">
                                        {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}
                                    </h3>
                                    {isToday && (
                                        <span className="bg-red-50 text-red-500 text-[8px] md:text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-widest shrink-0">Hoje</span>
                                    )}
                                    <div className="flex-grow h-px bg-slate-200/50"></div>
                                </div>

                                {/* Lista de Reservas do Dia */}
                                <div className="ml-4 md:ml-6 border-l-2 border-slate-100 space-y-4">
                                    {dayReservations.map((res) => {
                                        const room = rooms.find(r => r.id === res.roomId);
                                        const isSmall = res.roomId === 'sala-pequena';
                                        const roomColor = isSmall ? 'bg-cross-secondary' : 'bg-cross-primary';
                                        const roomText = isSmall ? 'text-cross-secondary' : 'text-cross-primary';
                                        const roomBorder = isSmall ? 'border-cross-secondary' : 'border-cross-primary';

                                        return (
                                            <div key={res.id} className="relative pl-6 md:pl-10 group">
                                                {/* Indicador na Timeline */}
                                                <div className={`absolute left-[-7px] top-8 md:top-1/2 md:-translate-y-1/2 w-3.5 h-3.5 rounded-full border-4 border-white shadow-sm transition-transform group-hover:scale-125 ${roomColor}`}></div>

                                                {/* Card da Reserva */}
                                                <div className="bg-white border border-slate-100 rounded-[20px] md:rounded-[28px] p-4 md:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 transition-all hover:shadow-xl hover:border-slate-200">

                                                    {/* Horário (Destaque no Mobile) */}
                                                    <div className={`w-full md:w-44 shrink-0 flex flex-row items-center justify-between p-3 md:p-4 rounded-xl md:rounded-2xl border-2 bg-slate-50/50 ${roomBorder} ${roomText}`}>
                                                        <div className="flex items-center gap-2">
                                                            <Clock size={14} className="md:hidden" />
                                                            <span className="text-xs md:text-lg font-black leading-none">{res.startTime}</span>
                                                        </div>
                                                        <div className={`hidden md:block w-4 h-1 my-2 opacity-20 ${roomColor}`}></div>
                                                        <div className="md:hidden text-xs opacity-20 font-black">ÀS</div>
                                                        <span className="text-xs md:text-lg font-black leading-none">{res.endTime}</span>
                                                    </div>

                                                    {/* Info Principal */}
                                                    <div className="flex-grow min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                                            <span className="text-[8px] md:text-[9px] font-black text-slate-300 uppercase tracking-widest shrink-0">REF: {res.id}</span>
                                                            <div className={`px-2 py-0.5 rounded-md text-[8px] md:text-[9px] font-black uppercase tracking-wider text-white ${roomColor} truncate max-w-[140px] md:max-w-[240px]`}>
                                                                {room?.name}
                                                            </div>
                                                        </div>
                                                        <h4 className="text-base md:text-xl font-bold text-cross-primary mb-2 line-clamp-2 leading-tight group-hover:text-cross-secondary transition-colors">
                                                            {res.description}
                                                        </h4>
                                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                                            <div className="flex items-center gap-1.5 text-[11px] md:text-xs text-slate-400 font-bold">
                                                                {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                                                <Users className={`w-3 h-3 md:w-3.5 md:h-3.5 ${roomText}`} />
                                                                {res.participants}p
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-[11px] md:text-xs text-slate-400 font-bold truncate max-w-[150px]">
                                                                {/* Fixed: Removed invalid 'md:size' prop and used className for responsive sizing */}
                                                                <Timer className={`w-3 h-3 md:w-3.5 md:h-3.5 ${roomText}`} />
                                                                {res.userName}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Status e Ações */}
                                                    <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 border-t md:border-t-0 md:border-l border-slate-100/50 pt-3 md:pt-0 md:pl-6">
                                                        <div className="flex items-center gap-2">
                                                            {res.needsPrep ? (
                                                                <div className="flex items-center gap-1.5 text-[9px] md:text-[10px] font-black text-amber-500 uppercase">
                                                                    <AlertCircle size={14} />
                                                                    <span className="hidden sm:inline">Preparo</span>
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-1.5 text-[9px] md:text-[10px] font-black text-emerald-500 uppercase">
                                                                    <ClipboardCheck size={14} />
                                                                    <span className="hidden sm:inline">Pronta</span>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <button
                                                            onClick={() => setReservationToDelete(res.id)}
                                                            className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                        >
                                                            <Trash2 size={20} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal de Confirmação Minimalista */}
            {reservationToDelete && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setReservationToDelete(null)}></div>
                    <div className="relative bg-white w-full max-w-[340px] md:max-w-sm rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95 duration-300 text-center">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <AlertCircle size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-cross-primary mb-2">Remover reserva?</h3>
                        <p className="text-sm text-slate-400 mb-8 font-medium">Esta ação liberará o horário na agenda para outros usuários.</p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleConfirmDelete}
                                className="w-full py-4 bg-red-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-100"
                            >
                                Confirmar Exclusão
                            </button>
                            <button
                                onClick={() => setReservationToDelete(null)}
                                className="w-full py-4 bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all"
                            >
                                Manter
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReservationsView;
