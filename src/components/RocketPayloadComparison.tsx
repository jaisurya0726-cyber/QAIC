import React, { useState } from 'react';
import { Rocket, BarChart3, PieChart as PieIcon, Sliders, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react';
import { mockRockets } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ScatterChart, Scatter, ZAxis } from 'recharts';

export const RocketPayloadComparison: React.FC = () => {
  const [agencyFilter, setAgencyFilter] = useState<string>('All');
  const [chartMode, setChartMode] = useState<'bar' | 'scatter'>('bar');

  const filteredRockets = agencyFilter === 'All' 
    ? mockRockets 
    : mockRockets.filter(r => r.agency.toLowerCase() === agencyFilter.toLowerCase());

  const chartData = filteredRockets.map(r => ({
    name: r.name,
    agency: r.agency,
    totalMassTons: Math.round(r.mass / 1000 * 10) / 10,
    fuelMassTons: Math.round(r.fuelMass / 1000 * 10) / 10,
    payloadCapacityKg: r.payloadCapacity,
    payloadCapacityTons: Math.round(r.payloadCapacity / 100 * 10) / 10,
    payloadRatioPercent: Math.round((r.payloadCapacity / r.mass) * 100 * 100) / 100,
    reliability: r.reliability
  }));

  const agencies = ['All', 'ISRO', 'SpaceX', 'NASA', 'ESA'];

  return (
    <section id="rocket-payload-comparison" className="py-12 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
              <Rocket className="w-3.5 h-3.5 text-cyan-400" />
              <span>Advanced Aerospace Analytics</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Rocket Mass & Payload Capacity Comparison</h2>
            <p className="text-slate-400 mt-1 text-xs sm:text-sm max-w-2xl">
              Comparative analysis of launch vehicle gross mass, fuel capacity, and payload delivery efficiency across ISRO, SpaceX, NASA, and ESA launch systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              {agencies.map(agency => (
                <button
                  key={agency}
                  onClick={() => setAgencyFilter(agency)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    agencyFilter === agency ? 'bg-cyan-500 text-slate-950 font-bold shadow-md' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {agency}
                </button>
              ))}
            </div>

            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setChartMode('bar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  chartMode === 'bar' ? 'bg-blue-600 text-white font-bold shadow-md' : 'text-slate-300 hover:text-white'
                }`}
              >
                Bar Chart
              </button>
              <button
                onClick={() => setChartMode('scatter')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  chartMode === 'scatter' ? 'bg-blue-600 text-white font-bold shadow-md' : 'text-slate-300 hover:text-white'
                }`}
              >
                Scatter Efficiency
              </button>
            </div>
          </div>
        </div>

        {/* Visualization Grid / Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-2 bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Gross Vehicle Mass vs Payload Capacity</h3>
                <p className="text-xs text-slate-400">Comparing total rocket weight (tons) with payload delivery capability (kg).</p>
              </div>
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>

            <div className="h-80 w-full">
              {chartMode === 'bar' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                      formatter={(val: any, name: any) => [name === 'payloadCapacityKg' ? `${Number(val).toLocaleString()} kg` : `${val} tons`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="totalMassTons" name="Gross Mass (t)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="fuelMassTons" name="Fuel Mass (t)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="payloadCapacityTons" name="Payload Capacity (100kg units)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" dataKey="totalMassTons" name="Gross Mass" unit=" t" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis type="number" dataKey="payloadCapacityKg" name="Payload Capacity" unit=" kg" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <ZAxis type="number" dataKey="reliability" range={[60, 200]} name="Reliability %" />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                      formatter={(val: any, name: any) => [name === 'Payload Capacity' ? `${Number(val).toLocaleString()} kg` : `${val}`, name]}
                    />
                    <Scatter name="Launch Vehicles" data={chartData} fill="#06b6d4" />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Efficiency Breakdown Side Card */}
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Payload Efficiency Ratios</h3>
                <p className="text-xs text-slate-400">Payload-to-Gross Mass Index</p>
              </div>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {filteredRockets.map(r => {
                const ratio = ((r.payloadCapacity / r.mass) * 100).toFixed(2);
                return (
                  <div key={r.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{r.name}</span>
                      <span className="font-mono text-cyan-400 font-semibold">{ratio}% payload ratio</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, Number(ratio) * 15)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Agency: {r.agency}</span>
                      <span>Capacity: {r.payloadCapacity.toLocaleString()} kg</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-blue-950/50 rounded-xl border border-blue-800/60 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                Higher payload ratios reflect optimized propellant fraction and structural mass efficiency used by quantum trajectory allocation.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
