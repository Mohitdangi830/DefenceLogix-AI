import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ForecastingView } from './components/ForecastingView';
import { InventoryView } from './components/InventoryView';
import { GisMapView } from './components/GisMapView';
import { LogisticsOptimizationView } from './components/LogisticsOptimizationView';
import { TransportView } from './components/TransportView';
import { IotSensorsView } from './components/IotSensorsView';
import { AlertsView } from './components/AlertsView';
import { AnalyticsView } from './components/AnalyticsView';
import { ReportsView } from './components/ReportsView';
import { AdminView } from './components/AdminView';
import { ArchitectureView } from './components/ArchitectureView';
import { ApiDocsAndTestsView } from './components/ApiDocsAndTestsView';
import { LandingPage } from './components/LandingPage';
import { LogiAiChat } from './components/LogiAiChat';
import { ResetDemoModal } from './components/ResetDemoModal';
import { 
  DashboardMetrics, 
  InventoryItem, 
  LogisticsLocation, 
  Vehicle, 
  LogisticsRoute, 
  AlertItem, 
  LogisticsRecommendation, 
  IoTSensorNode 
} from './types';

function MainApp() {
  const { user, token } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [logiAiOpen, setLogiAiOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Core Data States
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<LogisticsLocation[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<LogisticsRoute[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [recommendations, setRecommendations] = useState<LogisticsRecommendation[]>([]);
  const [sensors, setSensors] = useState<IoTSensorNode[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);

  // Fetch all operational data from backend
  const fetchAllData = async () => {
    try {
      const [
        dashRes,
        invRes,
        locRes,
        vehRes,
        routeRes,
        alertRes,
        recRes,
        iotRes
      ] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/inventory'),
        fetch('/api/locations'),
        fetch('/api/vehicles'),
        fetch('/api/routes'),
        fetch('/api/alerts'),
        fetch('/api/recommendations'),
        fetch('/api/iot')
      ]);

      if (dashRes.ok) {
        const d = await dashRes.json();
        setMetrics(d.metrics);
      }
      if (invRes.ok) {
        const i = await invRes.json();
        setInventory(i.items);
      }
      if (locRes.ok) {
        const l = await locRes.json();
        setLocations(l.locations);
      }
      if (vehRes.ok) {
        const v = await vehRes.json();
        setVehicles(v.vehicles);
      }
      if (routeRes.ok) {
        const r = await routeRes.json();
        setRoutes(r.routes);
      }
      if (alertRes.ok) {
        const a = await alertRes.json();
        setAlerts(a.alerts);
      }
      if (recRes.ok) {
        const rec = await recRes.json();
        setRecommendations(rec.recommendations);
      }
      if (iotRes.ok) {
        const s = await iotRes.json();
        setSensors(s.sensors);
      }
    } catch (err) {
      console.error('Error fetching platform data:', err);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Mutator Actions
  const handleUpdateItem = async (id: string, updates: Partial<InventoryItem>) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to update inventory:', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to delete inventory item:', err);
    }
  };

  const handleApproveRecommendation = async (id: string) => {
    try {
      const res = await fetch(`/api/recommendations/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to approve recommendation:', err);
    }
  };

  const handleTriggerOptimization = async () => {
    try {
      const res = await fetch('/api/recommendations/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations);
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to trigger optimization solver:', err);
    }
  };

  const handleUpdateVehicle = async (id: string, updates: Partial<Vehicle>) => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to update vehicle status:', err);
    }
  };

  const handleAcknowledgeAlert = async (id: string) => {
    try {
      const res = await fetch(`/api/alerts/${id}/acknowledge`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      const res = await fetch(`/api/alerts/${id}/resolve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  const handleCreateAlert = async (newAlert: Omit<AlertItem, 'id' | 'timestamp' | 'status'>) => {
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newAlert)
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to create alert:', err);
    }
  };

  const handleTriggerAnomaly = async (sensorId: string) => {
    try {
      const res = await fetch(`/api/iot/${sensorId}/anomaly`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to simulate IoT anomaly:', err);
    }
  };

  const handleResetDemoData = async () => {
    try {
      const res = await fetch('/api/demo/reset', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchAllData();
      }
    } catch (err) {
      console.error('Failed to reset demo dataset:', err);
    }
  };

  const criticalAlertsCount = alerts.filter(a => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length;
  const criticalStockCount = inventory.filter(i => i.status === 'CRITICAL').length;

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-900 text-slate-100'}`}>
      {/* Top Command Center Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        toggleLogiAi={() => setLogiAiOpen(!logiAiOpen)}
        openResetModal={() => setResetModalOpen(true)}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        criticalAlertCount={criticalAlertsCount}
      />

      {/* Main Layout: Sidebar + View Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          criticalAlertsCount={criticalAlertsCount}
          criticalStockCount={criticalStockCount}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-tactical-grid">
          <div className="max-w-7xl mx-auto">
            {currentTab === 'dashboard' && (
              <DashboardView
                metrics={metrics}
                inventory={inventory}
                locations={locations}
                vehicles={vehicles}
                alerts={alerts}
                setCurrentTab={setCurrentTab}
                onRefresh={fetchAllData}
              />
            )}

            {currentTab === 'forecast' && (
              <ForecastingView
                inventory={inventory}
                locations={locations}
              />
            )}

            {currentTab === 'inventory' && (
              <InventoryView
                inventory={inventory}
                locations={locations}
                onRefresh={fetchAllData}
                onUpdateItem={handleUpdateItem}
                onDeleteItem={handleDeleteItem}
              />
            )}

            {currentTab === 'gis' && (
              <GisMapView
                locations={locations}
                routes={routes}
                inventory={inventory}
                vehicles={vehicles}
                setCurrentTab={setCurrentTab}
              />
            )}

            {currentTab === 'optimization' && (
              <LogisticsOptimizationView
                recommendations={recommendations}
                onApproveRecommendation={handleApproveRecommendation}
                onTriggerOptimization={handleTriggerOptimization}
              />
            )}

            {currentTab === 'transport' && (
              <TransportView
                vehicles={vehicles}
                locations={locations}
                routes={routes}
                onUpdateVehicle={handleUpdateVehicle}
                onRefresh={fetchAllData}
              />
            )}

            {currentTab === 'iot' && (
              <IotSensorsView
                sensors={sensors}
                onTriggerAnomaly={handleTriggerAnomaly}
                onRefresh={fetchAllData}
              />
            )}

            {currentTab === 'alerts' && (
              <AlertsView
                alerts={alerts}
                locations={locations}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onResolveAlert={handleResolveAlert}
                onCreateAlert={handleCreateAlert}
                onRefresh={fetchAllData}
              />
            )}

            {currentTab === 'analytics' && (
              <AnalyticsView
                locations={locations}
                inventory={inventory}
                vehicles={vehicles}
              />
            )}

            {currentTab === 'reports' && (
              <ReportsView
                inventory={inventory}
                locations={locations}
                vehicles={vehicles}
                alerts={alerts}
              />
            )}

            {currentTab === 'architecture' && (
              <ArchitectureView />
            )}

            {currentTab === 'admin' && (
              <AdminView
                locations={locations}
                onRefresh={fetchAllData}
              />
            )}

            {currentTab === 'tests' && (
              <ApiDocsAndTestsView />
            )}

            {currentTab === 'landing' && (
              <LandingPage setCurrentTab={setCurrentTab} />
            )}
          </div>
        </main>
      </div>

      {/* LogiAI Tactical Chatbot Drawer */}
      <LogiAiChat
        isOpen={logiAiOpen}
        onClose={() => setLogiAiOpen(false)}
        setCurrentTab={setCurrentTab}
      />

      {/* Reset Demo Data Modal */}
      <ResetDemoModal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirmReset={handleResetDemoData}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
