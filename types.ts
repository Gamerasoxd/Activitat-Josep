
export type LocationType = 'Duero' | 'Daviplus';

export interface FanState {
  id: string;
  name: string;
  speed: number; // 0 to 100
  isActive: boolean;
}

export interface FilterState {
  id: string;
  name: string;
  health: number; // 0 to 100
  lastReplaced: string;
}

export interface LocationData {
  temperature: number;
  humidity: number;
  co2: number;
  fans: FanState[];
  filters: FilterState[];
}

export interface AppState {
  currentLocation: LocationType;
  locations: Record<LocationType, LocationData>;
}

export interface AIAdvice {
  status: string;
  recommendation: string;
  optimalSettings: {
    fanSpeed: number;
    targetTemp: number;
  };
}
