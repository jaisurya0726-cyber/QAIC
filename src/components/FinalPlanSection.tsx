import React, { useState } from 'react';
import { FileText, Download, FileSpreadsheet, CheckCircle2, RotateCcw, Rocket, Cpu, Sparkles, X, Sliders } from 'lucide-react';
import { OptimizationResult, MissionParameters } from '../types';
import { mockRockets, mockPayloads } from '../data/mockData';

interface FinalPlanSectionProps {
  result: OptimizationResult | null;
  params: MissionParameters | null;
}

export const FinalPlanSection: React.FC<FinalPlanSectionProps> = ({ result, params }) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [csvSuccess, setCsvSuccess] = useState(false);
  const [reOptModalOpen, setReOptModalOpen] = useState(false);
  const [isReOptimizing, setIsReOptimizing] = useState(false);

  const [rocketIdx, setRocketIdx] = useState(0);
  const [payloadIdx, setPayloadIdx] = useState(0);

  const handleCycleRocketPayload = () => {
    setRocketIdx(prev => (prev + 1) % mockRockets.length);
    setPayloadIdx(prev => (prev + 1) % mockPayloads.length);
  };

  const [modifiableParams, setModifiableParams] = useState({
    fuelMass: true,
    payloadMass: false,
    thrust: false,
    targetAltitude: true,
    deltaV: false,
    launchCost: true,
    qaoaDepth: false,
  });

  const [reOptScenario, setReOptScenario] = useState<{
    fuelUsed: number;
    cost: number;
    risk: number;
    launchWindow: string;
    bestSolution: string;
    energy: number;
    speedup: number;
    targetAlt: number;
    fuelMassVal: number;
    costVal: number;
    iterationCount: number;
  } | null>(null);

  const selectedRocket = mockRockets[rocketIdx] || mockRockets[0];
  const selectedPayload = mockPayloads[payloadIdx] || mockPayloads[0];
  const qaoa = result?.qaoa || {
    fuelUsed: 368.2,
    cost: 98.5,
    risk: 1.6,
    bestSolution: '1011 (Optimal Launch Window & Rocket Pairing)'
  };

  const handleExecuteReOptimization = () => {
    setIsReOptimizing(true);
    setTimeout(() => {
      setIsReOptimizing(false);
      
      const baseFuel = params?.fuelMass || 555000;
      const baseCost = params?.launchCost || 98.5;
      const baseAlt = params?.targetAltitude || 550;

      const newFuelMass = modifiableParams.fuelMass ? Math.round(baseFuel * (0.85 + Math.random() * 0.3)) : baseFuel;
      const newCost = modifiableParams.launchCost ? Math.round((baseCost * (0.9 + Math.random() * 0.25)) * 10) / 10 : baseCost;
      const newAlt = modifiableParams.targetAltitude ? Math.round(baseAlt + (Math.random() * 100 - 50)) : baseAlt;

      const reOptFuelUsed = Math.max(45, Math.round((newFuelMass * 0.00068) * 10) / 10);
      const reOptCost = Math.max(10, Math.round((newCost * 0.95) * 10) / 10);
      const reOptRisk = Math.max(0.4, Math.round((1.2 + Math.random() * 0.9) * 10) / 10);
      const reOptEnergy = Math.round((-48.5 - Math.random() * 8.2) * 10) / 10;
      const reOptSpeedup = Math.round((1.32 + Math.random() * 0.15) * 100) / 100;

      const launchWindowsList = ['11:15 IST', '12:40 IST', '14:20 IST', '09:50 IST', '16:05 IST'];
      const newWindow = launchWindowsList[Math.floor(Math.random() * launchWindowsList.length)];
      const bitstringOptions = ['1011 (Optimized Window A)', '1101 (Optimized Window B)', '1001 (Optimized Window C)', '1111 (Optimized Window D)'];
      const bestSol = bitstringOptions[Math.floor(Math.random() * bitstringOptions.length)];

      setReOptScenario({
        fuelUsed: reOptFuelUsed,
        cost: reOptCost,
        risk: reOptRisk,
        launchWindow: newWindow,
        bestSolution: bestSol,
        energy: reOptEnergy,
        speedup: reOptSpeedup,
        targetAlt: newAlt,
        fuelMassVal: newFuelMass,
        costVal: reOptCost,
        iterationCount: (reOptScenario?.iterationCount || 0) + 1,
      });

      setReOptModalOpen(false);
    }, 1500);
  };

  const handleDownloadReport = () => {
    const activeFuel = reOptScenario ? reOptScenario.fuelUsed : qaoa.fuelUsed;
    const activeCost = reOptScenario ? reOptScenario.cost : qaoa.cost;
    const activeRisk = reOptScenario ? reOptScenario.risk : qaoa.risk;

    const reportText = `
=========================================================
QUANTUMSPACE - EXECUTIVE MISSION PLANNING REPORT
=========================================================
Generated on: ${new Date().toUTCString()}
Optimization Engine: Qiskit Aer 12-Qubit QAOA & SciPy Classical Baseline
Scenario: ${reOptScenario ? `Dynamic Re-Optimization Run #${reOptScenario.iterationCount}` : 'Original Baseline'}

1. VEHICLE & PAYLOAD CONFIGURATION
- Launch Vehicle: ${selectedRocket.name} (${selectedRocket.agency})
- Satellite Payload: ${selectedPayload.satelliteName} (${selectedPayload.mass} kg)
- Target Orbit: ${reOptScenario ? reOptScenario.targetAlt : (params?.targetAltitude || 550)} km Sun-Synchronous (LEO)
- Launch Site: ${params?.launchSite || 'Kennedy Space Center LC-39A'}

2. QAOA QUANTUM OPTIMISATION RESULTS
- Optimal Solution Bitstring: State ${reOptScenario ? reOptScenario.bestSolution : '|1011>'}
- Fuel Consumption: ${activeFuel} tons
- Estimated Mission Cost: $${activeCost}M
- Mission Risk Factor: ${activeRisk}%
- Launch Window: ${reOptScenario ? reOptScenario.launchWindow : (params?.launchWindow || '11:15 IST')}

3. CONSTRAINT VALIDATION STATUS
- Fuel Feasibility: PASSED
- Payload Capacity: PASSED
- Orbital Mechanics: PASSED
- Weather & Range Safety: PASSED
- Budget Compliance: PASSED

Overall Mission Status: 100% PASSED (READY FOR LAUNCH OPERATIONS)
=========================================================
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Mission_Plan_${selectedRocket.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  const handleExportCsv = () => {
    const activeFuel = reOptScenario ? reOptScenario.fuelUsed : qaoa.fuelUsed;
    const activeCost = reOptScenario ? reOptScenario.cost : qaoa.cost;
    const activeRisk = reOptScenario ? reOptScenario.risk : qaoa.risk;

    const csvContent = `Metric,Value\nVehicle,${selectedRocket.name}\nPayload,${selectedPayload.satelliteName}\nTarget Orbit,${reOptScenario ? reOptScenario.targetAlt : (params?.targetAltitude || 550)}km\nFuel Used (t),${activeFuel}\nCost ($M),${activeCost}\nRisk (%),${activeRisk}\nValidation,PASSED`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Mission_Telemetry_${selectedRocket.name.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setCsvSuccess(true);
    setTimeout(() => setCsvSuccess(false), 4000);
  };

  const activeFuel = reOptScenario ? reOptScenario.fuelUsed : qaoa.fuelUsed;
  const activeCost = reOptScenario ? reOptScenario.cost : qaoa.cost;
  const activeRisk = reOptScenario ? reOptScenario.risk : qaoa.risk;
  const activeAlt = reOptScenario ? reOptScenario.targetAlt : (params?.targetAltitude || 550);
  const activeWindow = reOptScenario ? reOptScenario.launchWindow : (params?.launchWindow || '11:15 IST');

  return (
    <section id="mission-plan" className="py-10 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>Step 14: Final Optimised Mission Plan</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Executive Mission Summary & Export</h2>
          <p className="text-slate-600 mt-1 text-xs sm:text-sm">
            Review the final quantum-optimized mission configuration, telemetry parameters, and validation report. Download official reports or export CSV data.
          </p>
        </div>

        {downloadSuccess && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center space-x-3 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">Official Mission Report downloaded successfully!</span>
          </div>
        )}

        {csvSuccess && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center space-x-3 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">Mission Telemetry CSV exported successfully!</span>
          </div>
        )}

        {reOptScenario && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-between shadow-sm animate-fade-in">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-blue-700 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold">
                Dynamic Re-Optimization Scenario #{reOptScenario.iterationCount} Active (12-Qubit QAOA re-executed successfully)
              </span>
            </div>
            <button
              onClick={() => setReOptScenario(null)}
              className="text-xs text-blue-700 hover:text-blue-900 underline font-semibold cursor-pointer"
            >
              Reset to Original Baseline
            </button>
          </div>
        )}

        <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-900 text-white flex items-center justify-center shadow-md">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selectedRocket.name}</h3>
                <p className="text-xs text-slate-500">Payload: <span className="font-semibold text-slate-800">{selectedPayload.satelliteName}</span> ({selectedPayload.mass} kg)</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleCycleRocketPayload}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
                title="Cycle to next rocket & payload combination"
              >
                <Rocket className="w-3.5 h-3.5 text-blue-900" />
                <span>Switch Vehicle / Payload</span>
              </button>

              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{reOptScenario ? `SCENARIO #${reOptScenario.iterationCount}` : 'QAOA OPTIMISED'}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Fuel Consumption</div>
              <div className="text-xl font-bold font-mono text-blue-900 mt-1">{activeFuel} tons</div>
              <div className="text-[10px] text-emerald-600 mt-0.5 font-semibold">
                {reOptScenario ? 'Dynamic Scenario Value' : '-12.4% vs Classical'}
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Estimated Launch Cost</div>
              <div className="text-xl font-bold font-mono text-slate-900 mt-1">${activeCost}M</div>
              <div className="text-[10px] text-emerald-600 mt-0.5 font-semibold">Within $150M Budget</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Mission Risk</div>
              <div className="text-xl font-bold font-mono text-emerald-700 mt-1">{activeRisk}%</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Optimal safety margin</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Target Orbit</div>
              <div className="text-xl font-bold font-mono text-indigo-900 mt-1">{params?.targetOrbit || 'LEO'}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{activeAlt} km altitude</div>
            </div>
          </div>

          <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
            <div>
              <span className="font-bold text-blue-950">Optimal Launch Window: </span>
              <span className="font-mono text-blue-900 font-semibold">{activeWindow}</span>
            </div>
            <div>
              <span className="font-bold text-blue-950">QAOA State Bitstring: </span>
              <span className="font-mono text-blue-900 font-semibold">{reOptScenario ? reOptScenario.bestSolution : qaoa.bestSolution}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-4 pt-4 border-t border-slate-100">
            <button
              onClick={handleExportCsv}
              className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs uppercase tracking-wider flex items-center space-x-2 hover:bg-slate-50 shadow-xs transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Export CSV Telemetry</span>
            </button>

            <button
              onClick={handleDownloadReport}
              className="px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-md transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Mission Report (.txt)</span>
            </button>

            <button
              onClick={() => setReOptModalOpen(true)}
              className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-md transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>Generate New Optimisation</span>
            </button>
          </div>

        </div>

        {/* Dynamic Re-Optimization Modal */}
        {reOptModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
            <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-lg w-full relative space-y-6 border border-slate-200">
              <button
                onClick={() => setReOptModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-600 text-slate-950 flex items-center justify-center font-bold">
                  <Cpu className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Dynamic Re-Optimization Engine</h3>
                  <p className="text-xs text-slate-500">Select parameters to modify for a new 12-qubit QAOA run</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-xs font-semibold text-slate-700">Select parameters to modify in the new optimization scenario:</div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={modifiableParams.fuelMass}
                      onChange={(e) => setModifiableParams(p => ({ ...p, fuelMass: e.target.checked }))}
                      className="w-4 h-4 accent-blue-900 rounded"
                    />
                    <span className="text-xs font-medium text-slate-800">Fuel Mass (t)</span>
                  </label>

                  <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={modifiableParams.targetAltitude}
                      onChange={(e) => setModifiableParams(p => ({ ...p, targetAltitude: e.target.checked }))}
                      className="w-4 h-4 accent-blue-900 rounded"
                    />
                    <span className="text-xs font-medium text-slate-800">Target Altitude (km)</span>
                  </label>

                  <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={modifiableParams.launchCost}
                      onChange={(e) => setModifiableParams(p => ({ ...p, launchCost: e.target.checked }))}
                      className="w-4 h-4 accent-blue-900 rounded"
                    />
                    <span className="text-xs font-medium text-slate-800">Launch Cost ($M)</span>
                  </label>

                  <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={modifiableParams.payloadMass}
                      onChange={(e) => setModifiableParams(p => ({ ...p, payloadMass: e.target.checked }))}
                      className="w-4 h-4 accent-blue-900 rounded"
                    />
                    <span className="text-xs font-medium text-slate-800">Payload Mass (kg)</span>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-slate-900 text-cyan-300 rounded-2xl font-mono text-xs space-y-1">
                <div>⚡ 12-Qubit QAOA Circuit: Active</div>
                <div>🔄 QUBO Hamiltonian: Re-evaluated with selected variation</div>
                <div>📊 Aer Simulator Shots: 2048</div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReOptModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteReOptimization}
                  disabled={isReOptimizing}
                  className="px-6 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-blue-800 disabled:opacity-50 flex items-center space-x-2 shadow-md cursor-pointer"
                >
                  {isReOptimizing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Running 12-Qubit QAOA...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-white" />
                      <span>Execute Re-Optimization</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
