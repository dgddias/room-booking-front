
import { Room, RoomType } from './types.ts';

export const ROOMS: Room[] = [
  {
    id: 'sala-pequena',
    name: 'Sala de Foco (Pequena)',
    type: RoomType.SMALL,
    capacity: 4,
    description: 'Ambiente reservado e tecnológico, ideal para sprints criativas, chamadas de vídeo ou alinhamentos rápidos.',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200',
    features: ['Smart TV 42"', 'Quadro Branco', 'Ar Condicionado', 'Wi-Fi 6G'],
    color: '#00B7F1', // Cyan
    themeClass: 'cyan'
  },
  {
    id: 'sala-grande',
    name: 'Sala de Conferência (Grande)',
    type: RoomType.LARGE,
    capacity: 15,
    description: 'Espaço executivo amplo para apresentações de alto impacto, workshops ou reuniões estratégicas de diretoria.',
    imageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=1200',
    features: ['Projetor 4K', 'Sistema de Som', 'Coffee Station', 'Mesa de Som', 'Wi-Fi 6G'],
    color: '#002E5D', // Navy
    themeClass: 'navy'
  }
];

export const WORK_HOURS = {
  start: 8,
  end: 17
};

export const TIME_SLOTS = Array.from({ length: (WORK_HOURS.end - WORK_HOURS.start) + 1 }, (_, i) => {
  const hour = WORK_HOURS.start + i;
  return `${hour.toString().padStart(2, '0')}:00`;
});
