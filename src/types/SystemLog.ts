export interface SystemLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userInitials: string;
  userFullName: string;
  actionType: 'VIEW' | 'EDIT' | 'CREATE' | 'DELETE' | 'ACCESS';
  details: string;
  animalId?: string;
  section: string;
  ipAddress?: string;
}