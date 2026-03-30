// src/store/correlationStore.ts
import { create } from 'zustand';

export interface CorrelationEvent {
  correlation_id: string;
  correlation_type: string;
  domains_involved: string[];
  fused_threat_score: number;
  confidence: number;
  threat_type_distribution: Record<string, number>;
  timestamp_utc: string;
  model_version: string;
}

interface CorrelationState {
  globalThreatScore: number;
  activeCorrelations: CorrelationEvent[];
  addCorrelation: (event: CorrelationEvent) => void;
  clearCorrelations: () => void;
}

const useCorrelationStore = create<CorrelationState>((set) => ({
  globalThreatScore: 0,
  activeCorrelations: [],
  
  addCorrelation: (event) => set((state) => {
    // Keep only the 20 most recent correlations
    const newCorrelations = [event, ...state.activeCorrelations].slice(0, 20);
    return {
      activeCorrelations: newCorrelations,
      globalThreatScore: event.fused_threat_score // Set UI threat score to highest recent
    };
  }),
  
  clearCorrelations: () => set({ activeCorrelations: [], globalThreatScore: 0 }),
}));

export default useCorrelationStore;
