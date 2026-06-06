/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Home,
  ShieldAlert,
  Droplet,
  TrendingUp,
  DollarSign,
  Target,
  Megaphone,
  Users2,
  FileText,
  Award,
  Menu,
  X,
  Layers,
  ChevronRight
} from 'lucide-react';

// Scenario Components
import Inicio from './escenarios/inicio';
import EscenarioA from './escenarios/escenario_A';
import EscenarioB from './escenarios/escenario_B';
import EscenarioC from './escenarios/escenario_C';
import EscenarioD from './escenarios/escenario_D';
import EscenarioE from './escenarios/escenario_E';
import EscenarioF from './escenarios/escenario_F';
import EscenarioG from './escenarios/escenario_G';
import Reporte from './escenarios/reporte';
import Conclusiones from './escenarios/conclusiones';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Tabs Definitions
  const tabs = [
    { id: 'inicio', label: 'Inicio', subtitle: 'Presentación', icon: Home, category: 'General' },
    { id: 'A', label: 'Escenario A', subtitle: 'Abastecimiento (Sistemas Lin)', icon: ShieldAlert, category: 'Simulaciones' },
    { id: 'B', label: 'Escenario B', subtitle: 'Carburantes (EDO)', icon: Droplet, category: 'Simulaciones' },
    { id: 'C', label: 'Escenario C', subtitle: 'Precios de Papa (Interp)', icon: TrendingUp, category: 'Simulaciones' },
    { id: 'D', label: 'Escenario D', subtitle: 'Gasto Acumulado (Integra)', icon: DollarSign, category: 'Simulaciones' },
    { id: 'E', label: 'Escenario E', subtitle: 'Umbral de Colapso (Raíces)', icon: Target, category: 'Simulaciones' },
    { id: 'F', label: 'Escenario F', subtitle: 'Rumores (Sist Singular)', icon: Megaphone, category: 'Simulaciones' },
    { id: 'G', label: 'Escenario G', subtitle: 'Conflictos Sociales (EDO)', icon: Users2, category: 'Simulaciones' },
    { id: 'conclusiones', label: 'Conclusiones', subtitle: 'Cierre del Proyecto', icon: Award, category: 'Resultados' },
  ];

  const handleNavigate = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased font-sans">
      
      {/* Mobile Top Header */}
      <header className="md:hidden w-full bg-slate-900 border-b border-slate-800 px-4 py-3.5 flex justify-between items-center sticky top-0 z-40 print:hidden">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-sky-400" />
          <span className="text-xs font-bold font-mono tracking-tight text-white uppercaseSmall">
            Simulador Métodos Numéricos
          </span>
        </div>
        <button
          id="btn-mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Persistent Left Sidebar / Drawer */}
      <aside
        id="side-bar"
        className={`fixed inset-y-0 left-0 w-64 bg-slate-900/95 md:bg-slate-900 border-r border-slate-850 flex flex-col z-50 transform md:transform-none md:relative transition-transform duration-300 print:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header Brand */}
        <div className="px-5 py-5 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500/15 rounded-lg flex items-center justify-center text-sky-400">
              <Layers className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold tracking-tight text-white font-mono leading-none uppercase">
                MÉTODOS NUMÉRICOS III
              </div>
              <div className="text-[9px] text-sky-400 font-mono mt-0.5">Informática - Proy. Final</div>
            </div>
          </div>
          <button
            id="btn-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-500 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation lists classified by category */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto no-scrollbar">
          {['General', 'Simulaciones', 'Resultados'].map((category) => {
            const categoryTabs = tabs.filter((t) => t.category === category);
            return (
              <div key={category} className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 font-bold tracking-widest block px-2.5 mb-1 bg-slate-950/20 py-0.5 rounded">
                  {category}
                </span>
                {categoryTabs.map((tab) => {
                  const IconComp = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`tab-nav-${tab.id}`}
                      onClick={() => handleNavigate(tab.id)}
                      className={`w-full hover:cursor-pointer text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between group transition ${
                        isActive
                           ? 'bg-sky-500/10 text-sky-300 border-l-[3px] border-sky-400'
                           : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <IconComp
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${
                            isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-400'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-semibold leading-none">{tab.label}</div>
                          <div className="text-[9px] text-slate-500 leading-none mt-0.5">
                            {tab.subtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 text-slate-600 transition-transform ${
                          isActive ? 'text-sky-400 translate-x-0.5' : 'group-hover:translate-x-0.5'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer credit panel */}
        <div className="p-4 border-t border-slate-850 text-[10px] text-slate-500 text-center font-mono space-y-0.5">
          <div>© MATERIA METODOS NUMERICOS I, 2026</div>
          <div>Universidad Mayor de San Andrés</div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 min-w-0 bg-slate-950 p-4 md:p-6 lg:p-8 flex flex-col justify-between overflow-y-auto print:bg-white print:p-0">
        
        {/* Dynamic active tab page renderer */}
        <div className="flex-1">
          {activeTab === 'inicio' && <Inicio onNavigate={handleNavigate} />}
          {activeTab === 'A' && <EscenarioA />}
          {activeTab === 'B' && <EscenarioB />}
          {activeTab === 'C' && <EscenarioC />}
          {activeTab === 'D' && <EscenarioD />}
          {activeTab === 'E' && <EscenarioE />}
          {activeTab === 'F' && <EscenarioF />}
          {activeTab === 'G' && <EscenarioG />}
          {activeTab === 'conclusiones' && <Conclusiones />}
        </div>

        {/* Page footer credit */}
        <footer className="mt-12 pt-6 border-t border-slate-900 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2 font-mono print:hidden">
          <div>Docente: Lic. Brigida Carvajal Blanco • Métodos Numéricos III</div>
          <div>DEFENSA FINAL • Carrera de Informática</div>
        </footer>
      </main>
    </div>
  );
}
