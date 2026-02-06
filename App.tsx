
import React, { useState } from 'react';
import { LocationType, AppState, LocationData } from './types';
import LocationControl from './components/LocationControl';

const INITIAL_DATA: AppState = {
  currentLocation: 'Duero',
  locations: {
    'Duero': {
      temperature: 23.4,
      humidity: 45,
      co2: 420,
      fans: [
        { id: 'd-fan-1', name: 'Extractor Principal', speed: 80, isActive: true },
        { id: 'd-fan-2', name: 'Impulsor Norte', speed: 60, isActive: false },
      ],
      filters: [
        { id: 'd-f-1', name: 'HEPA A1', health: 85, lastReplaced: '2023-11-12' },
        { id: 'd-f-2', name: 'Carbon Activo B2', health: 42, lastReplaced: '2023-08-05' },
      ]
    },
    'Daviplus': {
      temperature: 21.8,
      humidity: 52,
      co2: 395,
      fans: [
        { id: 'dv-fan-1', name: 'Climatizador Central', speed: 90, isActive: true },
        { id: 'dv-fan-2', name: 'Retorno Sala A', speed: 45, isActive: true },
        { id: 'dv-fan-3', name: 'Retorno Sala B', speed: 45, isActive: true },
      ],
      filters: [
        { id: 'dv-f-1', name: 'Principal G4', health: 92, lastReplaced: '2024-01-20' },
        { id: 'dv-f-2', name: 'Final F7', health: 15, lastReplaced: '2023-04-10' },
      ]
    }
  }
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_DATA);

  const updateLocationData = (newData: LocationData) => {
    setState(prev => ({
      ...prev,
      locations: {
        ...prev.locations,
        [prev.currentLocation]: newData
      }
    }));
  };

  const currentLocationData = state.locations[state.currentLocation];

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-800">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6 flex flex-col">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Daviplus</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Air Control v2.4</p>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">Locales</p>
          {(['Duero', 'Daviplus'] as LocationType[]).map(loc => (
            <button
              key={loc}
              onClick={() => setState(prev => ({ ...prev, currentLocation: loc }))}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 group ${
                state.currentLocation === loc 
                ? 'bg-blue-50 text-blue-600 font-semibold shadow-sm border border-blue-100' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${state.currentLocation === loc ? 'bg-blue-600' : 'bg-slate-300'}`} />
              {loc}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
              <img src="https://picsum.photos/100" alt="Admin" />
            </div>
            <div>
              <p className="text-sm font-bold">Admin Central</p>
              <p className="text-xs text-slate-500">Mantenimiento</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Control de {state.currentLocation}</h2>
            <p className="text-slate-500">Panel de gestión de ventilación y purificación Daviplus.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              SISTEMA ONLINE
            </div>
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
          </div>
        </header>

        <LocationControl 
          locationName={state.currentLocation} 
          data={currentLocationData} 
          onUpdate={updateLocationData}
        />

        <footer className="mt-12 text-center text-slate-400 text-xs">
          © 2024 Daviplus Industrial Air Solutions. Todos los derechos reservados. 
          <span className="mx-2">|</span>
          Protocolo de Purificación Activo
        </footer>
      </main>
    </div>
  );
};

export default App;
