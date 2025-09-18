
export type PropertyType = '1-bhk' | '2-bhk' | '3-bhk' | 'row-house';
export type Status = 'pending' | 'called' | 'booked';

export interface Site {
  id: string;
  name: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  whatsappNo?: string;
  visitedDate?: string; // ISO string
  followUpDate?: string; // ISO string
  propertyType?: PropertyType;
  unitNumber?: string;
  isBooked: boolean;
  status: Status;
  siteId: string;
  followUpCompleted: boolean;
  referenceBy?: string;
}

    