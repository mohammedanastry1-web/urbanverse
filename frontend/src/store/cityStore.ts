import { create } from "zustand";
import { City, MetricSnapshot, WeatherState } from "@/types";

interface CityState {
  cities: City[];
  activeCity: City | null;
  latestMetric: MetricSnapshot | null;
  history: MetricSnapshot[];
  weather: WeatherState | null;
  setCities: (cities: City[]) => void;
  setActiveCity: (city: City | null) => void;
  setHistory: (history: MetricSnapshot[]) => void;
  applyMetricUpdate: (snapshot: MetricSnapshot) => void;
  applyWeatherUpdate: (weather: WeatherState) => void;
}

const MAX_HISTORY_POINTS = 120;

export const useCityStore = create<CityState>((set, get) => ({
  cities: [],
  activeCity: null,
  latestMetric: null,
  history: [],
  weather: null,
  setCities: (cities) => set({ cities }),
  setActiveCity: (city) => set({ activeCity: city, latestMetric: null, history: [], weather: null }),
  setHistory: (history) => set({ history, latestMetric: history[history.length - 1] ?? null }),
  applyMetricUpdate: (snapshot) => {
    const history = [...get().history, snapshot].slice(-MAX_HISTORY_POINTS);
    set({ latestMetric: snapshot, history });
  },
  applyWeatherUpdate: (weather) => set({ weather }),
}));
