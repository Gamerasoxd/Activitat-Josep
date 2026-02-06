
import React, { useState, useEffect } from 'react';
import { LocationData, AIAdvice } from '../types';
import TemperatureChart from './TemperatureChart';
import { getAirOptimizationAdvice } from '../services/geminiService';

interface Props {
  locationName: string;
  data: LocationData;
  onUpdate: (newData: LocationData) => void;
}

const LocationControl: React.FC<Props> = ({ locationName, data, onUpdate }) => {
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const toggleFan = (id: string) => {
    const newFans = data.fans.map(f => f.id === id ? { ...f, isActive: !f.isActive } : f);
    onUpdate({ ...data, fans: newFans });
  };

  const updateFanSpeed = (id: string, speed: number) => {
    const newFans = data.fans.map(f => f.id === id ? { ...f, speed } : f);
    onUpdate({ ...data, fans: newFans });
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await getAirOptimizationAdvice(locationName, data);
    setAdvice(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Temperatura</p>
            <h3 className="text-2xl font-bold text-slate-800">{data.temperature}°C</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"></path></svg>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Humedad</p>
            <h3 className="text-2xl font-bold text-slate-800">{data.humidity}%</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Calidad CO2</p>
            <h3 className="text-2xl font-bold text-slate-800">{data.co2} ppm</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Chart & AI */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Tendencia de Temperatura</h3>
            <TemperatureChart currentTemp={data.temperature} />
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold">Daviplus Intelligent AI</h3>
                <p className="text-indigo-100 text-sm">Optimización de ambiente en tiempo real</p>
              </div>
              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                )}
                {isAnalyzing ? 'Analizando...' : 'Analizar'}
              </button>
            </div>
            {advice ? (
              <div className="bg-white/10 p-4 rounded-xl border border-white/10 space-y-2 animate-in slide-in-from-bottom-2 duration-300">
                <p className="font-bold text-cyan-300 uppercase text-xs tracking-wider">{advice.status}</p>
                <p className="text-sm italic">"{advice.recommendation}"</p>
                <div className="flex gap-4 pt-2 text-xs border-t border-white/10">
                  <span>Sugerencia Velocidad: <strong>{advice.optimalSettings.fanSpeed}%</strong></span>
                  <span>Objetivo: <strong>{advice.optimalSettings.targetTemp}°C</strong></span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-indigo-200">Presiona 'Analizar' para recibir recomendaciones basadas en los sensores actuales.</p>
            )}
          </div>
        </div>

        {/* Right: Controls */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Ventiladores</h3>
            <div className="space-y-4">
              {data.fans.map(fan => (
                <div key={fan.id} className="p-4 bg-slate-50 rounded-xl flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${fan.isActive ? 'bg-blue-600 text-white vent-active' : 'bg-slate-200 text-slate-400'}`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      </div>
                      <span className="font-semibold text-slate-700">{fan.name}</span>
                    </div>
                    <button 
                      onClick={() => toggleFan(fan.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${fan.isActive ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${fan.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {fan.isActive && (
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-500 w-8">Speed</span>
                      <input 
                        type="range" 
                        min="0" max="100" 
                        value={fan.speed} 
                        onChange={(e) => updateFanSpeed(fan.id, parseInt(e.target.value))}
                        className="flex-1 accent-blue-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer" 
                      />
                      <span className="text-xs font-bold text-blue-600 w-8">{fan.speed}%</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Estado de Filtros</h3>
            <div className="space-y-4">
              {data.filters.map(filter => (
                <div key={filter.id} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600 font-medium">{filter.name}</span>
                    <span className={`font-bold ${filter.health < 30 ? 'text-red-500' : 'text-slate-500'}`}>{filter.health}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-1000 ${filter.health < 30 ? 'bg-red-500' : 'bg-blue-500'}`} 
                      style={{ width: `${filter.health}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400">Último cambio: {filter.lastReplaced}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationControl;
