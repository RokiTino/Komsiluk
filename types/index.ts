export interface UserProfile {
  apartmentNumber: string;
  vehicleCount: number;
  neighborhood: string;
}

export interface CarpoolMatch {
  id: string;
  name: string;
  profileImage: string;
  routeOverlap: number;
  departureTime: string;
  seatsOpen: number;
}

export interface ToolItem {
  id: string;
  name: string;
  owner: string;
  ownerImage: string;
  category: string;
  available: boolean;
  borrowedBy?: string;
  dueDate?: string;
}

export interface ParkingSpot {
  id: string;
  type: 'assigned' | 'occupied' | 'guest';
  label: string;
  occupied: boolean;
}

export interface Alert {
  id: string;
  type: 'urgent' | 'suggestion' | 'event';
  title: string;
  description: string;
  icon?: string;
  timestamp: Date;
}

export interface IssueReport {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  aiAnalysis?: {
    detected: string;
    urgency: 'Low' | 'Medium' | 'High';
    suggestedAction: string;
  };
  timestamp: Date;
  status: 'pending' | 'in-progress' | 'resolved';
}
