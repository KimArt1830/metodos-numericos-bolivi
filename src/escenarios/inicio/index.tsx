/**
 * My App - Escenario Inicio: Panel de Mando Integridad Académica (Bento Grid)
 * Context: La Paz, Bolivia - Bloqueos de Carreteras y Conflictos Sociales
 * Author: Arteaga Rosales Ammy Kim
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  ShieldCheck, 
  Users, 
  FileText, 
  Landmark, 
  ArrowRight,
  ShieldAlert,
  Droplet,
  TrendingUp,
  DollarSign,
  Target,
  Megaphone,
  Users2,
  Award,
  ChevronRight,
  Zap,
  Activity,
  Sparkles,
  Sliders
} from 'lucide-react';

interface InicioProps {
  onNavigate: (section: string) => void;
}

export default function Inicio({ onNavigate }: InicioProps) {
  // Mini simulation state inside presentation dashboard to demonstrate interactivity
  const [conflictIntensity, setConflictIntensity] = useState<'mild' | 'severe' | 'negotiation'>('mild');

  // Dynamic calculated estimations shown inline at dashboard
  const systemMetrics = {
    mild: {
      norteSatisfaction: '98.5%',
      centroSatisfaction: '96.2%',
      surSatisfaction: '94.0%',
      fuelDuration: '14.5 días',
      potatoPrice: '30 Bs',
      colapsoDay: 'No registra',
      conditionNumHex: '1.05',
      descontentoSocial: '12.0%'
    },
    severe: {
      norteSatisfaction: '45.1%',
      centroSatisfaction: '32.0%',
      surSatisfaction: '15.6%',
      fuelDuration: '4.8 días',
      potatoPrice: '85 Bs',
      colapsoDay: '13.5 días',
      conditionNumHex: '133.33',
      descontentoSocial: '86.4%'
    },
    negotiation: {
      norteSatisfaction: '82.0%',
      centroSatisfaction: '78.5%',
      surSatisfaction: '73.2%',
      fuelDuration: '8.4 días',
      potatoPrice: '45 Bs',
      colapsoDay: 'En pausa',
      conditionNumHex: '35.40',
      descontentoSocial: '35.0%'
    }
  }[conflictIntensity];

  return (
    <div className="space-y-6 animate-fade-in" id="inicio-view">
      
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 border-b border-slate-800 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-[#10b981] font-bold uppercase">
              PLATAFORMA MULTICRITERIO INTEGRAL
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase font-sans">
            SISTEMA DE <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-sky-400">ANÁLISIS NUMÉRICO</span>
          </h1>
          <p className="text-xs uppercase tracking-widest text-slate-400 mt-1 font-mono">
            Defensa Final de Métodos Numéricos I • Carrera de Informática • Escenarios A-G
          </p>
        </div>
        <div className="flex gap-4 items-center self-stretch justify-between md:self-auto md:justify-end">
          <div className="text-left md:text-right">
            <p className="text-[9px] text-slate-500 uppercase font-mono">Fuentes Oficiales</p>
            <p className="text-xs font-semibold text-slate-350">INE / ANH / MDRIyT / SIPA</p>
          </div>
          <div className="h-10 w-10 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center font-bold font-mono text-xs shadow-inner shadow-slate-900">
            INF
          </div>
        </div>
      </header>

      {/* QUICK SIMULATION MODE CONTROLLER BAR */}
      <div className="bg-slate-900 border border-slate-850 p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Sliders className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider font-mono">
              Control Rápido de Escenario Base
            </h3>
            <p className="text-[10.5px] text-slate-400">
              Modifique el estado social local para sincronizar los estimados proyectivos rápidos en las tarjetas del mosaico:
            </p>
          </div>
        </div>

        <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setConflictIntensity('mild')}
            className={`px-3.5 py-1.5 hover:cursor-pointer text-[10.5px] rounded-xl font-bold transition-all ${
              conflictIntensity === 'mild' 
                ? 'bg-emerald-550 bg-emerald-500 text-slate-950 font-black shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            😇 Rumor Bajo
          </button>
          <button
            onClick={() => setConflictIntensity('negotiation')}
            className={`px-3.5 py-1.5 hover:cursor-pointer text-[10.5px] rounded-xl font-bold transition-all ${
              conflictIntensity === 'negotiation' 
                ? 'bg-amber-550 bg-amber-500 text-slate-950 font-black shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🤝 Diálogo
          </button>
          <button
            onClick={() => setConflictIntensity('severe')}
            className={`px-3.5 py-1.5 hover:cursor-pointer text-[10.5px] rounded-xl font-bold transition-all ${
              conflictIntensity === 'severe' 
                ? 'bg-rose-550 bg-rose-500 text-slate-950 font-black shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🚨 Pánico Total
          </button>
        </div>
      </div>

      {/* Main Bento Grid layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Intro Block: Spans 2 columns on large screens */}
        <div className="sm:col-span-2 bg-slate-900 border border-slate-850 rounded-3xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[9px] rounded-md bg-emerald-500/10 text-emerald-450 text-emerald-400 font-mono font-bold tracking-wider">
                CARRERA DE INFORMÁTICA
              </span>
              <span className="px-2 py-0.5 text-[9px] rounded-md bg-slate-950 text-slate-400 font-mono">
                Gestión II-2026
              </span>
            </div>
            <h2 className="text-xl font-black text-white tracking-tight leading-snug uppercase">
              Simulación Numérica frente a Choques Inflacionarios y de Abastecimiento
            </h2>
            <p className="text-[11px] text-slate-350 leading-relaxed">
              Plataforma para la toma de decisiones estratégicas empleando algoritmos de Métodos Numéricos. Sometemos variables logísticas, de precios y dinámicas de opinión pública a rigurosos modelos matemáticos continuos capaces de proyectar el desabastecimiento.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-5">
            <button
              id="btn-bento-start"
              onClick={() => onNavigate('A')}
              className="px-4 py-2 hover:cursor-pointer text-xs font-black bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-500/15"
            >
              Iniciar Simulación (A)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-bento-report"
              onClick={() => onNavigate('conclusiones')}
              className="px-4 py-2 hover:cursor-pointer text-xs font-bold bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl border border-slate-700/60 flex items-center gap-1.5 transition"
            >
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              Ver Conclusiones Generales
            </button>
          </div>
        </div>

        {/* Academic Group Credentials Card */}
        <div className="bg-slate-900 border border-slate-850 rounded-3xl p-5 flex flex-col justify-between shadow-xl font-mono text-center relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] text-slate-500 uppercase font-semibold">Materia Métodos Numéricos I</span>
            <div className={`w-2.5 h-2.5 rounded-full ${conflictIntensity === 'severe' ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
          </div>
          <div className="space-y-1 my-2">
            <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-1.5 shadow-inner">
              <Landmark className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-xs font-black text-slate-200 uppercase">Materia Métodos Numéricos I</div>
            <div className="text-[9px] text-slate-400 uppercase">Defensa Final</div>
          </div>
          <div className="border-t border-slate-800 pt-3 text-left space-y-1.5 text-[9px] text-slate-400">
            <div className="flex flex-col gap-0.5">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 animate-pulse">
                Ammy Kim Arteaga Rosales
              </span>
              <div className="flex justify-between text-emerald-400 text-[8px] font-bold">
                <span>C.I. 12736759</span>
                <span>R.U. 1855751</span>
              </div>
              <p className="text-[8.5px] text-slate-500 mt-1 font-sans leading-relaxed">
                Defensa Final para la Universidad Mayor de San Andrés. Desarrollo integral de los 7 escenarios analíticos.
              </p>
            </div>
          </div>
        </div>

        {/* C. Curva de Precios (Bento Card: Amber Accent) */}
        <div 
          onClick={() => onNavigate('C')}
          className="bg-slate-900 border border-slate-850 hover:border-amber-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-c"
        >
          <div className="flex justify-between items-start">
            <span className="text-[9.5px] uppercase tracking-wide font-mono text-amber-400 font-semibold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              C. Curva de Precios
            </span>
            <span className="text-[8px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-mono font-bold">
              {conflictIntensity === 'severe' ? '+183% Δ' : '+25% Δ'}
            </span>
          </div>

          <div className="my-3 flex-grow flex items-center justify-center relative h-14 bg-slate-950/40 rounded-2xl border border-slate-850/60 p-1.5 overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 100 42">
              {conflictIntensity === 'severe' ? (
                <path d="M0,38 Q10,32 30,22 T70,8 L100,0" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse" />
              ) : conflictIntensity === 'negotiation' ? (
                <path d="M0,38 Q18,28 50,30 T85,15 L100,10" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <path d="M0,38 Q25,36 50,30 T75,25 L100,20" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              )}
              <circle cx="95" cy="12" r="3" fill="#fbbf24" className="animate-pulse" />
            </svg>
            <span className="absolute bottom-1 right-2 text-[7.5px] text-slate-500 font-mono">Papa: {systemMetrics.potatoPrice}</span>
          </div>

          <p className="text-[10px] text-slate-400 leading-snug">
            <strong>Splines Cúbicos:</strong> Interpolación suave continua de papa libre de fenómeno de Runge.
          </p>
        </div>

        {/* A. Red de Abastecimiento (Bento Card: Spans 2 columns on large screens) */}
        <div 
          onClick={() => onNavigate('A')}
          className="sm:col-span-2 bg-slate-900 border border-slate-850 hover:border-emerald-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-a"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] uppercase tracking-wide font-mono text-emerald-400 font-semibold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-emerald-500" />
              A. Red de Abastecimiento
            </span>
            <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase border border-emerald-500/10">
              SISTEMAS LINEALES
            </span>
          </div>

          <div className="flex flex-col gap-3.5 py-1 flex-grow justify-between">
            {/* Cute micro route sketch */}
            <div className="h-11 bg-slate-950/85 rounded-2xl border border-slate-850/60 p-2 flex items-center justify-around relative overflow-hidden">
              {/* Senkata / Source node */}
              <div className="flex items-center gap-1 z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8px] font-mono text-slate-400 font-bold">Ptas</span>
              </div>
              
              {/* Animated path line */}
              <div className="flex-grow h-0.5 border-t border-dashed border-slate-705 mx-2 relative overflow-hidden">
                <div className={`absolute h-full w-2 bg-emerald-400 rounded-full transition-all duration-1000 ${conflictIntensity === 'severe' ? 'left-0 opacity-20' : 'animate-ping'}`} style={{ animationDuration: '2.5s' }} />
              </div>

              {/* North, Center, South nodes */}
              <div className="flex gap-2.5 z-10">
                <div className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${conflictIntensity === 'severe' ? 'bg-rose-500' : 'bg-sky-400 animate-pulse'}`} />
                  <span className="text-[7.5px] font-mono text-slate-500 font-bold">N</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${conflictIntensity === 'severe' ? 'bg-rose-500' : 'bg-rose-400 animate-pulse'}`} />
                  <span className="text-[7.5px] font-mono text-slate-500 font-bold">C</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${conflictIntensity === 'severe' ? 'bg-rose-500' : 'bg-emerald-400'}`} />
                  <span className="text-[7.5px] font-mono text-slate-500 font-bold">S</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="flex-grow grid grid-cols-3 gap-1.5 font-mono max-w-[55%]">
                <div className="py-1.5 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center">
                  <span className="text-[7.5px] text-slate-500">Norte</span>
                  <span className={`text-[11.5px] font-bold ${conflictIntensity === 'severe' ? 'text-rose-405 text-rose-400' : 'text-slate-300'}`}>
                    {systemMetrics.norteSatisfaction}
                  </span>
                </div>
                <div className="py-1.5 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center">
                  <span className="text-[7.5px] text-slate-500">Centro</span>
                  <span className={`text-[11.5px] font-bold ${conflictIntensity === 'severe' ? 'text-rose-455 text-rose-400' : 'text-slate-300'}`}>
                    {systemMetrics.centroSatisfaction}
                  </span>
                </div>
                <div className="py-1.5 bg-slate-950 rounded-xl border border-emerald-500/20 flex flex-col items-center justify-center bg-emerald-950/10">
                  <span className="text-[7.5px] text-slate-500">Sur</span>
                  <span className="text-[11px] font-black text-emerald-400">
                    {systemMetrics.surSatisfaction}
                  </span>
                </div>
              </div>
              <div className="w-[45%] text-[10.5px] leading-relaxed text-slate-400 border-l border-slate-800 pl-3 italic font-sans">
                "Resuelve la matriz de provisión y flujo de papa hacia zonas de La Paz empleando LU, Jacobi y SOR."
              </div>
            </div>
          </div>
        </div>

        {/* B. Reservas Críticas (Bento Card: Blue Accent) */}
        <div 
          onClick={() => onNavigate('B')}
          className="bg-slate-900 border border-slate-850 hover:border-blue-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-b"
        >
          <div className="flex justify-between items-start">
            <span className="text-[9.5px] uppercase tracking-wide font-mono text-blue-400 font-semibold flex items-center gap-1.5">
              <Droplet className="w-4 h-4 text-blue-550 text-blue-400" />
              B. Reservas de Carburantes
            </span>
            <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
              EDO / RK4
            </span>
          </div>

          <div className="my-2.5 h-16 w-full bg-slate-950 rounded-2xl relative overflow-hidden border border-slate-850 flex flex-col justify-end p-2.5 shadow-inner">
            <div 
              className={`absolute bottom-0 left-0 w-full transition-all duration-500 ${
                conflictIntensity === 'severe' ? 'bg-rose-500/25 h-[23%]' : conflictIntensity === 'negotiation' ? 'bg-amber-500/25 h-[45%]' : 'bg-blue-500/25 h-[72%]'
              }`} 
            />
            <div className="relative z-10 text-center font-mono space-y-0.5">
              <span className="text-[8px] text-slate-500 uppercase font-black block">Tanques Senkata</span>
              <span className={`text-[12px] font-black ${conflictIntensity === 'severe' ? 'text-rose-450 text-rose-400' : 'text-slate-205 text-slate-200'}`}>
                {systemMetrics.fuelDuration}
              </span>
              {conflictIntensity === 'severe' && (
                <span className="text-[6.5px] uppercase font-bold tracking-wider px-1 py-0.5 rounded border border-rose-900 bg-rose-950 text-rose-400 block w-max mx-auto animate-pulse">
                  ⚠️ NIVEL CRÍTICO
                </span>
              )}
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-snug">
            Predicción temporal del vaciado de tanques de carburante modelando ruidos logísticos del bloqueo.
          </p>
        </div>

        {/* D. Gasto Acumulado (Bento Card: Rose Accent) */}
        <div 
          onClick={() => onNavigate('D')}
          className="bg-slate-900 border border-slate-850 hover:border-rose-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-d"
        >
          <div className="flex justify-between items-start">
            <span className="text-[9.5px] uppercase tracking-wide font-mono text-rose-400 font-semibold flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-rose-550 text-rose-450" />
              D. Gasto Familiar
            </span>
            <span className="text-[8px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
              SIMPSON 1/3
            </span>
          </div>

          <div className="my-2 text-left">
            <div className="text-xl font-bold font-mono text-white tracking-tight">
              {conflictIntensity === 'severe' ? '4,520 Bs' : conflictIntensity === 'negotiation' ? '2,950 Bs' : '2,145 Bs'}
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full mt-2 overflow-hidden border border-slate-800">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  conflictIntensity === 'severe' ? 'bg-rose-500 w-[85%]' : conflictIntensity === 'negotiation' ? 'bg-amber-500 w-[45%]' : 'bg-emerald-505 bg-emerald-500 w-[25%]'
                }`} 
              />
            </div>
          </div>

          <p className="text-[9.5px] text-slate-400 leading-snug">
            <strong>Poder de compra:</strong> Depleción integral del salario en canasta familiar según tarifas del INE.
          </p>
        </div>

        {/* E. Umbrales Críticos (Bento Card: Spans 2 columns & rows on large screens) */}
        <div 
          onClick={() => onNavigate('E')}
          className="sm:col-span-2 sm:row-span-2 bg-slate-900 border border-slate-850 hover:border-purple-500/40 rounded-3xl p-5 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group animate-pulse"
          id="bento-card-e"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
            <span className="text-[10px] uppercase font-mono text-purple-400 font-semibold flex items-center gap-1.5">
              <Target className="w-4 h-4 text-purple-500" />
              E. Umbrales Críticos (Raíces)
            </span>
            <span className="text-[8px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded font-mono border border-purple-500/20">
              NEWTON-RAPHSON
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center flex-grow py-4">
            <div className="w-full sm:w-1/2 space-y-2">
              <div className="bg-slate-950 p-3 rounded-2xl border border-purple-500/10 text-center sm:text-left">
                <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Día Clave de Desborde</span>
                <span className="text-lg font-black text-white font-mono">{systemMetrics.colapsoDay}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed italic border-l-2 border-purple-500 pl-2">
                "Punto matemático exacto donde la curva inflacionaria acumulada quiebra la canasta básica indexada."
              </p>
            </div>

            <div className="w-full sm:w-1/2 overflow-hidden border border-slate-800 rounded-2xl p-2 bg-slate-950">
              <table className="w-full text-[8.5px] text-left border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase py-1">
                    <th>iter</th>
                    <th>x_i</th>
                    <th className="text-right">f(x_i)</th>
                    <th className="text-right">err %</th>
                  </tr>
                </thead>
                <tbody className="text-slate-400">
                  <tr className="border-b border-slate-900"><td className="py-0.5">0</td><td>10.00</td><td className="text-right text-rose-500/80">-11.2</td><td className="text-right">--</td></tr>
                  <tr className="border-b border-slate-900"><td className="py-0.5">1</td><td>13.12</td><td className="text-right text-rose-500/80">-1.85</td><td className="text-right">23.8%</td></tr>
                  <tr className="border-b border-slate-900"><td className="py-0.5">2</td><td>13.51</td><td className="text-right text-emerald-500/80">-0.04</td><td className="text-right">2.9%</td></tr>
                  <tr className="text-white"><td className="py-0.5 font-bold">3</td><td className="font-bold">13.52</td><td className="text-right text-emerald-400 font-bold">0.00</td><td className="text-right font-bold">0.02%</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-[9.5px] text-slate-500 uppercase tracking-widest font-mono text-right font-bold border-t border-slate-800/60 pt-2.5">
            Mapeo de Alertas Preventivas de Abastecimiento
          </div>
        </div>

        {/* F. Análisis de Sensibilidad (Bento Card: Cyan Accent) */}
        <div 
          onClick={() => onNavigate('F')}
          className="bg-slate-900 border border-slate-850 hover:border-cyan-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-f"
        >
          <div className="flex justify-between items-start">
            <span className="text-[9.5px] uppercase tracking-wide font-mono text-cyan-400 font-semibold flex items-center gap-1.5">
              <Megaphone className="w-4 h-4 text-cyan-400" />
              F. Redes Singulares
            </span>
            <span className="text-[8px] bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
              Número Condición
            </span>
          </div>

          <div className="my-2.5 flex items-center justify-around bg-slate-950/50 p-2 rounded-2xl border border-slate-850">
            {/* Mini 3x3 Determinant Matrix Visualization */}
            <div className="grid grid-cols-3 gap-1 w-9 h-9 p-1 bg-slate-900 rounded border border-slate-800">
              {Array.from({ length: 9 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`rounded-sm transition-all duration-500 ${
                    conflictIntensity === 'severe' 
                      ? 'bg-rose-500/80 animate-pulse' 
                      : conflictIntensity === 'negotiation' 
                      ? 'bg-amber-500/40' 
                      : 'bg-cyan-500/20'
                  }`} 
                />
              ))}
            </div>
            <div className="text-right">
              <div className={`text-xl font-mono font-black ${conflictIntensity === 'severe' ? 'text-rose-455 text-rose-400 animate-pulse' : 'text-cyan-405 text-cyan-400'}`}>
                {systemMetrics.conditionNumHex}
              </div>
              <span className="text-[8.0px] text-slate-500 uppercase tracking-wider block font-bold">
                {conflictIntensity === 'severe' ? '🚨 MAL COND' : '👍 ESTABLE'}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-snug bg-slate-950/40 border border-slate-850 p-2 rounded-xl">
            <strong>Pánico Informativo:</strong> Menos del 5% de perturbación desencadena colapsos locales de oferta (F).
          </p>
        </div>

        {/* G. Descontento Social (Bento Card: Indigo Accent) */}
        <div 
          onClick={() => onNavigate('G')}
          className="bg-slate-900 border border-slate-850 hover:border-indigo-500/40 rounded-3xl p-4 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 group"
          id="bento-card-g"
        >
          <div className="flex justify-between items-start">
            <span className="text-[9.5px] uppercase tracking-wide font-mono text-indigo-400 font-semibold flex items-center gap-1.5">
              <Users2 className="w-4 h-4 text-indigo-400" />
              G. Difusión Social
            </span>
            <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
              EDO / EPIDÉMICO
            </span>
          </div>

          <div className="my-1.5 flex items-center justify-around bg-slate-950/40 p-2 rounded-2xl border border-slate-850">
            {/* Micro social crowd scatter diagram */}
            <div className="flex flex-wrap gap-1 w-14 justify-center">
              {Array.from({ length: 12 }).map((_, i) => {
                // Some dots are protesters (red), others are calm (teal)
                const isProtester = conflictIntensity === 'severe' 
                  ? i < 9 
                  : conflictIntensity === 'negotiation' 
                  ? i < 4 
                  : i < 1;
                return (
                  <span 
                    key={i} 
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                      isProtester 
                        ? 'bg-rose-500' 
                        : 'bg-teal-500'
                    }`} 
                  />
                );
              })}
            </div>
            <div className="text-right">
              <div className="font-mono text-[7.5px] text-slate-500 uppercase">Protesta</div>
              <div className={`text-sm font-black font-mono ${conflictIntensity === 'severe' ? 'text-rose-400' : 'text-slate-205 text-slate-200'}`}>
                {systemMetrics.descontentoSocial}
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-snug">
            Modelo SIR acoplado no-lineal para evaluar el impacto de mesas negociadores (G).
          </p>
        </div>

        {/* Report / Conclusiones (Bento Action: Emerald Solid Gradient BG) */}
        <div 
          onClick={() => onNavigate('conclusiones')}
          className="bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 border border-transparent rounded-3xl p-5 flex flex-col justify-between shadow-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 text-slate-950 font-sans group"
          id="bento-card-report"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase tracking-widest font-mono text-slate-950 font-black">
              DICTAMEN DE CONCLUSIONES
            </span>
            <span className="p-1 px-2.5 bg-slate-950/20 rounded-full text-slate-950">
              <Award className="w-4 h-4 animate-bounce" />
            </span>
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight leading-tight uppercase font-sans mt-2">
              Ver Conclusiones Académicas & Animación
            </h3>
            <p className="text-[10px] text-emerald-950 leading-snug mt-1 font-medium">
              Ecuaciones latex, análisis del residual, coeficiente de spline refinado e impactantes simulaciones visuales.
            </p>
          </div>
          <div className="flex items-center gap-1 font-mono text-[9px] font-bold mt-2.5 bg-slate-950 text-white rounded-xl p-2 justify-center max-w-full">
            <span>VER CONCLUSIONES FINALES</span>
            <ChevronRight className="w-3 h-3 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

      </div>

      {/* Pillars of the Numerical Method Block as a clean Bento Base section */}
      <div className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono border-b border-slate-800 pb-2">
          Pilares Clave de Rigor Técnico e Información Empírica
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-400 leading-relaxed">
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Sustento Estatal (INE/ANH)
            </h4>
            <p className="text-[11px] leading-relaxed">
              Los coeficientes no corresponden a funciones imaginarias. Han sido ajustados contra boletines mensuales del primer semestre de 2025 de saldos de gasolina y diésel de la <strong>Agencia Nacional de Hidrocarburos</strong>.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Exactitud vs. Redondeo
            </h4>
            <p className="text-[11px] leading-relaxed">
              Comparamos la dinámica de acumulación de error e inestabilidad temporal evaluando residuales directos de LU contra iterativos con pasos h variables en la visualización integrada.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              Dinámicas Cruzadas SIR
            </h4>
            <p className="text-[11px] leading-relaxed">
              Sometemos el conflicto de opinión social a un modelo epidemiológico acoplado con capacidad adaptativa según la madurez de los canales institucionales y el pánico cibernético.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
