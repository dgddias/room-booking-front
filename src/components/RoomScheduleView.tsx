
import React, { useMemo, useState } from 'react';
import { Reservation, Room } from '../types';
import { Calendar, Clock, User, ArrowLeft, Info, CalendarCheck, History } from 'lucide-react';

interface RoomScheduleViewProps {
    room: Room;
    reservations: Reservation[];
    onBack: () => void;
}

const RoomScheduleView: React.FC<RoomScheduleViewProps> = ({ room, reservations, onBack }) => {
    const [showPast, setShowPast] = useState(false);

    const groupedReservations = useMemo(() => {
        const groups: Record<string, Reservation[]> = {};
        const safeReservations = Array.isArray(reservations) ? reservations : [];
        const todayStr = new Date().toISOString().split('T')[0];

        // Ordenar todas as reservas
        let sorted = [...safeReservations].sort((a, b) => {
            const dateCompare = a.date.localeCompare(b.date);
            if (dateCompare !== 0) return dateCompare;
            return a.startTime.localeCompare(b.startTime);
        });

        if (!showPast) {
            sorted = sorted.filter(res => res.date >= todayStr);
        }

        sorted.forEach(res => {
            if (!groups[res.date]) groups[res.date] = [];
            groups[res.date].push(res);
        });

        return Object.entries(groups).sort(([dateA], [dateB]) => dateA.localeCompare(dateB));
    }, [reservations, showPast]);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-8">
                <div className="flex items-center gap-6">
                    <button
                        onClick={onBack}
                        className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-cross-primary hover:border-cross-primary rounded-2xl transition-all shadow-sm group"
                    >
                        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-cross-secondary uppercase tracking-widest">Agenda da Sala</span>
                        </div>
                        <h2 className="text-3xl font-bold text-cross-primary">{room.name}</h2>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowPast(!showPast)}
                        className={`px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border-2 transition-all flex items-center gap-2 ${
                            showPast 
                            ? 'bg-slate-100 border-slate-200 text-slate-500' 
                            : 'bg-white border-cross-secondary text-cross-secondary hover:bg-cross-secondary/5'
                        }`}
                    >
                        <History size={14} />
                        {showPast ? 'Ocultar Passadas' : 'Ver Histórico'}
                    </button>
                    <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="p-2 bg-blue-50 text-cross-secondary rounded-lg">
                            <Info size={20} />
                        </div>
                        <div className="text-sm">
                            <p className="font-bold text-slate-700">Capacidade</p>
                            <p className="text-slate-500">{room.capacity} pessoas</p>
                        </div>
                    </div>
                </div>
            </div>

            {groupedReservations.length === 0 ? (
                <div className="bg-white rounded-[32px] p-16 text-center border border-slate-100 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-6">
                        <CalendarCheck size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-cross-primary mb-2">Agenda Livre</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">
                        {showPast 
                            ? "Não há registros de reuniões nesta sala." 
                            : "Esta sala não possui reservas futuras no momento. Aproveite para agendar seu horário!"}
                    </p>
                    {!showPast && (
                        <button
                            onClick={onBack}
                            className="mt-8 px-8 py-3 bg-cross-primary text-white font-bold rounded-xl hover:bg-opacity-90 transition-all shadow-lg shadow-blue-100"
                        >
                            Voltar e Reservar
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-10">
                    {groupedReservations.map(([date, dayReservations]) => (
                        <div key={date} className="relative pl-8 border-l-2 border-slate-200 space-y-6">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-cross-secondary border-4 border-white shadow-sm"></div>

                            <h3 className="text-lg font-bold text-cross-primary flex items-center gap-2">
                                {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                                {date === new Date().toISOString().split('T')[0] && (
                                    <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded ml-2 uppercase">Hoje</span>
                                )}
                            </h3>

                            <div className="grid grid-cols-1 gap-4">
                                {dayReservations.map((res) => (
                                    <div
                                        key={res.id}
                                        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-cross-secondary transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 h-16 bg-slate-50 rounded-xl flex flex-col items-center justify-center text-cross-primary border border-slate-100">
                                                <span className="text-[10px] font-black text-cross-secondary uppercase tracking-tighter">Período</span>
                                                <span className="text-sm font-bold leading-tight">{res.startTime} - {res.endTime}</span>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-cross-primary text-lg">{res.description}</h4>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                        <User size={14} className="text-slate-400" />
                                                        {res.userName}
                                                    </span>
                                                    <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                        <Calendar size={14} className="text-slate-400" />
                                                        Ref: {res.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        {res.needsPrep && (
                                            <div className="bg-amber-50 text-amber-600 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-tight flex items-center gap-2 border border-amber-100 self-start sm:self-center">
                                                <Info size={14} />
                                                Requer Preparo
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RoomScheduleView;
