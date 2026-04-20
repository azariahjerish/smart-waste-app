import type { Timestamp } from 'firebase/firestore';

export type Role = 'student' | 'admin';

export type ComplaintStatus = 'pending' | 'in_progress' | 'resolved';

export interface UserDoc {
  uid: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Timestamp;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface Complaint {
  id: string;
  userId: string;
  userEmail: string;
  description: string;
  imageUrl: string;
  location: Location;
  status: ComplaintStatus;
  reportCount: number;
  reporters: string[];
  flagged: boolean;
  isSpam: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
