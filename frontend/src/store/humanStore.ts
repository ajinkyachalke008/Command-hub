import { create } from 'zustand';

interface HumanState {
  activeSimulation: any | null;
  updateSimulation: (sim: any) => void;
}

const useHumanStore = create<HumanState>((set) => ({
  activeSimulation: null,
  updateSimulation: (sim) => set({ activeSimulation: sim }),
}));

export default useHumanStore;
