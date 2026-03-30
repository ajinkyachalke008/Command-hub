// src/store/signalStore.ts
import { create } from 'zustand';

interface Satellite {
  norad_cat_id: number;
  name: string;
  lat: number;
  lon: number;
  alt: number;
  category: string;
}

interface SignalState {
  satellites: Satellite[];
  anomalies: any[];
  updateSatellites: (sats: Satellite[]) => void;
}

const useSignalStore = create<SignalState>((set) => ({
  satellites: [],
  anomalies: [],
  updateSatellites: (sats) => set({ satellites: sats }),
}));

export default useSignalStore;

// src/store/infraStore.ts
// (Grouped for brevity. Real implementation splits files, but Nextjs allows exports from anywhere)
