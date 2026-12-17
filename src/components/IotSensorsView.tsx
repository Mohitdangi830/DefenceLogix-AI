import React, { useState } from 'react';
import { 
  Radio, 
  Thermometer, 
  Gauge, 
  ShieldAlert, 
  CheckCircle2, 
  Battery, 
  RefreshCw, 
  Zap, 
  AlertTriangle,
  Server
} from 'lucide-react';
import { IoTSensorNode } from '../types';

interface IotSensorsViewProps {
  sensors: IoTSensorNode[];
  onTriggerAnomaly: (sensorId: string) => Promise<void>;
  onRefresh: () => void;
}

export const IotSensorsView: React.FC<IotSensorsViewProps> = ({
  sensors,
  onTriggerAnomaly,
  onRefresh
}) => {
  const [triggeringId, setTriggeringId] = useState<string | null>(null);

  const handleSimulate = async (id: string) => {
    setTriggeringId(id);
    await onTriggerAnomaly(id);
    setTriggeringId(null);
  };

  const anomaliesCount = sensors.filter(s => s.hasAnomaly).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-cyan-400" />
            <h1 className="font-heading text-xl font-bold tracking-wide text-white">
              IoT INVENTORY SENSORS & REAL-TIME ANOMALY DETECTOR
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Edge telemetry from cold cryo blood vaults, fuel bladders, ammunition silos & ration storage shelters
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs ${
            anomaliesCount > 0 
              ? 'bg-rose-950 border border-rose-500/40 text-rose-300' 
              : 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
          }`}>
            <span className={`w-2 h-2 rounded-full ${anomaliesCount > 0 ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'}`} />
            <span>{anomaliesCount > 0 ? `${anomaliesCount} ANOMALIES ACTIVE` : 'ALL NODES NOMINAL'}</span>
          </div>

          <button
            onClick={onRefresh}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-cyan-300 transition-all cursor-pointer"
            title="Poll Sensors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sensors.map((sensor) => {
          const isAnomaly = sensor.hasAnomaly;

          return (
            <div 
              key={sensor.id}
              className={`hud-panel p-5 rounded-xl space-y-3 transition-all ${
                isAnomaly ? 'hud-panel-danger border-rose-500/60' : ''
              }`}
            >
              {/* Unit Title & Status */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400">{sensor.sensorId}</span>
                  <h3 className="font-heading text-sm font-bold text-white leading-tight">
                    {sensor.unitName}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-sans">{sensor.locationName}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isAnomaly 
                    ? 'bg-rose-950 text-rose-300 border border-rose-500/50 animate-pulse' 
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                }`}>
                  {isAnomaly ? 'ANOMALY DETECTED' : 'ONLINE'}
                </span>
              </div>

              {/* Sensor Telemetry Readings */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {/* Temperature */}
                <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Temp:</span>
                  </div>
                  <span className={`font-bold ${isAnomaly ? 'text-rose-400' : 'text-slate-200'}`}>
                    {sensor.temperatureC > 0 ? `+${sensor.temperatureC}` : sensor.temperatureC}°C
                  </span>
                </div>

                {/* Storage Level */}
                <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Server className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Level:</span>
                  </div>
                  <span className={`font-bold ${sensor.storageLevelPercent < 30 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {sensor.storageLevelPercent}%
                  </span>
                </div>

                {/* Container Pressure */}
                <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Pressure:</span>
                  </div>
                  <span className="font-bold text-slate-200">{sensor.containerPressurePsi} PSI</span>
                </div>

                {/* Battery Level */}
                <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Battery className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Battery:</span>
                  </div>
                  <span className="font-bold text-slate-200">{sensor.batteryLevel}%</span>
                </div>
              </div>

              {/* Anomaly Description Warning Box */}
              {isAnomaly && sensor.anomalyDescription && (
                <div className="p-2.5 rounded bg-rose-950/40 border border-rose-500/40 text-[11px] font-mono text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{sensor.anomalyDescription}</span>
                </div>
              )}

              {/* Action / Anomaly Simulation Trigger Button */}
              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[11px] font-mono">
                <span className="text-slate-500">Target: {sensor.targetCategory}</span>
                <button
                  onClick={() => handleSimulate(sensor.id)}
                  disabled={triggeringId === sensor.id}
                  className="px-2.5 py-1 rounded bg-slate-900 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
                  title="Test Anomaly Alarm Generation"
                >
                  {triggeringId === sensor.id ? 'Simulating...' : 'Simulate Anomaly'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
