
export enum RoomType {
  SMALL = 'SMALL',
  LARGE = 'LARGE'
}

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  description: string;
  imageUrl: string;
  features: string[];
  color: string;
  themeClass: string;
}

export interface Reservation {
  id: string;
  roomId: string;
  userName: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  participants: number;
  needsPrep: boolean;
  createdAt: string;
}

export type CreateReservationRequest = Omit<Reservation, "id" | "createdAt">;


export type ViewState = 'HOME' | 'BOOKING' | 'RESERVATIONS' | 'ROOM_SCHEDULE';
