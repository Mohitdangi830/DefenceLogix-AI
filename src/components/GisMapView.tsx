import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Map, 
  Layers, 
  MapPin, 
  Radio, 
  ShieldAlert, 
  Truck, 
  Compass, 
  Maximize2, 
  Info, 
  Thermometer, 
  CloudSnow, 
  AlertTriangle,
  X,
  ArrowRight,
  TrendingUp,
  Package
} from 'lucide-react';
import { LogisticsLocation, LogisticsRoute, InventoryItem, Vehicle } from '../types';

interface GisMapViewProps {
  locations: LogisticsLocation[];
  routes: LogisticsRoute[];
  inventory: InventoryItem[];
  vehicles: Vehicle[];
  onDispatchOrder?: (sourceId: string, destId: string) => void;
  setCurrentTab: (tab: string) => void;
}

export const GisMapView: React.FC<GisMapViewProps> = ({
  locations,
  routes,
  inventory,
  vehicles,
  setCurrentTab
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [selectedLocation, setSelectedLocation] = useState<LogisticsLocation | null>(locations[0] || null);
  const [activeLayers, setActiveLayers] = useState({
    supplyNetwork: true,
    inventoryRisk: true,
    demandHeatmap: false,
    transportCapacity: true,
    routeConditions: true
  });

  // Toggle map layers
  const toggleLayer = (layerKey: keyof typeof activeLayers) => {
    setActiveLayers(prev => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy existing instance if already created
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize Leaflet map centered at synthetic logistics operational sector
    const map = L.map(mapContainerRef.current, {
      center: [31.8, 77.0],
      zoom: 7,
      zoomControl: false,
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // Add Dark Matter / CartoDB dark tile layer for military night ops UI
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      subdomains: 'abcd',
    }).addTo(map);

    // Zoom control in top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Render Routes
    if (activeLayers.supplyNetwork) {
      routes.forEach((route) => {
        const isDegraded = route.status === 'DEGRADED';
        const isBlocked = route.status === 'INCLEMENT_WEATHER' || route.status === 'PASS_BLOCKED';
        const routeColor = isBlocked ? '#f43f5e' : isDegraded ? '#f59e0b' : '#06b6d4';

        const polyline = L.polyline(route.coordinates, {
          color: routeColor,
          weight: activeLayers.routeConditions ? 4 : 2,
          opacity: 0.8,
          dashArray: isBlocked ? '8, 8' : isDegraded ? '4, 6' : undefined
        }).addTo(map);

        polyline.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px; padding: 2px;">
            <strong>${route.routeCode}</strong><br/>
            Status: ${route.status}<br/>
            Transit: ~${route.currentTravelHours} hrs (${route.distanceKm} km)
          </div>
        `, { sticky: true });
      });
    }

    // Render Location Nodes
    locations.forEach((loc) => {
      const isCritical = loc.riskLevel === 'CRITICAL';
      const isHigh = loc.riskLevel === 'HIGH';
      const isMed = loc.riskLevel === 'MEDIUM';

      const markerColor = isCritical ? '#ef4444' : isHigh ? '#f97316' : isMed ? '#06b6d4' : '#10b981';
      const radius = loc.type === 'central_depot' ? 14 : loc.type === 'regional_depot' ? 11 : 8;

      // Demand radius heatmap layer if enabled
      if (activeLayers.demandHeatmap) {
        L.circle([loc.coordinates.lat, loc.coordinates.lng], {
          radius: (loc.currentOccupancyTons / loc.storageCapacityTons) * 35000,
          color: markerColor,
          fillColor: markerColor,
          fillOpacity: 0.15,
          weight: 1
        }).addTo(map);
      }

      // Marker Circle
      const circleMarker = L.circleMarker([loc.coordinates.lat, loc.coordinates.lng], {
        radius,
        color: markerColor,
        weight: 2,
        fillColor: markerColor,
        fillOpacity: 0.75
      }).addTo(map);

      circleMarker.on('click', () => {
        setSelectedLocation(loc);
      });

      circleMarker.bindTooltip(`
        <div style="font-family: monospace; font-size: 11px;">
          <strong>${loc.name}</strong><br/>
          Type: ${loc.type.replace('_', ' ').toUpperCase()}<br/>
          Risk: ${loc.riskLevel} (${loc.weatherCondition})
        </div>
      `, { direction: 'top' });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [locations, routes, activeLayers]);

  // Selected node details
  const selectedNodeItems = selectedLocation 
    ? inventory.filter(i => i.locationId === selectedLocation.id) 
    : [];
  const selectedNodeCritical = selectedNodeItems.filter(i => i.status === 'CRITICAL');
  const selectedNodeVehicles = selectedLocation 
    ? vehicles.filter(v => v.currentLocationId === selectedLocation.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Banner and Layer Toggles */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Map className="w-5 h-5 text-cyan-400" />
            <h1 className="font-heading text-xl font-bold tracking-wide text-white">
              GIS LOGISTICS TOPOLOGY & SECTOR GRID
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Geographic Information System: 10 Synthetic Nodes, Transit Corridors & Real-Time Weather Readiness
          </p>
        </div>

        {/* Map Layer Selectors */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => toggleLayer('supplyNetwork')}
            className={`px-2.5 py-1 rounded text-xs font-mono border transition-all cursor-pointer ${
              activeLayers.supplyNetwork 
                ? 'bg-cyan-950 border-cyan-400 text-cyan-300' 
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
          >
            1. Supply Network
          </button>
          <button
            onClick={() => toggleLayer('inventoryRisk')}
            className={`px-2.5 py-1 rounded text-xs font-mono border transition-all cursor-pointer ${
              activeLayers.inventoryRisk 
                ? 'bg-rose-950 border-rose-400 text-rose-300' 
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
          >
            2. Inventory Risk
          </button>
          <button
            onClick={() => toggleLayer('demandHeatmap')}
            className={`px-2.5 py-1 rounded text-xs font-mono border transition-all cursor-pointer ${
              activeLayers.demandHeatmap 
                ? 'bg-amber-950 border-amber-400 text-amber-300' 
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
          >
            3. Demand Heatmap
          </button>
          <button
            onClick={() => toggleLayer('routeConditions')}
            className={`px-2.5 py-1 rounded text-xs font-mono border transition-all cursor-pointer ${
              activeLayers.routeConditions 
                ? 'bg-blue-950 border-blue-400 text-blue-300' 
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
          >
            4. Route Conditions
          </button>
        </div>
      </div>

      {/* Main Map + Inspection Drawer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaflet GIS Map Canvas (2 Columns) */}
        <div className="lg:col-span-2 hud-panel rounded-xl overflow-hidden relative flex flex-col h-[580px]">
          {/* Map Status Bar overlay */}
          <div className="absolute top-3 left-3 z-[1000] p-2 rounded-lg bg-slate-950/90 border border-slate-800 backdrop-blur-md text-[11px] font-mono text-slate-300 shadow-xl flex items-center gap-3 pointer-events-auto">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span>Low Risk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>Medium Risk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse"></span>
              <span>Critical Deficit</span>
            </div>
          </div>

          <div ref={mapContainerRef} className="w-full h-full dark-tiles" />

          {/* Bottom Corridor Status Bar */}
          <div className="p-2.5 bg-slate-950 border-t border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
            <span className="truncate">
              Active Pass: <strong className="text-white">ROHTANG PASS PASS-ROHTANG-HIGHWAY</strong> (Gravel Tactical Pass • Weather Advisory)
            </span>
            <span className="text-cyan-400 shrink-0">Click any marker to inspect node</span>
          </div>
        </div>

        {/* Node Inspection Drawer (1 Column) */}
        <div className="hud-panel p-5 rounded-xl flex flex-col justify-between">
          {selectedLocation ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      selectedLocation.riskLevel === 'CRITICAL' ? 'bg-rose-500 animate-pulse' : 'bg-cyan-400'
                    }`} />
                    <h2 className="font-heading text-lg font-bold text-white">
                      {selectedLocation.name}
                    </h2>
                  </div>
                  <p className="text-xs text-cyan-400 font-mono">
                    Code: {selectedLocation.code} • {selectedLocation.type.replace('_', ' ').toUpperCase()}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  selectedLocation.riskLevel === 'CRITICAL' 
                    ? 'bg-rose-950 text-rose-300 border border-rose-500/50' 
                    : 'bg-cyan-950 text-cyan-300 border border-cyan-500/50'
                }`}>
                  {selectedLocation.riskLevel} RISK
                </span>
              </div>

              {/* Geographic Telemetry */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Altitude:</span>
                  <div className="text-white font-bold">{selectedLocation.altitudeMeters} m ASL</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Weather:</span>
                  <div className="text-cyan-300 font-bold truncate">{selectedLocation.weatherCondition}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Ambient Temp:</span>
                  <div className="text-white font-bold">{selectedLocation.temperatureC}°C</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Storage Occupancy:</span>
                  <div className="text-white font-bold">
                    {selectedLocation.currentOccupancyTons} / {selectedLocation.storageCapacityTons} T
                  </div>
                </div>
              </div>

              {/* Critical Stocks at this location */}
              <div>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-2">
                  Inventory Telemetry at Node ({selectedNodeItems.length} SKUs)
                </span>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedNodeItems.map((item) => (
                    <div key={item.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-200 truncate max-w-[170px]">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Stock: {item.currentStock} {item.unit} / Min: {item.minStock}
                        </div>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.status === 'CRITICAL' ? 'bg-rose-950 text-rose-300' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stationed Transport Vehicles */}
              <div>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                  Stationed Vehicles ({selectedNodeVehicles.length})
                </span>
                {selectedNodeVehicles.length > 0 ? (
                  <div className="space-y-1">
                    {selectedNodeVehicles.map(v => (
                      <div key={v.id} className="text-xs font-mono text-slate-300 flex justify-between bg-slate-950 p-1.5 rounded">
                        <span>{v.vehicleId} ({v.type})</span>
                        <span className="text-emerald-400">{v.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-mono">No transport vehicles currently stationed at this node.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 p-8">
              Select a node on the GIS map to inspect status.
            </div>
          )}

          {/* Quick Action Button */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <button
              onClick={() => setCurrentTab('optimization')}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Dispatch Replenishment Convoy</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
