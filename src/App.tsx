import React, {useState, useEffect} from 'react';
import {ViewState, Reservation, Room, CreateReservationRequest} from './types.ts';
import {ROOMS} from './constants.ts';
import RoomList from './components/RoomList.tsx';
import BookingModal from './components/BookingModal.tsx';
import ReservationsView from './components/ReservationsView.tsx';
import RoomScheduleView from './components/RoomScheduleView.tsx';

import {Package, CalendarCheck, Home, Loader2, AlertTriangle} from 'lucide-react';
import logoSymbol from "@/src/assets/images/symbol-cross.svg";
import Header2 from "@/src/components/Header2.tsx";
import {api} from "@/src/services/api.ts";

// URL do Backend (Substitua pela sua URL real)
const API_URL = 'http://localhost:3001';

const App: React.FC = () => {
    const [view, setView] = useState<ViewState>('HOME');
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [viewingScheduleRoom, setViewingScheduleRoom] = useState<Room | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reservations, setReservations] = useState<Reservation[]>([])

    {/*
    const [reservations, setReservations] = useState<Reservation[]>(() => {
       // const saved = localStorage.getItem('cross_reservations');
       // return saved ? JSON.parse(saved) : [];
    });
    */}



    // Busca inicial do backend
    useEffect(() => {
        const fetchReservations = async () => {
            setIsLoading(true);
            try {
                const {data} = await api.get(`/reservations`);
                setReservations(data.reservations);
                console.log('Reservas carregadas com sucesso:', data);
                console.log('Tentando sincronizar com backend...');
            } catch (err) {
                console.error('Erro ao buscar reservas do servidor:', err);
                setError('Não foi possível sincronizar com o servidor. Usando dados locais.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchReservations();
    }, []);

    // Persistência Local de Fallback
    // useEffect com local storage para salvar as reservas no navegador

    const handleBookRoom = (room: Room) => {
        setSelectedRoom(room);
    };

    const handleViewSchedule = (room: Room) => {
        setViewingScheduleRoom(room);
        setView('ROOM_SCHEDULE');
    };

    const handleConfirmBooking = async (reservationData: Omit<Reservation, 'id' | 'createdAt'>) => {
        setIsLoading(true);
        const newReservation: CreateReservationRequest = {
            ...reservationData,
        };

        try {

            const {data} = await api.post(`/reservations`, newReservation);

            setReservations(prev => [...prev, data.reservation]);
            setSelectedRoom(null);
            setView('RESERVATIONS');

            //console.log('Reserva enviada com sucesso ao backend:', newReservation);
        } catch (err) {
            console.error("Erro ao salvar reserva no backend:", err);
            setError("Não foi possível salvar a reserva. Tente novamente.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteReservation = async (id: string) => {
        setIsLoading(true);
        try {
            // Notifica backend da exclusão
            await api.delete(`/reservations/${id}`);
            setReservations(prev => prev.filter(r => r.id !== id));
            console.log(`Reserva ${id} removida do backend`);
        } catch (err) {
            console.error('Erro ao deletar no backend:', err);
            setReservations(prev => prev.filter(r => r.id !== id));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-cross-light text-slate-800">
            <Header2 currentView={view} setView={(v) => {
                setView(v);
                setViewingScheduleRoom(null);
            }}/>

            {/* Overlay de Loading Global */}
            {isLoading && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-[2px] z-[100] flex items-center justify-center">
                    <div
                        className="bg-white p-8 rounded-[32px] shadow-2xl flex flex-col items-center gap-4 border border-slate-100">
                        <Loader2 size={40} className="text-cross-secondary animate-spin"/>
                        <p className="text-[10px] font-black text-cross-primary uppercase tracking-widest">Sincronizando...</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="bg-amber-50 border-b border-amber-100 py-3">
                    <div className="container mx-auto px-4 flex items-center justify-center gap-3 text-amber-600">
                        <AlertTriangle size={16}/>
                        <span className="text-xs font-bold uppercase tracking-tight">{error}</span>
                        <button onClick={() => setError(null)} className="ml-4 hover:text-amber-800">
                            <Package size={14}/>
                        </button>
                    </div>
                </div>
            )}

            <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
                {view === 'HOME' && (
                    <div className="space-y-12">
                        <div className="max-w-3xl">
                            <h2 className="text-4xl font-bold text-cross-primary mb-4">Reserve o espaço ideal para sua
                                produtividade</h2>
                            <p className="text-lg text-slate-600">
                                Escolha entre nossas salas de reunião equipadas com a melhor conectividade para garantir
                                o sucesso do seu encontro.
                            </p>
                        </div>

                        <RoomList rooms={ROOMS} onBook={handleBookRoom} onViewSchedule={handleViewSchedule}/>

                        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
                                <div className="p-3 bg-blue-50 text-cross-secondary rounded-xl">
                                    <Package size={24}/>
                                </div>
                                <div>
                                    <h4 className="font-bold text-cross-primary mb-1">Equipadas</h4>
                                    <p className="text-sm text-slate-500">Tudo pronto: de quadros brancos a projetores
                                        4K.</p>
                                </div>
                            </div>
                            <div
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
                                <div className="p-3 bg-blue-50 text-cross-secondary rounded-xl">
                                    <CalendarCheck size={24}/>
                                </div>
                                <div>
                                    <h4 className="font-bold text-cross-primary mb-1">Fácil Gestão</h4>
                                    <p className="text-sm text-slate-500">Agende em segundos e receba confirmação
                                        instantânea.</p>
                                </div>
                            </div>
                            <div
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
                                <div className="p-3 bg-blue-50 text-cross-secondary rounded-xl">
                                    <Home size={24}/>
                                </div>
                                <div>
                                    <h4 className="font-bold text-cross-primary mb-1">Flexíveis</h4>
                                    <p className="text-sm text-slate-500">Horários das 08:00 às 17:00, de segunda a
                                        sexta.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {view === 'RESERVATIONS' && (
                    <ReservationsView
                        reservations={reservations}
                        rooms={ROOMS}
                        onDelete={handleDeleteReservation}
                    />
                )}

                {view === 'ROOM_SCHEDULE' && viewingScheduleRoom && (
                    <RoomScheduleView
                        room={viewingScheduleRoom}
                        reservations={reservations.filter(r => r.roomId === viewingScheduleRoom.id)}
                        onBack={() => setView('HOME')}
                    />
                )}
            </main>

            {selectedRoom && (
                <BookingModal
                    room={selectedRoom}
                    existingReservations={reservations}
                    onClose={() => setSelectedRoom(null)}
                    onConfirm={handleConfirmBooking}
                />
            )}

            <footer className="bg-white border-t border-slate-100 py-8">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <img
                            src={logoSymbol}
                            alt="Cross Connection Logo"
                            className="hidden sm:block w-12 transition-transform group-hover:scale-105"
                        />
                    </div>
                    <div className="text-center md:text-right">
                        <p className="text-slate-400 text-sm">© 2026 Cross Connection. Todos os direitos reservados.</p>
                        <p className="text-[10px] font-black text-cross-secondary uppercase tracking-[0.2em] mt-1">Developed
                            by Dias</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;
