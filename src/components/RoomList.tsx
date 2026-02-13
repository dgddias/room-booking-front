
import React from 'react';
import { Room } from '@/src/types.ts';
import { Users, Wifi, Tv, Wind, Coffee, ArrowRight, CalendarSearch } from 'lucide-react';

interface RoomListProps {
  rooms: Room[];
  onBook: (room: Room) => void;
  onViewSchedule: (room: Room) => void;
}

const RoomList: React.FC<RoomListProps> = ({ rooms, onBook, onViewSchedule }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {rooms.map((room) => {
        const isSmall = room.id === 'sala-pequena';
        const colorClass = isSmall ? 'text-cross-secondary' : 'text-cross-primary';
        const borderClass = isSmall ? 'border-cross-secondary' : 'border-cross-primary';
        const bgClass = isSmall ? 'bg-cross-secondary' : 'bg-cross-primary';

        return (
          <div 
            key={room.id}
            className="group bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 flex flex-col"
          >
            <div className="relative h-72 overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-1.5 z-10 ${bgClass}`}></div>
              <img 
                src={room.imageUrl} 
                alt={room.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-6 left-6 flex gap-2">
                <span className="bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-2xl text-[10px] font-black text-cross-primary shadow-lg flex items-center gap-2 uppercase tracking-widest">
                  <Users size={14} className={colorClass} />
                  Até {room.capacity} pessoas
                </span>
              </div>
            </div>
            
            <div className="p-10 flex-grow flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-3 h-3 rounded-full ${bgClass}`}></div>
                <h3 className="text-2xl font-bold text-cross-primary">{room.name}</h3>
              </div>
              
              <p className="text-slate-500 mb-8 leading-relaxed font-medium line-clamp-3">{room.description}</p>
              
              <div className="flex flex-wrap gap-3 mb-10">
                {room.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] font-black text-slate-400 bg-slate-50 px-4 py-2 rounded-xl uppercase tracking-widest border border-slate-100">
                    {feature.toLowerCase().includes('wi-fi') && <Wifi size={14} className={colorClass} />}
                    {feature.toLowerCase().includes('tv') && <Tv size={14} className={colorClass} />}
                    {feature.toLowerCase().includes('projetor') && <Tv size={14} className={colorClass} />}
                    {feature.toLowerCase().includes('ar') && <Wind size={14} className={colorClass} />}
                    {feature.toLowerCase().includes('coffee') && <Coffee size={14} className={colorClass} />}
                    {feature}
                  </div>
                ))}
              </div>

              <div className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => onViewSchedule(room)}
                  className="w-full bg-slate-50 text-slate-600 hover:bg-slate-100 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 border border-slate-100"
                >
                  <CalendarSearch size={18} />
                  Ver Agenda
                </button>
                <button
                  onClick={() => onBook(room)}
                  className={`w-full ${bgClass} text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-900/10`}
                >
                  Reservar
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RoomList;
