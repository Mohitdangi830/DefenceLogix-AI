import React, { useState } from 'react';
import { 
  Network, 
  Database, 
  Cpu, 
  Map, 
  ShieldCheck, 
  Layers, 
  Radio, 
  Truck, 
  TrendingUp, 
  Workflow,
  ArrowDown,
  CheckCircle2,
  Server
} from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  const [selectedLayer, setSelectedLayer] = useState<number | null>(null);

  const tiers = [
    {
      id: 1,
      title: 'Tier 1: Multi-Modal Data Sources',
      icon: Database,
      badge: 'Input Streams',
      color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-400',
      description: 'Gathers operational telemetry from across the defence logistics spectrum:',
      components: [
        'Historical Demand Logs (90-day time-series burn rates)',
        'Sector Inventory Ledgers (50+ Ammunition, Fuel, Rations SKUs)',
        'Simulated IoT Telemetry (Cryo temps, fuel bladder pressure, vibration)',
        'Transport Fleet Telemetry (20 Heavy Tatra trucks, Snowcats, UAVs)',
        'Terrain & Meteorological Indices (Blizzards, high passes, sandstorms)'
      ]
    },
    {
      id: 2,
      title: 'Tier 2: Tactical Data Integration Layer',
      icon: Network,
      badge: 'Ingestion & ETL',
      color: 'border-blue-500/40 bg-blue-950/20 text-blue-400',
      description: 'Normalizes, sanitizes, and authenticates high-frequency inputs:',
      components: [
        'Cryptographic Token Verifier (HMAC-SHA256 JWT security)',
        'Schema Validation & Anomaly Filters (Z-score bounds checking)',
        'Time-series Alignment & Resampling (Daily/hourly rolling bins)',
        'Role-Based Authorization Gateway (6 Discrete clearance roles)'
      ]
    },
    {
      id: 3,
      title: 'Tier 3: Stream & Batch Data Processing',
      icon: Server,
      badge: 'Data Processing',
      color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-400',
      description: 'Transforms raw operational measurements into ML-ready feature matrices:',
      components: [
        'Rolling Lag Statistics (MA-7, MA-14, Exponential Moving Variance)',
        'Terrain & Altitude Elasticity Coefficients (2,200m to 4,800m ASL)',
        'Operational Readiness Multipliers (Routine 1.0x to Surge 1.85x)',
        'Lead Time Volatility Standard Deviations (σ_d)'
      ]
    },
    {
      id: 4,
      title: 'Tier 4: AI/ML Forecasting Engine',
      icon: Cpu,
      badge: 'Machine Learning',
      color: 'border-purple-500/40 bg-purple-950/20 text-purple-400',
      description: 'Multi-algorithm time-series demand estimation suite:',
      components: [
        'Random Forest Regressor (Decision tree bagging across weather & tempo)',
        'Gradient Boosting Regressor (Iterative loss shrinkage optimization)',
        'Holt-Winters Triple Exponential Smoothing (Level, trend & seasonality)',
        'Recurrent LSTM Network Emulation (Long-horizon memory preservation)',
        'Cross-Validation Evaluator (Automatic MAE, RMSE & MAPE verification)'
      ]
    },
    {
      id: 5,
      title: 'Tier 5: Predictive Inventory & Optimization Solver',
      icon: Workflow,
      badge: 'Decision Algorithms',
      color: 'border-amber-500/40 bg-amber-950/20 text-amber-400',
      description: 'Calculates actionable supply interventions and convoy routes:',
      components: [
        'Dynamic Reorder Point (ROP = d × L + Safety Stock)',
        'Service Level Safety Stock (Z = 2.33 for 99% operational availability)',
        'Stockout Risk Scoring Engine (0-100% urgency classification)',
        'Multi-Objective Linear Logistics Solver (Minimizing empty return runs)',
        'Natural Language Rationale Formulator (Transparent reasoning generation)'
      ]
    },
    {
      id: 6,
      title: 'Tier 6: GIS Topology & Operational Dashboard',
      icon: Map,
      badge: 'Visualization UI',
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400',
      description: 'Military operations center (MOC) tactical interface:',
      components: [
        'Interactive Leaflet GIS Map (Dark Matter tactical tiles, route polylines)',
        '5 Dynamic Visual Layers (Supply network, risk, demand circles, routes)',
        'Live Telemetry HUD Panels (Dark night-vision styling, zero-slop layout)',
        'Early Warning Alert Center (Multi-severity broadcast with acknowledgment)'
      ]
    },
    {
      id: 7,
      title: 'Tier 7: Command Decision Support & LogiAI',
      icon: ShieldCheck,
      badge: 'Command Action',
      color: 'border-cyan-400 bg-cyan-950/40 text-cyan-300',
      description: 'Final mission execution and intelligence synthesis:',
      components: [
        'LogiAI Tactical Assistant (Powered by server-side Gemini 3.8 Flash)',
        'Single-Click Convoy Dispatch (Instant inventory transaction logging)',
        'Multi-Format Mission Reports (Automated PDF briefings & CSV data exports)',
        'Complete Audit Trail (Immutable operational activity records)'
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            <h1 className="font-heading text-xl font-bold tracking-wide text-white">
              7-TIER SYSTEM ARCHITECTURE & DATA PIPELINE
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Architecture for Problem Statement 26251: Ministry of Defence / DSSC Decision Support System
          </p>
        </div>

        <span className="text-xs font-mono px-3 py-1 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-300">
          Enterprise Full-Stack Architecture
        </span>
      </div>

      {/* Interactive Architecture Flowchart */}
      <div className="space-y-3">
        {tiers.map((tier, idx) => {
          const Icon = tier.icon;
          const isSelected = selectedLayer === tier.id;

          return (
            <React.Fragment key={tier.id}>
              <div 
                onClick={() => setSelectedLayer(isSelected ? null : tier.id)}
                className={`hud-panel p-4 rounded-xl cursor-pointer transition-all border ${tier.color} hover:scale-[1.005]`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading font-bold text-base text-white">
                          {tier.title}
                        </h3>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                          {tier.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-sans mt-0.5">
                        {tier.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-cyan-400 shrink-0 self-end sm:self-center">
                    {isSelected ? 'Collapse [-]' : 'Expand Details [+]'}
                  </span>
                </div>

                {/* Expanded Components Details */}
                {isSelected && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                    <span className="text-[11px] font-mono text-slate-300 font-bold uppercase tracking-wider block">
                      Architectural Sub-Components & Algorithms:
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      {tier.components.map((comp, cIdx) => (
                        <div key={cIdx} className="flex items-start gap-2 p-2 rounded bg-slate-950/80 border border-slate-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span className="text-slate-200">{comp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Connecting Down Arrow between tiers */}
              {idx < tiers.length - 1 && (
                <div className="flex justify-center -my-1 text-slate-600">
                  <ArrowDown className="w-4 h-4 animate-bounce" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
