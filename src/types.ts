export interface SandalwoodTree {
  id: string;
  farmerName: string;
  treeAge: number; // in years
  girth: number; // in cm
  height: number; // in meters
  location: {
    lat: number;
    lng: number;
  };
  photoPath?: string;
  healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  notes: string;
  createdAt: string;
  lastUpdated: string;
}

export interface GrowthRecord {
  date: string;
  girth: number;
  height: number;
}

export interface SecurityAlert {
  id: string;
  treeId?: string;
  type: 'Suspicious Activity' | 'Theft Attempt' | 'Health Crisis';
  status: 'Pending' | 'Investigating' | 'Resolved';
  timestamp: string;
  description: string;
}
