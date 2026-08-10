export type Role = "SUPER_ADMIN" | "CITY_ADMIN" | "ANALYST" | "VIEWER";

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  name?: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  population: number;
  areaKm2: number;
  thumbnailUrl?: string | null;
  isSimulated: boolean;
  createdAt: string;
}

export interface Zone {
  id: string;
  cityId: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusM: number;
  density: number;
}

export interface MetricSnapshot {
  id: string;
  cityId: string;
  zoneId?: string | null;
  timestamp: string;
  trafficCongestionPct: number;
  avgVehicleSpeedKmh: number;
  activeVehicles: number;
  aqi: number;
  co2Ppm: number;
  pm25: number;
  electricityLoadMw: number;
  electricityCapacityMw: number;
  renewablePct: number;
  waterConsumptionM3: number;
  waterReserveLevelPct: number;
  population: number;
}

export type WeatherCondition = "CLEAR" | "CLOUDY" | "RAIN" | "STORM" | "FOG" | "SNOW" | "HEATWAVE";

export interface WeatherState {
  condition: WeatherCondition;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  timestamp: string;
}

export type NotificationSeverity = "INFO" | "WARNING" | "CRITICAL";
export type NotificationCategory =
  | "TRAFFIC"
  | "POLLUTION"
  | "ELECTRICITY"
  | "WATER"
  | "POPULATION"
  | "WEATHER"
  | "TRANSPORT"
  | "SYSTEM"
  | "AI_INSIGHT";

export interface Notification {
  id: string;
  cityId?: string | null;
  userId?: string | null;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface TransportLine {
  id: string;
  cityId: string;
  name: string;
  type: string;
  onTimePct: number;
  activeUnits: number;
  ridershipDaily: number;
  routeGeoJson: GeoJSON.Geometry;
}
