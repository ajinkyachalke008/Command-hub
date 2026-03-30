import { create } from 'zustand';

interface InfraAsset {
  id: string;
  category: string;
  lat: number;
  lon: number;
  risk_score: number;
}

interface InfraState {
  assets: InfraAsset[];
  updateAssets: (assets: InfraAsset[]) => void;
}

const useInfraStore = create<InfraState>((set) => ({
  assets: [],
  updateAssets: (assets) => set({ assets }),
}));

export default useInfraStore;
