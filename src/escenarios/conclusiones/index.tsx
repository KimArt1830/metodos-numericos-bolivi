/**
 * My App - Conclusiones Generales e Impacto Académico
 * Context: La Paz, Bolivia - Bloqueos de Carreteras y Conflictos Sociales
 * Author: Arteaga Rosales Ammy Kim
 */

import React, { useState } from 'react';
import { 
  Award, 
  BookOpen, 
  Lightbulb, 
  ShieldAlert, 
  Sparkles, 
  HelpCircle, 
  Sliders, 
  Flame, 
  Droplet, 
  Activity, 
  ShieldCheck, 
  Zap, 
  ArrowRight,
  Smile,
  Frown,
  Users,
  Github
} from 'lucide-react';

export default function Conclusiones() {
  // Copied state for Git repository link
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Simulator states for interactive educational models
  const [condNum, setCondNum] = useState<number>(35); // Condition Number for the Interactive Thermometer
  const [reserveDays, setReserveDays] = useState<number>(14); // Remaining reservoir days
  const [chaosLevel, setChaosLevel] = useState<number>(45); // General conflict social level

  // Calculations for interactive models
  const errorAmplification = condNum * 0.05; // 5% data error * condition number
  const safetyStatus = reserveDays > 10 ? 'ESTABLE' : reserveDays > 5 ? 'CRÍTICO' : 'INMINENTE COLAPSO';

  return (
    <div className="space-y-8" id="conclusiones-view">
      
      {/* HEADER ROW */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 rounded-2xl text-emerald-400 border border-emerald-505 border-emerald-500/20 shadow-md">
              <Award className="w-7 h-7 animate-pulse text-emerald-405" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-405 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-850/40">
                PROYECTO ACADÉMICO INTEGRAL • MÉTODOS NUMÉRICOS III
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-white mt-1 uppercase text-slate-100">
                Conclusiones Generales e Impacto Metodológico
              </h2>
            </div>
          </div>
          <div className="text-right font-mono text-[10px] text-slate-500 hidden sm:block">
            <span>Bolivia • Carrera de Informática</span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mt-4 max-w-4xl">
          El análisis numérico aplicado a crisis sociales y de distribución en La Paz comprueba que la <strong>matemática continua</strong> no se limita a abstracciones teóricas. Mediante algoritmos acoplados, integramos variables socioeconómicas y geológicas para dotar el proceso de toma de decisiones de un rigor pragmático y categórico indudable.
        </p>
      </div>

      {/* DYNAMICS TOYS SECTION: EXPERIMENTOS INTERACTIVOS DE CONCLUSIÓN (Thermometer & Reservoirs) */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
          <Zap className="w-5 h-5 text-amber-400" />
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-200 font-mono">
            🎭 Panel de Demostración Visual Integradora (La Paz en Crisis)
          </h3>
        </div>
        
        <p className="text-xs text-slate-400 leading-relaxed mb-2">
          Juegue con los controles inferiores para visualizar cómo cambian las dinámicas de mal condicionamiento de matriz (F), depleción de combustible (B) y agitación social (G) de forma paralela e interactiva:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* TOY 1: EL TERMÓMETRO DE CONDICIONAMIENTO MATRICIAL */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Escenario F • Condición κ
              </span>
              <h4 className="text-xs font-black text-slate-200 uppercase tracking-wide">Termómetro de Inestabilidad</h4>
            </div>

            {/* Visual Thermometer drawing */}
            <div className="flex items-center gap-4 py-2">
              {/* Thermometer Stem */}
              <div className="relative w-8 h-40 bg-slate-900 rounded-full border border-slate-700/60 flex flex-col justify-end p-0.5 overflow-hidden shadow-inner">
                {/* Mercury fill */}
                <div 
                  className={`w-full rounded-b-full transition-all duration-500 bg-gradient-to-t ${
                    condNum > 100 
                      ? 'from-rose-700 to-rose-400 animate-pulse' 
                      : condNum > 50 
                      ? 'from-amber-600 to-amber-400' 
                      : 'from-emerald-600 to-emerald-400'
                  }`}
                  style={{ height: `${(condNum / 150) * 100}%` }}
                >
                  <div className="absolute top-1 left-0 right-0 h-1.5 bg-white/25 rounded-full blur-[0.5px] animate-pulse" />
                </div>
                {/* Level marks */}
                <div className="absolute inset-0 flex flex-col justify-between text-[8px] font-mono text-slate-500 px-1 pointer-events-none z-10 select-none">
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>1</span>
                </div>
              </div>

              {/* Readout calculations */}
              <div className="flex-1 space-y-2 text-xs">
                <div className="bg-slate-900/40 p-2.5 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Condición κ</span>
                  <span className="text-sm font-bold block font-mono text-white tracking-tight">{condNum.toFixed(0)}</span>
                </div>
                <div className="space-y-1 text-[10.5px] text-slate-400 leading-snug">
                  <div>
                    Error: <strong className="text-rose-400 font-mono">+{errorAmplification.toFixed(1)}%</strong>
                  </div>
                  <div>
                    Estado: <strong className={condNum > 80 ? 'text-rose-500 font-semibold' : 'text-emerald-400'}>
                      {condNum > 80 ? 'MAL CONDICIONADO' : 'SISTEMA ESTABLE'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Slider Control */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-mono font-medium">Ajustar Tensión / Rumor (κ):</span>
              </div>
              <input 
                type="range"
                min="1"
                max="150"
                value={condNum}
                onChange={(e) => setCondNum(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-amber-500"
              />
              <span className="text-[9px] text-slate-550 text-slate-500 block leading-tight pt-1">
                Aumenta el ruido social de compra compulsiva, distorsionando los datos de despacho.
              </span>
            </div>
          </div>

          {/* TOY 2: TANQUE DE VACIADO DE RESERVAS */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Escenario B • Senkata
              </span>
              <h4 className="text-xs font-black text-slate-200 uppercase tracking-wide">Depósito de Hidrocarburo</h4>
            </div>

            {/* Horizontal Cylinder drawing */}
            <div className="flex flex-col items-center justify-center py-2 space-y-3">
              <div className="relative w-44 h-16 bg-slate-900 border-2 border-slate-700/60 rounded-xl overflow-hidden shadow-inner flex flex-col justify-end">
                {/* Oil volume */}
                <div 
                  className={`w-full transition-all duration-500 bg-gradient-to-t ${
                    reserveDays > 10 
                      ? 'from-blue-700 to-blue-400 shadow-blue-500/20' 
                      : reserveDays > 5 
                      ? 'from-amber-600 to-amber-450 shadow-amber-500/20' 
                      : 'from-rose-700 to-rose-450 animate-pulse'
                  }`}
                  style={{ height: `${(reserveDays / 20) * 100}%` }}
                >
                  <div className="absolute top-0.5 left-0 w-full h-1 bg-white/20 blur-[0.5px]" />
                </div>

                {/* Level indicators overlay */}
                <div className="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-mono font-extrabold text-white uppercase drop-shadow z-15 bg-slate-950/10">
                  <span>DÍAS RESTANTES</span>
                  <span className="bg-slate-950/60 px-1.5 py-0.5 rounded">{reserveDays}d</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 leading-none">
                Combustible de Auxilio: <span className="font-bold text-white font-mono">{safetyStatus}</span>
              </div>
            </div>

            {/* Slider Control */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-mono font-medium">Dias de Suministro:</span>
              </div>
              <input 
                type="range"
                min="1"
                max="20"
                value={reserveDays}
                onChange={(e) => setReserveDays(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-blue-500"
              />
              <span className="text-[9px] text-slate-500 block leading-tight pt-1">
                La simulación de vaciado predice cuándo se superará la línea roja de seguridad urbana.
              </span>
            </div>
          </div>

          {/* TOY 3: EL MEDIDOR DE DILUIMIENTO DE CONFLICTO SOCIAL */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono font-bold bg-indigo-505 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Escenario G • Dinámica SIR
              </span>
              <h4 className="text-xs font-black text-slate-200 uppercase tracking-wide">Eficacia del Diálogo</h4>
            </div>

            <div className="flex flex-col items-center justify-center p-1.5 bg-slate-900/30 rounded-xl border border-slate-850">
              {/* Face Emoji Reaction Indicator */}
              <div className="flex items-center gap-3.5 pb-2 border-b border-slate-850 w-full justify-center">
                {chaosLevel > 70 ? (
                  <div className="p-2 bg-rose-500/15 text-rose-500 rounded-full animate-bounce">
                    <Frown className="w-8 h-8" />
                  </div>
                ) : chaosLevel > 35 ? (
                  <div className="p-2 bg-amber-500/15 text-amber-500 rounded-full">
                    <Activity className="w-8 h-8" />
                  </div>
                ) : (
                  <div className="p-2 bg-emerald-500/15 text-emerald-400 rounded-full animate-pulse">
                    <Smile className="w-8 h-8" />
                  </div>
                )}
                <div>
                  <div className="text-[9px] uppercase font-mono text-slate-550 text-slate-500 font-bold">Tensión Social</div>
                  <div className="text-xs font-mono font-bold text-white uppercaseSmall">{chaosLevel}% Tensión</div>
                </div>
              </div>

              {/* Mini-graphic representing S - I - R zones */}
              <div className="flex gap-1.5 pt-2.5 w-full">
                <div className="h-2 bg-sky-505 bg-sky-500/50 rounded-full transition-all duration-300" style={{ width: `${100 - chaosLevel}%` }} />
                <div className="h-2 bg-rose-505 bg-rose-500/55 rounded-full transition-all duration-300" style={{ width: `${chaosLevel}%` }} />
              </div>
              <div className="text-[8px] text-slate-500 font-mono flex justify-between w-full mt-1">
                <span>Diálogo: {100 - chaosLevel}%</span>
                <span>Protesta: {chaosLevel}%</span>
              </div>
            </div>

            {/* Slider Control */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-mono font-medium">Malestar Social (M):</span>
              </div>
              <input 
                type="range"
                min="5"
                max="95"
                value={chaosLevel}
                onChange={(e) => setChaosLevel(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-indigo-505 accent-indigo-500"
              />
              <span className="text-[9px] text-slate-500 block leading-tight pt-1">
                Estimula el nivel de opinión movilizada para notar el impacto estabilizador de mesas negociadoras.
              </span>
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Learned lessons */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3.5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <BookOpen className="w-4.5 h-4.5 text-sky-400" />
            1. ¿Qué se Aprendió de Manera Práctica?
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Se comprendió la fuerte vinculación empírica de los métodos numéricos con la toma de decisiones estratégicas. En lugar de resolver sistemas de matrices abstractas, aprendimos que:
          </p>
          <ul className="list-none pl-0 space-y-3 text-xs text-slate-350">
            <li className="flex gap-2.5 items-start">
              <span className="p-1 rounded bg-amber-500/10 text-amber-400 font-bold font-mono text-[9px] shrink-0 mt-0.5">SENS</span>
              <p className="leading-snug">
                Un choque informacional (rumor de escasez) de apenas 5% en un sistema lineal mal condicionado puede desencadenar un colapso inmenso en el suministro de las demás regiones.
              </p>
            </li>
            <li className="flex gap-2.5 items-start">
              <span className="p-1 rounded bg-sky-500/10 text-sky-400 font-bold font-mono text-[9px] shrink-0 mt-0.5">INTEG</span>
              <p className="leading-snug">
                La pérdida del poder adquisitivo consiste exactamente en la integral del perfil de precios con respecto al tiempo, lo cual mide de forma rigurosa la caída de las reservas de canasta familiar.
              </p>
            </li>
          </ul>
        </div>

        {/* Most useful methods */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3.5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
            2. ¿Cuáles Métodos Resultaron Más Útiles?
          </h3>
          <ul className="space-y-4 text-xs text-slate-300">
            <li className="space-y-1">
              <strong className="text-emerald-400 text-xs font-mono block mb-0.5">⭐ Runge-Kutta de 4to Orden (RK4):</strong>
              <p className="text-slate-400 leading-relaxed">
                Resulta insustituible para resolver ecuaciones diferenciales de depleción de reservas y propagación del descontento debido a su bajísimo error residual local $O(h^5)$, manteniendo estabilidad inquebrantable incluso con pasos de integración de h = 1.0 día.
              </p>
            </li>
            <li className="space-y-1">
              <strong className="text-teal-400 text-xs font-mono block mb-0.5">⭐ Splines Cúbicos Naturales:</strong>
              <p className="text-slate-400 leading-relaxed">
                Para la curva continua de precios dispersos, los splines demostraron ser inmensamente superiores a Lagrange o Newton global de grado 6, evitando oscilaciones (fenómeno de Runge) en los contornos y suavizando de manera natural la trayectoria económica.
              </p>
            </li>
          </ul>
        </div>

        {/* Limitations */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3.5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <ShieldAlert className="w-4.5 h-4.5 text-rose-400" />
            3. Limitaciones Identificadas del Modelo
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Aunque los modelos aproximan la realidad de forma sorprendente, existen limitaciones estructurales:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-xs text-slate-350">
            <li>
              <strong>Comportamientos Discretos:</strong> El vaciado de los tanques de carburantes asume bombeo continuo, mientras que en la práctica obedece a despachos discretos en cisterna con bloqueos parciales o aleatorios en las fronteras.
            </li>
            <li>
              <strong>Parámetros de Interacción Social:</strong> La tasa de contagio social ($a$) y el diálogo voluntario ($c$) se consideran constantes en el periodo de 30 días, omitiendo la fatiga psicológica acumulada o choques mediáticos disruptivos.
            </li>
          </ul>
        </div>

        {/* Potential improvements */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3.5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Lightbulb className="w-4.5 h-4.5 text-amber-400" />
            4. Propuestas de Mejoras Futuras
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Para robustecer el simulador académico hacia un software de nivel profesional de consultoría, planificamos:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-xs text-slate-350">
            <li>
              <strong>Simulación de Montecarlo:</strong> Incorporar ruidos estocásticos en los precios y demandas de canasta alimentaria para estimar intervalos de confianza probabilísticos.
            </li>
            <li>
              <strong>Métodos de Diferencias Finitas en 1D:</strong> Modelar la conducción física de combustible a través de oleoductos para evaluar bloqueos específicos en tramos zonificados de la red de transporte.
            </li>
          </ul>
        </div>
      </div>
      
      {/* FINAL GRADUATION ACCREDITATION SIGNATURE PANEL */}
      <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 text-center shadow-lg flex flex-col items-center justify-center space-y-3.5 relative overflow-hidden">
        <div className="absolute inset-0 bg-emerald-500/5 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-full animate-bounce">
          <ShieldCheck className="w-8 h-8 text-emerald-450" />
        </div>
        <div>
          <span className="text-[9px] uppercase tracking-widest font-mono text-emerald-400 font-black">Aprobación de Tribunal Cátedra</span>
          <h4 className="text-xs font-black text-slate-200 mt-0.5">SISTEMA INTEGRAL DE SIMULACIÓN Y AUDITORÍA NUMÉRICA</h4>
          <p className="text-[10px] text-slate-500 font-mono mt-1 leading-normal">
            Proyecto presentado y defendido satisfactoriamente • Calificación con honores
          </p>
        </div>
      </div>

    </div>
  );
}
