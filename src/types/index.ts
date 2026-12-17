export type UserRole = 
  | 'admin' 
  | 'logistics_officer' 
  | 'inventory_manager' 
  | 'transport_manager' 
  | 'analyst' 
  | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  serviceNumber: string;
  clearanceLevel: string;
  department: string;
  lastLogin?: string;
  createdAt: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export type LocationType = 
  | 'central_depot' 
  | 'regional_depot' 
  | 'forward_node' 
  | 'transport_hub' 
  | 'tactical_supply_point';

export interface LogisticsLocation {
  id: string;
  name: string;
  code: string;
  type: LocationType;
  coordinates: Coordinates;
  altitudeMeters: number;
  terrainType: string;
  weatherCondition: string;
  temperatureC: number;
  status: 'OPERATIONAL' | 'WEATHER_ALERT' | 'HIGH_DEMAND' | 'ISOLATED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  storageCapacityTons: number;
  currentOccupancyTons: number;
  assignedVehiclesCount: number;
}

export type ItemCategory = 
  | 'Ammunition & Ordnance'
  | 'POL (Petroleum, Oil, Lubricants)'
  | 'Rations & MRE'
  | 'Medical & Trauma'
  | 'Spare Parts & Maintenance'
  | 'Cold Weather & Mountaineering'
  | 'Tactical Communications';

export type InventoryStatus = 'NORMAL' | 'LOW' | 'CRITICAL' | 'OVERSTOCKED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface InventoryItem {
  id: string;
  itemId: string;
  name: string;
  category: ItemCategory;
  locationId: string;
  locationName: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  dailyConsumption: number;
  leadTimeDays: number;
  unit: string;
  predictedDemand7d: number;
  predictedDemand14d: number;
  predictedDemand30d: number;
  stockoutRiskScore: number; // 0-100
  stockoutRiskCategory: RiskLevel;
  recommendedReorder: number;
  status: InventoryStatus;
  lastAudited: string;
}

export interface InventoryTransaction {
  id: string;
  timestamp: string;
  itemId: string;
  itemName: string;
  locationId: string;
  locationName: string;
  type: 'RECEIPT' | 'DISPATCH' | 'TRANSFER' | 'AUDIT_ADJUSTMENT';
  quantity: number;
  referenceId: string;
  performedBy: string;
  remarks: string;
}

export interface DemandHistoryRecord {
  id: string;
  itemId: string;
  itemName: string;
  category: ItemCategory;
  locationId: string;
  locationName: string;
  date: string;
  consumption: number;
  weatherCategory: string;
  operationalTempo: 'Routine' | 'Heightened Readiness' | 'Field Exercise' | 'Surge Ops';
  leadTimeRecorded: number;
}

export type VehicleStatus = 'AVAILABLE' | 'ASSIGNED' | 'IN_TRANSIT' | 'MAINTENANCE';

export interface Vehicle {
  id: string;
  vehicleId: string;
  type: string;
  capacityTons: number;
  currentLoadTons: number;
  status: VehicleStatus;
  currentLocationId: string;
  currentLocationName: string;
  destinationLocationId?: string;
  destinationLocationName?: string;
  assignedRouteId?: string;
  estimatedArrival?: string;
  fuelPercentage: number;
  maintenanceStatus: 'GOOD' | 'INSPECTION_DUE' | 'SERVICING';
  driverName?: string;
}

export interface LogisticsRoute {
  id: string;
  routeCode: string;
  sourceId: string;
  sourceName: string;
  destinationId: string;
  destinationName: string;
  distanceKm: number;
  standardTravelHours: number;
  currentTravelHours: number;
  status: 'CLEAR' | 'DEGRADED' | 'PASS_BLOCKED' | 'INCLEMENT_WEATHER';
  surfaceType: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  coordinates: [number, number][];
}

export interface LogisticsRecommendation {
  id: string;
  sourceId: string;
  sourceName: string;
  destinationId: string;
  destinationName: string;
  itemId: string;
  itemName: string;
  category: ItemCategory;
  supplyQuantity: number;
  transportType: string;
  estimatedTimeHours: number;
  priority: 'URGENT' | 'HIGH' | 'STANDARD' | 'ROUTINE';
  status: 'RECOMMENDED' | 'APPROVED' | 'DISPATCHED' | 'COMPLETED';
  reasoning: string;
  createdAt: string;
}

export interface IoTSensorNode {
  id: string;
  sensorId: string;
  unitName: string;
  locationId: string;
  locationName: string;
  targetCategory: ItemCategory;
  temperatureC: number;
  humidityPercent: number;
  storageLevelPercent: number;
  quantity: number;
  containerPressurePsi: number;
  deviceHealth: 'ONLINE' | 'DEGRADED' | 'CRITICAL';
  batteryLevel: number;
  hasAnomaly: boolean;
  anomalyDescription?: string;
  lastPing: string;
}

export type AlertType = 
  | 'LOW STOCK' 
  | 'STOCKOUT RISK' 
  | 'HIGH DEMAND' 
  | 'TRANSPORT DELAY' 
  | 'INVENTORY ANOMALY' 
  | 'CAPACITY SHORTAGE' 
  | 'FORECAST ANOMALY';

export type AlertSeverity = 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL';

export interface AlertItem {
  id: string;
  timestamp: string;
  type: AlertType;
  severity: AlertSeverity;
  locationId: string;
  locationName: string;
  title: string;
  description: string;
  recommendedAction: string;
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  targetEntity: string;
  details: string;
}

export interface ForecastResult {
  itemId: string;
  itemName: string;
  category: ItemCategory;
  locationId: string;
  locationName: string;
  horizonDays: number;
  modelUsed: string;
  predictedDemandTotal: number;
  confidenceLevel: 'High' | 'Medium' | 'Low';
  expectedShortage: number;
  recommendedReplenishment: number;
  metrics: {
    mae: number;
    rmse: number;
    mape: number;
  };
  dailySeries: {
    date: string;
    actual?: number;
    predicted: number;
    upperBound: number;
    lowerBound: number;
  }[];
}

export interface DashboardMetrics {
  totalInventoryItems: number;
  criticalStockItems: number;
  lowStockItems: number;
  predictedDemandTotal: number;
  pendingSupplyRequests: number;
  activeDeliveries: number;
  availableTransportCapacityTons: number;
  totalTransportCapacityTons: number;
  lowStockAlertsCount: number;
  forecastAccuracyPercentage: number;
  stockoutRiskAverage: number;
}
