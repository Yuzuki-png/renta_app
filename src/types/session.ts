export interface SessionStoreData {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  postalCode: string;
  businessHours: string | null;
  closedDays: string | null;
  isActive: boolean;
}

export interface ExtendedSession {
  storeData?: SessionStoreData;
}
