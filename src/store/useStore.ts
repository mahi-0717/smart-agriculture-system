import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'farmer' | 'admin';
  farmName: string;
}

export interface Crop {
  id: string;
  name: string;
  type: string;
  healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
  waterRequirement: number; // liters per day
  location: string;
  plantedDate: string;
  expectedYield: number; // tons
  moisture: number; // percentage
}

export interface WaterLog {
  id: string;
  cropId: string;
  amount: number; // liters
  date: string;
  method: 'Drip' | 'Sprinkler' | 'Manual' | 'Flood';
  notes?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  crops: Crop[];
  waterLogs: WaterLog[];
  login: (user: User, token: string) => void;
  logout: () => void;
  addCrop: (crop: Omit<Crop, 'id'>) => void;
  updateCrop: (id: string, crop: Partial<Crop>) => void;
  deleteCrop: (id: string) => void;
  addWaterLog: (log: Omit<WaterLog, 'id'>) => void;
}

// Initial mock data to make the dashboard look crazy from the start
const INITIAL_CROPS: Crop[] = [
  { id: '1', name: 'Quantum Wheat', type: 'Cereal', healthStatus: 'Excellent', waterRequirement: 450, location: 'Sector Alpha-1', plantedDate: '2023-09-15', expectedYield: 12.5, moisture: 68 },
  { id: '2', name: 'Neo-Corn', type: 'Cereal', healthStatus: 'Good', waterRequirement: 600, location: 'Sector Beta-3', plantedDate: '2023-10-02', expectedYield: 18.2, moisture: 54 },
  { id: '3', name: 'Hydro-Tomatoes', type: 'Vegetable', healthStatus: 'Critical', waterRequirement: 800, location: 'Greenhouse Omega', plantedDate: '2024-01-10', expectedYield: 5.4, moisture: 22 },
  { id: '4', name: 'Aero-Soybeans', type: 'Legume', healthStatus: 'Fair', waterRequirement: 350, location: 'Sector Gamma-2', plantedDate: '2023-11-20', expectedYield: 9.1, moisture: 41 },
];

const generateInitialLogs = () => {
  const logs: WaterLog[] = [];
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    logs.push({
      id: `log-${i}-1`,
      cropId: '1',
      amount: Math.floor(Math.random() * 100) + 400,
      date: date.toISOString(),
      method: 'Drip'
    });
    logs.push({
      id: `log-${i}-2`,
      cropId: '2',
      amount: Math.floor(Math.random() * 150) + 500,
      date: date.toISOString(),
      method: 'Sprinkler'
    });
  }
  return logs;
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      crops: INITIAL_CROPS,
      waterLogs: generateInitialLogs(),
      
      login: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      
      addCrop: (cropData) => set((state) => ({
        crops: [...state.crops, { ...cropData, id: Math.random().toString(36).substr(2, 9) }]
      })),
      
      updateCrop: (id, cropData) => set((state) => ({
        crops: state.crops.map((c) => c.id === id ? { ...c, ...cropData } : c)
      })),
      
      deleteCrop: (id) => set((state) => ({
        crops: state.crops.filter((c) => c.id !== id)
      })),
      
      addWaterLog: (logData) => set((state) => ({
        waterLogs: [{ ...logData, id: Math.random().toString(36).substr(2, 9) }, ...state.waterLogs]
      })),
    }),
    {
      name: 'nexus-ag-storage',
    }
  )
);
