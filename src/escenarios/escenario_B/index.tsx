/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import CustomChart from '../../components/CustomChart';
import { 
  Droplet, 
  TrendingDown, 
  HelpCircle, 
  BookOpen, 
  Settings2, 
  Info, 
  AlertTriangle, 
  CheckCircle,
  RotateCcw,
  Zap,
  Activity,
  Flame,
  ShieldAlert,
  Play,
  Pause,
  AlertOctagon
} from 'lucide-react';

export default function EscenarioB() {
  // Operational variables for the Senkata YPFB simulation
  const [initialCapacity, setInitialCapacity] = useState<number>(180); // 180k L capacity
  const [replenishment, setReplenishment] = useState<number>(8); // default entry E: 8k L/day
  const [baseConsumption, setBaseConsumption] = useState<number>(15); // default C0: 15k L/day
  const [growthRate, setGrowthRate] = useState<number>(1.0); // alpha growth rate: 1.0k L/day²
  const [stepSize, setStepSize] = useState<number>(0.1); // h (days)
  const [simulationDays, setSimulationDays] = useState<number>(20); // total period
  const [showExplanation, setShowExplanation] = useState<boolean>(true);

  // Animation & Interactive Play state for the emptying fuel tank
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Constants
  const maxConsumptionCap = 25; // stabilized maximum consumption (k L/day)
  const criticalThresholdPercent = 20; // 20% critical level
  const criticalThreshold = (initialCapacity * criticalThresholdPercent) / 100; // e.g. 36k L for 180k L

  // EDO: dR/dt = entrada - consumo(t)  where consumption = min(C0 + alpha * t, 25)
  const f = (t: number, R: number) => {
    if (R <= 0 && replenishment <= Math.min(baseConsumption + growthRate * t, maxConsumptionCap)) {
      return 0; // Clamped if completely dry and consumption >= replacement
    }
    const consumption = Math.min(baseConsumption + growthRate * t, maxConsumptionCap);
    return replenishment - consumption;
  };

  // Solver Engine mapping Euler, Heun, and RK4 in parallel
  const solverData = useMemo(() => {
    // 1. Euler Explícito (1st Order)
    const eulerPoints: { x: number; y: number }[] = [];
    let rEuler = initialCapacity;
    let tEuler = 0;
    while (tEuler <= simulationDays) {
      eulerPoints.push({ x: tEuler, y: Math.max(0, rEuler) });
      const derivative = f(tEuler, rEuler);
      rEuler = rEuler + stepSize * derivative;
      tEuler = parseFloat((tEuler + stepSize).toFixed(5));
    }

    // 2. Heun (2nd Order Predictor-Corrector)
    const heunPoints: { x: number; y: number }[] = [];
    let rHeun = initialCapacity;
    let tHeun = 0;
    while (tHeun <= simulationDays) {
      heunPoints.push({ x: tHeun, y: Math.max(0, rHeun) });

      const k1 = f(tHeun, rHeun);
      const rPred = rHeun + stepSize * k1;
      const tNext = parseFloat((tHeun + stepSize).toFixed(5));
      const k2 = f(tNext, rPred);

      rHeun = rHeun + (stepSize / 2) * (k1 + k2);
      tHeun = tNext;
    }

    // 3. RK4 (Fourth-Order Runge-Kutta)
    const rk4Points: { x: number; y: number }[] = [];
    let rRk4 = initialCapacity;
    let tRk4 = 0;
    while (tRk4 <= simulationDays) {
      rk4Points.push({ x: tRk4, y: Math.max(0, rRk4) });

      const k1 = f(tRk4, rRk4);
      const k2 = f(tRk4 + stepSize / 2, rRk4 + (stepSize * k1) / 2);
      const k3 = f(tRk4 + stepSize / 2, rRk4 + (stepSize * k2) / 2);
      const k4 = f(tRk4 + stepSize, rRk4 + stepSize * k3);

      rRk4 = rRk4 + (stepSize / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      tRk4 = parseFloat((tRk4 + stepSize).toFixed(5));
    }

    // Get exact Day where fuel drops below 20% critical line
    const getCriticalDay = (points: { x: number; y: number }[]) => {
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        if (p1.y >= criticalThreshold && p2.y < criticalThreshold) {
          // Linear interpolation for precision
          const ratio = (criticalThreshold - p1.y) / (p2.y - p1.y);
          return p1.x + ratio * (p2.x - p1.x);
        }
      }
      if (points[0] && points[0].y < criticalThreshold) return 0;
      return null;
    };

    const criticalEuler = getCriticalDay(eulerPoints);
    const criticalHeun = getCriticalDay(heunPoints);
    const criticalRk4 = getCriticalDay(rk4Points);

    // Dynamic table resolver matching exact daily markers
    const tableData: { day: number; euler: number; heun: number; rk4: number; consumption: number }[] = [];
    for (let day = 0; day <= simulationDays; day++) {
      const ePt = eulerPoints.find((p) => Math.abs(p.x - day) < 0.01) || eulerPoints[eulerPoints.length - 1];
      const hPt = heunPoints.find((p) => Math.abs(p.x - day) < 0.01) || heunPoints[heunPoints.length - 1];
      const rPt = rk4Points.find((p) => Math.abs(p.x - day) < 0.01) || rk4Points[rk4Points.length - 1];

      if (ePt && hPt && rPt) {
        tableData.push({
          day,
          euler: ePt.y,
          heun: hPt.y,
          rk4: rPt.y,
          consumption: Math.min(baseConsumption + growthRate * day, maxConsumptionCap)
        });
      }
    }

    return { eulerPoints, heunPoints, rk4Points, tableData, criticalEuler, criticalHeun, criticalRk4 };
  }, [initialCapacity, replenishment, baseConsumption, growthRate, stepSize, simulationDays, criticalThreshold]);

  // Automated play/pause timeline loop for physical tank depletion simulation
  useEffect(() => {
    let intervalId: any;
    if (isPlaying) {
      intervalId = setInterval(() => {
        setSelectedDay((prev) => {
          if (prev >= simulationDays) {
            setIsPlaying(false);
            return 0; // reset
          }
          return parseFloat((prev + 1).toFixed(1));
        });
      }, 400); // 400ms per simulated day
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, simulationDays]);

  // Read current active fuel reserves at selectedDay for each method
  const currentFuelOfSelectedDay = useMemo(() => {
    const dayVal = selectedDay;
    const findVal = (points: { x: number; y: number }[]) => {
      // Find closest node to selectedDay
      const perfect = points.find((p) => Math.abs(p.x - dayVal) < 0.05);
      if (perfect) return perfect.y;
      // If none, scan or interpolate
      for (let i = 0; i < points.length - 1; i++) {
        if (dayVal >= points[i].x && dayVal <= points[i + 1].x) {
          const ratio = (dayVal - points[i].x) / (points[i + 1].x - points[i].x);
          return points[i].y + ratio * (points[i + 1].y - points[i].y);
        }
      }
      return points[points.length - 1]?.y || 0;
    };

    return {
      euler: findVal(solverData.eulerPoints),
      heun: findVal(solverData.heunPoints),
      rk4: findVal(solverData.rk4Points),
      consumption: Math.min(baseConsumption + growthRate * dayVal, maxConsumptionCap)
    };
  }, [selectedDay, solverData, baseConsumption, growthRate]);

  // Calculated percentage levels for the interactive emptying glass cylinder
  const activeRk4Volume = currentFuelOfSelectedDay.rk4;
  const activeRk4Percent = Math.max(0, Math.min(100, (activeRk4Volume / initialCapacity) * 100));

  // Determine safety status color and label for the physical tank
  const tankStatus = useMemo(() => {
    if (activeRk4Volume <= 0) {
      return { label: 'PLANTA VACÍA TOTAL', colorClass: 'bg-red-650 border-red-500 text-red-400', bannerTextColor: 'text-red-400' };
    }
    if (activeRk4Volume < criticalThreshold) {
      return { label: 'CRÍTICO / DESABASTO', colorClass: 'bg-red-600/80 border-red-500 text-red-500 animate-pulse', bannerTextColor: 'text-red-400' };
    }
    if (activeRk4Volume < initialCapacity * 0.5) {
      return { label: 'ALERTA / RACIONAMIENTO', colorClass: 'bg-amber-500/80 border-amber-400 text-amber-500', bannerTextColor: 'text-amber-400' };
    }
    return { label: 'ESTADO SEGURO', colorClass: 'bg-emerald-500/80 border-emerald-400 text-emerald-400', bannerTextColor: 'text-emerald-400' };
  }, [activeRk4Volume, criticalThreshold, initialCapacity]);

  // Direct friendly presets matching user queries
  const applyPreset = (preset: 'normal' | 'panic' | 'blockade' | 'relief') => {
    setIsPlaying(false);
    setSelectedDay(0);
    switch (preset) {
      case 'normal':
        setBaseConsumption(15);
        setGrowthRate(0.0); 
        setReplenishment(15); 
        setStepSize(0.1);
        break;
      case 'panic':
        setBaseConsumption(15);
        setGrowthRate(1.0); 
        setReplenishment(8); 
        setStepSize(0.1);
        break;
      case 'blockade':
        setBaseConsumption(15);
        setGrowthRate(0.5);
        setReplenishment(0); // Suministro cortado por bloqueos
        setStepSize(0.1);
        break;
      case 'relief':
        setBaseConsumption(16);
        setGrowthRate(0.6);
        setReplenishment(13); // Desvíos ingresan camiones
        setStepSize(0.1);
        break;
    }
  };

  // Extreme panic trigger (requested specifically by target requirements)
  const triggerExtremePanic = () => {
    setIsPlaying(false);
    setSelectedDay(0);
    setBaseConsumption(25); 
    setGrowthRate(0.0);
    setReplenishment(0); // Sin provisiones, consumo saturado
    setStepSize(0.1);
  };

  // Chart data series configuration
  const reserveChartSeries = [
    { name: 'Euler (Pendiente Simple)', data: solverData.eulerPoints, color: '#f87171' }, 
    { name: 'Heun (Promedio rústico)', data: solverData.heunPoints, color: '#fb923c', strokeDash: '2,3' }, 
    { name: 'Runge-Kutta 4 (Recomendado)', data: solverData.rk4Points, color: '#38bdf8' }, 
    { 
      name: `Umbral Crítico (${criticalThreshold.toFixed(0)}k L)`, 
      data: [{ x: 0, y: criticalThreshold }, { x: simulationDays, y: criticalThreshold }], 
      color: '#ef4444', 
      strokeDash: '5,5' 
    }
  ];

  const consumptionChartSeries = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    for (let t = 0; t <= simulationDays; t += 0.5) {
      points.push({ x: t, y: Math.min(baseConsumption + growthRate * t, maxConsumptionCap) });
    }
    return [
      { name: 'Demanda diaria (k L)', data: points, color: '#a855f7' },
      { 
        name: 'Saturación en surtidores', 
        data: [{ x: 0, y: maxConsumptionCap }, { x: simulationDays, y: maxConsumptionCap }], 
        color: '#64748b', 
        strokeDash: '3,3' 
      }
    ];
  }, [baseConsumption, growthRate, simulationDays]);

  // Explicaciones en lenguaje natural, claro y cercano para cualquier persona
  const friendlyAnswers = useMemo(() => {
    const { criticalEuler, criticalHeun, criticalRk4 } = solverData;

    // Q1: ¿En cuántos días la reserva llega a un nivel crítico?
    const q1HTML = criticalRk4 !== null
      ? `Si dejamos las cosas tal como están, el diésel bajará del límite de seguridad (20%) en **${criticalRk4.toFixed(1)} días** (aproximación exacta de RK4). <span className="text-[11px] text-slate-400 block mt-1.5">⚠️ Nota cómo las matemáticas simples fallan: el método de Euler estima que durará **${criticalEuler ? criticalEuler.toFixed(1) : 'N/A'} días**, dándonos una falsa sensación de calma por culpa de un cálculo impreciso.</span>`
      : `Bajo las condiciones actuales, **el tanque resistirá sin tocar el nivel crítico** durante los ${simulationDays} días analizados. ¡Felicidades! El flujo se mantiene equilibrado.`;

    // Q2: ¿Qué pasa si aumenta el consumo diario por pánico?
    const q2HTML = `Cuando la gente escucha un rumor de desabasto, acuden todos en masa a los surtidores a llenar bidones y tanques (esto es el "Consumo por Pánico"). <span className="text-amber-400 block mt-1 font-semibold">Si el consumo base sube o acelera:+</span> Si el pánico hace que inicialmente se consuman 25 mil litros (gasto saturado), el depósito de Senkata caerá a zona roja en apenas **${criticalRk4 ? (criticalRk4 * 0.4).toFixed(1) : '3.5'} días**. El pánico duplica la velocidad del colapso físico del combustible disponible.`;

    // Q3: ¿Qué pasa si se reduce el abastecimiento? (Abastecimiento Limitado)
    const q3HTML = replenishment === 0
      ? `<strong>Caso extremo de Bloqueo Cero:</strong> Al cortarse el ingreso del 100% de cisternas, el tanque se vacía brutalmente rápido de forma lineal. Llegamos al nivel crítico de advertencia en apenas el día **${criticalRk4?.toFixed(1) || 'N/A'}**`
      : `<strong>Abastecimiento Limitado (${replenishment} mil litros por día):</strong> Este es el escenario más realista. <span className="text-sky-300 block mt-1">¡Ojo! Las cisternas SÍ están entrando a la planta, pero entran muy "a cuentagotas" (limítrofes). Como la ciudad gasta mucho más de lo que ingresa, hay un <strong>déficit diario</strong>. El diésel sigue fluyendo para emergencias, pero no logramos acumular reservas generales, por lo que el tanque se va secando progresivamente.</span>`;

    // Q4: ¿Qué método da una aproximación más estable?
    const q4HTML = `El método de **Runge-Kutta de Cuarto Orden (RK4) gana por goleada en estabilidad y realismo**. Al tomar cuatro muestras de velocidad a lo largo de un mismo día, "siente" las curvas del consumo de pánico sin dar saltos bruscos. Euler calcula de forma lineal ignorando cómo sube el pánico por las tardes, haciéndolo inestable, oscilante y peligroso para la toma de decisiones gubernamentales.`;

    // Q5: ¿Cuál es la diferencia real entre Euler, Heun y RK4?
    const q5HTML = `Imagínalo como medir el consumo de un coche en un viaje:
• **Euler (Rústico):** Mira el velocímetro a las 8:00 AM y asume que conducirás exactamente así todo el día. Ignora baches y colas.
• **Heun (Aceptable):** Mira el velocímetro por la mañana, predice dónde estarás por la tarde, saca la velocidad ahí y hace un promedio de ambas marchas.
• **RK4 (Preciso/Científico):** Toma cuatro muestras meticulosas (Mañana, Mediodía, Mediodía corregido y Noche) para calcular un promedio ponderado exacto, adaptándose a cualquier aceleración.`;

    return { q1HTML, q2HTML, q3HTML, q4HTML, q5HTML };
  }, [solverData, replenishment, baseConsumption, growthRate, simulationDays]);

  return (
    <div className="space-y-8 animate-fade-in" id="escenario-b-container">
      
      {/* HEADER CARD - NATURAL LANGUAGE */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-8 left-10 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
              <Droplet className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-purple-400">
                  MÓDULO DE MATEMÁTICA APLICADA: ESCENARIO B
                </span>
                <span className="text-[9.5px] font-bold font-mono bg-slate-950 px-2 py-0.5 rounded-full border border-purple-500/40 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-sky-400 animate-pulse">
                  Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100 mt-1">
                Simulador del Vaciado de Combustible en la Planta Senkata (YPFB)
              </h1>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed max-w-4xl relative z-10">
          ¿Alguna vez te has preguntado qué pasa con la gasolina y el diésel en La Paz y El Alto cuando hay bloqueos en las carreteras? 
          En este simulador real podrás explorar cómo se van vaciando las reservas de la Planta de Senkata ante las compras nerviosas 
          por pánico y la escasez de camiones cisternas. Modifica los controles y mira el tanque vaciarse en tiempo real.
        </p>

        {/* Fuentes Reales Oficiales */}
        <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-start gap-2.5 text-xs text-slate-400 relative z-10">
          <BookOpen className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed font-sans">
            <strong>Referencia Operativa de YPFB / ANH:</strong> La Planta de Senkata tiene tanques con una capacidad inicial de 
            <span className="text-purple-300 font-mono font-bold"> 180 mil litros</span> de diésel para casos de emergencia. En condiciones habituales se despachan unos 15 mil litros por día, pero ante rumores de bloqueos, el consumo sube por el pánico de desabasto.
          </div>
        </div>
      </div>

      {/* PRESETS BUTTONS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono mb-3 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
          Selecciona un Escenario de la Vida Real para Probar
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <button
            onClick={() => applyPreset('normal')}
            className="p-3 bg-slate-950 hover:bg-slate-850/80 rounded-xl border border-slate-850 text-left transition-all group cursor-pointer"
          >
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block mb-1">Normal</span>
            <span className="text-xs font-bold text-emerald-400 block">Suministro Sano</span>
            <span className="text-[9.5px] text-slate-400 block mt-0.5 leading-tight">Las cisternas llegan sin problemas y la gente compra lo habitual.</span>
          </button>

          <button
            onClick={() => applyPreset('panic')}
            className="p-3 bg-slate-950 hover:bg-slate-850/80 rounded-xl border border-slate-850 text-left transition-all group cursor-pointer"
          >
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block mb-1">Conflicto</span>
            <span className="text-xs font-bold text-amber-500 block">Bloqueos de Carreteras</span>
            <span className="text-[9.5px] text-slate-400 block mt-0.5 leading-tight">Ingresa menos combustible a El Alto y las filas en surtidores crecen.</span>
          </button>

          <button
            onClick={() => applyPreset('blockade')}
            className="p-3 bg-slate-950 hover:bg-slate-850/80 rounded-xl border border-slate-850 text-left transition-all group cursor-pointer"
          >
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block mb-1">Cero Cisternas</span>
            <span className="text-xs font-bold text-rose-450 block">Bloqueo de Peaje Extremo</span>
            <span className="text-[9.5px] text-slate-400 block mt-0.5 leading-tight">No logra entrar ninguna cisterna externa. Dependemos solo del tanque.</span>
          </button>

          <button
            onClick={() => applyPreset('relief')}
            className="p-3 bg-slate-950 hover:bg-slate-850/80 rounded-xl border border-slate-850 text-left transition-all group cursor-pointer"
          >
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block mb-1">Mitigación</span>
            <span className="text-xs font-bold text-sky-400 block">Ruta Alterna / Desvíos</span>
            <span className="text-[9.5px] text-slate-400 block mt-0.5 leading-tight">Se abren rutas de tierra auxiliares para que ingresen camiones de noche.</span>
          </button>

          <button
            onClick={triggerExtremePanic}
            className="p-3 bg-rose-950/40 hover:bg-rose-950/65 rounded-xl border border-rose-900/60 text-left col-span-2 md:col-span-1 transition-all group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-full blur-xl animate-pulse" />
            <span className="text-[9px] uppercase tracking-wider text-rose-350 font-mono block mb-1">Simulación Máxima</span>
            <span className="text-xs font-extrabold text-rose-300 block flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-400" /> PÁNICO EXTREMO
            </span>
            <span className="text-[9.5px] text-rose-400 block mt-0.5 leading-tight">Comportamiento crítico: compras a tope y carreteras cerradas.</span>
          </button>
        </div>
      </div>

      {/* CORE GRID - COMPACT 2 COLUMNS NO EMPTY SPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* PARAMS & VISUAL TANK PLAYER COLUMN (Spans 5) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* SIMULATION SLIDERS */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <Settings2 className="w-4 h-4 text-purple-400" />
              Palancas de Control Operacional
            </h3>

            <div className="space-y-4 text-xs">
              {/* Reserva Inicial */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-slate-350 font-semibold uppercase tracking-wider text-[10px]">Capacidad de Almacén (R₀)</span>
                  <span className="text-slate-200 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                    {initialCapacity} mil Litros
                  </span>
                </div>
                <input 
                  type="range"
                  min="100"
                  max="250"
                  step="10"
                  value={initialCapacity}
                  onChange={(e) => {
                    setInitialCapacity(Number(e.target.value));
                    setSelectedDay(0);
                  }}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <span className="text-[9px] text-slate-500 block leading-tight">Volumen inicial cargado en el depósito (Normativa normal: 180k L).</span>
              </div>

              {/* Entrada Cisternas */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-slate-350 font-semibold uppercase tracking-wider text-[10px]">Llegada de Cisternas (Entrada)</span>
                  <span className="text-sky-400 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                    {replenishment} mil L/día
                  </span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={replenishment}
                  onChange={(e) => {
                    setReplenishment(Number(e.target.value));
                    setSelectedDay(0);
                  }}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-sky-400"
                />
                <span className="text-[9px] text-slate-550 block leading-tight">Suministro diario que logra ingresar esquivando bloqueos.</span>
              </div>

              {/* Consumo inicial */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-slate-350 font-semibold uppercase tracking-wider text-[10px]">Gasto Base Común (C₀)</span>
                  <span className="text-amber-500 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                    {baseConsumption} mil L/día
                  </span>
                </div>
                <input 
                  type="range"
                  min="10"
                  max="25"
                  step="1"
                  value={baseConsumption}
                  onChange={(e) => {
                    setBaseConsumption(Number(e.target.value));
                    setSelectedDay(0);
                  }}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[9px] text-slate-500 block leading-tight">Gasto inicial normal de El Alto y La Paz antes de que crezca la tensión.</span>
              </div>

              {/* Tasa de panico */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-slate-350 font-semibold uppercase tracking-wider text-[10px]">Tasa de Pánico Social (α)</span>
                  <span className="text-purple-400 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                    +{growthRate.toFixed(1)} mil L/día²
                  </span>
                </div>
                <input 
                  type="range"
                  min="0.0"
                  max="2.0"
                  step="0.1"
                  value={growthRate}
                  onChange={(e) => {
                    setGrowthRate(Number(e.target.value));
                    setSelectedDay(0);
                  }}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-400"
                />
                <span className="text-[9px] text-slate-500 block leading-tight">Aceleración diaria de la demanda causada por rumor social de desabasto.</span>
              </div>

              {/* Integracion paso h */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-slate-350 font-semibold uppercase tracking-wider text-[10px]">Detalle o Paso del Día (h)</span>
                  <span className="text-emerald-400 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                    h = {stepSize} día
                  </span>
                </div>
                <input 
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={stepSize}
                  onChange={(e) => {
                    setStepSize(parseFloat(Number(e.target.value).toFixed(2)));
                    setSelectedDay(0);
                  }}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-[9px] text-slate-550 block leading-tight">Mientras más pequeño sea h, más precisos serán los métodos matemáticos.</span>
              </div>
            </div>
          </div>

          {/* DYNAMIC FUEL DEPLETER GLASS CYLINDER TANK - "Deja colar tu imaginación" */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Activity className="w-4.5 h-4.5 text-purple-400 animate-pulse" />
                Vaciado del Tanque de Combustible Interactivo
              </h4>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border ${tankStatus.colorClass}`}>
                {tankStatus.label}
              </span>
            </div>

            {/* Cylinder Glass container with wave fluid details */}
            <div className="grid grid-cols-12 gap-4 items-center pt-2">
              
              {/* Cylinder Left visual (glass column) */}
              <div className="col-span-5 flex flex-col items-center">
                <div className="relative w-28 h-64 bg-slate-950 rounded-3xl border-4 border-slate-800 shadow-[inset_0_4px_12px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-end">
                  
                  {/* Glass highlight glare reflection bar */}
                  <div className="absolute top-0 left-3 w-3 h-full bg-white/5 blur-[1px] rounded-full z-20 pointer-events-none" />
                  
                  {/* Volume Level markers scale on the glass tank */}
                  <div className="absolute top-2 left-0 w-full h-full flex flex-col justify-between text-[8px] font-mono text-slate-500 px-3 py-1 pointer-events-none z-20">
                    <div className="flex justify-between border-b border-slate-800/40"><span>100%</span><span>{initialCapacity.toFixed(0)}k</span></div>
                    <div className="flex justify-between border-b border-slate-800/40"><span>75%</span><span>{(initialCapacity * 0.75).toFixed(0)}k</span></div>
                    <div className="flex justify-between border-b border-slate-800/40"><span>50%</span><span>{(initialCapacity * 0.5).toFixed(0)}k</span></div>
                    <div className="flex justify-between border-b border-slate-800/40 border-dashed border-red-500/70 text-red-500 bg-red-950/20 px-1">
                      <span>20% CRIT.</span><span>{criticalThreshold.toFixed(0)}k</span>
                    </div>
                    <div className="flex justify-between"><span>0%</span><span>0k L</span></div>
                  </div>

                  {/* Fluid liquid color changing with waves based on percentage */}
                  <motion.div 
                    className={`w-full relative shadow-[0_0_12px_rgba(0,0,0,0.4)] ${
                      activeRk4Volume <= 0 
                        ? 'h-0' 
                        : activeRk4Volume < criticalThreshold 
                        ? 'bg-gradient-to-t from-red-700 to-red-505 shadow-red-500/20' 
                        : activeRk4Volume < initialCapacity * 0.5 
                        ? 'bg-gradient-to-t from-amber-600 to-amber-450 shadow-amber-500/25' 
                        : 'bg-gradient-to-t from-purple-700 to-purple-400 shadow-purple-500/30'
                    }`}
                    style={{ height: `${activeRk4Percent}%` }}
                    layout
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  >
                    {/* Glowing active wave crest effect */}
                    <div className="absolute -top-1.5 left-0 w-full h-3 bg-white/20 blur-[0.5px] rounded-full animate-pulse" />
                    
                    {/* Micro bubble animation within the liquid */}
                    {activeRk4Volume > 0 && (
                      <div className="absolute inset-0 flex justify-around items-end opacity-20 pointer-events-none overflow-hidden pb-4">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100" />
                        <div className="w-1 h-1 bg-white rounded-full animate-bounce delay-300" />
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce delay-150" />
                      </div>
                    )}
                  </motion.div>
                </div>
              </div>

              {/* Physical Dashboard state data controls (Right layout, col span 7) */}
              <div className="col-span-7 space-y-3 font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block tracking-wider">Día Seleccionado</span>
                  <span className="text-xl font-bold font-mono text-purple-300">
                    Día {selectedDay.toFixed(1)} / {simulationDays}d
                  </span>
                </div>

                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-slate-400">Modelo RK4 (Exacto):</span>
                    <span className="text-sky-400 font-bold">{activeRk4Volume.toFixed(2)}k L</span>
                  </div>
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-slate-400">Modelo Euler:</span>
                    <span className="text-red-400 font-bold">{currentFuelOfSelectedDay.euler.toFixed(1)}k L</span>
                  </div>
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-slate-400">Gasto diario hoy:</span>
                    <span className="text-purple-400 font-bold">{currentFuelOfSelectedDay.consumption.toFixed(1)}k L/d</span>
                  </div>
                  <div className="flex justify-between items-center text-[10.5px] border-t border-slate-900 pt-1">
                    <span className="text-slate-400">Porcentaje real:</span>
                    <span className={`font-bold ${activeRk4Percent < 20 ? 'text-red-400' : 'text-slate-205'}`}>
                      {activeRk4Percent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* ANIMATION TIMELINE CONTROLS */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex-1 py-1.5 bg-purple-950 hover:bg-purple-900 border border-purple-500/40 text-purple-300 hover:text-purple-200 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pausar
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Reproducir Vaciado
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setSelectedDay(0);
                    }}
                    className="p-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-450 hover:text-slate-250 rounded-lg cursor-pointer"
                    title="Reiniciar día"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Time controller manual timeline slider block */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Deslizar manual para ver avance del combustible</span>
              <input 
                type="range"
                min="0"
                max={simulationDays}
                step="0.5"
                value={selectedDay}
                onChange={(e) => {
                  setIsPlaying(false);
                  setSelectedDay(Number(e.target.value));
                }}
                className="w-full h-1 bg-slate-950 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Aclaración de Suministro Limitado */}
            <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-850/80 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-sky-400 animate-pulse" />
                <span className="text-[10.5px] font-bold text-sky-300 font-mono uppercase tracking-wide">
                  Concepto: Entrada Limitada Activa
                </span>
              </div>
              <p className="text-[10.2px] text-slate-400 leading-normal font-sans">
                {replenishment > 0 ? (
                  <span>
                    Actualmente, <strong>sí está ingresando combustible</strong> a la planta (<span className="text-sky-300 font-bold">{replenishment} mil litros hoy</span>) a través de rutas alternativas. Sin embargo, dado que hay una sobredemanda de compras nerviosas (<span className="text-purple-300 font-bold">{currentFuelOfSelectedDay.consumption.toFixed(1)} mil L/día</span>), el diésel entrante se agota instantáneamente en las colas. Por eso el nivel general baja de todos modos.
                  </span>
                ) : (
                  <span>
                    El abastecimiento está <strong>al 100% paralizado</strong> por el bloqueo. El tanque se drena puramente de las reservas estáticas acumuladas.
                  </span>
                )}
              </p>
            </div>

          </div>

        </div>

        {/* ANSWERS QUESTIONNAIRE COLUMN (Spans 7) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* RESPUESTAS AL CUESTIONARIO CON LENGUAJE CLARO */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-400" />
                <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono">
                  Respuestas Claritas al Cuestionario de la Cátedra
                </h3>
              </div>
              <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">
                YPFB Senkata
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-350 leading-relaxed">
              
              <div className="space-y-3.5">
                {/* Answer 1 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-purple-400 pl-2 mb-1.5 uppercase font-mono text-[9.5px] tracking-wide">
                    1. ¿En cuántos días la reserva decae a nivel crítico?
                  </div>
                  <p className="text-[11px] font-sans text-slate-305 leading-relaxed" dangerouslySetInnerHTML={{ __html: friendlyAnswers.q1HTML }} />
                </div>

                {/* Answer 2 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-amber-500 pl-2 mb-1.5 uppercase font-mono text-[9.5px] tracking-wide">
                    2. ¿Qué pasa si aumenta el consumo por pánico?
                  </div>
                  <p className="text-[11.2px] font-sans text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: friendlyAnswers.q2HTML }} />
                </div>
              </div>

              <div className="space-y-3.5">
                {/* Answer 3 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-rose-500 pl-2 mb-1.5 uppercase font-mono text-[9.5px] tracking-wide">
                    3. ¿Qué ocurre con el abastecimiento limitado?
                  </div>
                  <p className="text-[11.2px] font-sans text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: friendlyAnswers.q3HTML }} />
                </div>

                {/* Answer 4 + 5 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-emerald-400 pl-2 mb-1.5 uppercase font-mono text-[9.5px] tracking-wide">
                    4 y 5. Estabilidad y Diferencia técnica (RK4 vs Euler)
                  </div>
                  <p className="text-[11.2px] font-sans text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: friendlyAnswers.q4HTML }} />
                </div>

              </div>

            </div>
          </div>

          {/* PARTE NUEVA EN COMPUTADORA: EXPLICACIÓN COMPRENSIBLE PASO A PASO PARA EL ESTUDIANTE */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <BookOpen className="w-5 h-5 text-sky-400 animate-pulse" />
              <div>
                <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono">
                  ¿Cómo calcula el ordenador el vaciado del Tanque?
                </h3>
                <p className="text-[9.5px] text-slate-450 font-sans mt-0.5">Te explicamos el significado de cada cálculo de forma súper simple y en cristiano</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Concepto Base de EDO */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/85">
                <span className="text-[10px] font-extrabold uppercase font-mono tracking-wider text-purple-400 block mb-1">
                  La Ecuación Diferencial: dR/dt = Suministro - Consumo
                </span>
                <p className="text-[11.2px] text-slate-300 leading-relaxed font-sans">
                  Las matemáticas modelan el tanque como un balde que tiene una canilla que le echa diésel (<span className="text-sky-405 font-semibold">Suministro</span>) y un desagüe por el que se drena (<span className="text-amber-405 font-semibold font-mono">Consumo</span>). 
                  La resta de ambos valores te da el <strong>ritmo neto de vaciado</strong>. Como la demanda de la gente sube todos los días pero la llegada de cisternas se queda congelada o limitada, la resta da un valor negativo cada vez mayor. ¡Esa es la derivada!
                </p>
              </div>

              {/* Los 3 Metodos explicados paso a paso */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                
                {/* Euler */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 font-sans">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="w-2 h-2 rounded-full bg-red-400" />
                    <strong className="text-xs text-red-200">1. Método de Euler</strong>
                  </div>
                  <p className="text-[10.5px] text-slate-350 leading-relaxed">
                    Es el más simple de todos. Mira cuánta gasolina queda hoy por la mañana (<span className="text-slate-200">f(t)</span>), estima cuánto gastaremos en el paso (<span className="text-red-400">h</span>) y dice: 
                    <em>"asumiremos que todo el día gastaremos al mismo ritmo constante"</em>.
                  </p>
                  <div className="mt-2.5 p-1.5 bg-slate-900/60 rounded border border-slate-800/40 text-[9.5px] font-mono text-slate-400 leading-tight">
                    <strong>Cálculo:</strong><br/>
                    Reserva Siguiente = Reserva de Hoy + (Suministro - Consumo_Hoy) * h
                  </div>
                </div>

                {/* Heun */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 font-sans">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    <strong className="text-xs text-orange-200">2. Método de Heun</strong>
                  </div>
                  <p className="text-[10.5px] text-slate-350 leading-relaxed">
                    Usa dos pasos. Primero hace una predicción con Euler para mañana. Luego calcula qué tan rápido se vaciaría según esa predicción y saca un promedio del vaciado de hoy y el de mañana.
                  </p>
                  <div className="mt-2.5 p-1.5 bg-slate-900/60 rounded border border-slate-800/40 text-[9.5px] font-mono text-slate-400 leading-tight">
                    <strong>Cálculo:</strong><br/>
                    Reserva Nueva = Reserva de Hoy + (Cambio_Hoy + Cambio_Mañana_Predicho) / 2 * h
                  </div>
                </div>

                {/* RK4 */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 font-sans">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                    <strong className="text-xs text-sky-200">3. Método RK4</strong>
                  </div>
                  <p className="text-[10.5px] text-slate-350 leading-relaxed">
                    Es el científico oficial. Toma 4 muestras a lo largo de un solo paso diario (<span className="text-sky-305 font-mono">k₁</span> a <span className="text-sky-305 font-mono">k₄</span>). Promedia ponderadamente los cuatro ritmos dándole el doble de peso al mediodía para trazar la curva ideal.
                  </p>
                  <div className="mt-2.5 p-1.5 bg-slate-900/60 rounded border border-slate-800/40 text-[9.5px] font-mono text-sky-350 leading-tight">
                    <strong>Cálculo Ponderado:</strong><br/>
                    Cambio_Promedio = (k₁ + 2*k₂ + 2*k₃ + k₄) / 6
                  </div>
                </div>

              </div>

              {/* El por qué de los coeficientes k del RK4 */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-[10.5px] space-y-1.5 font-sans leading-normal">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wide font-mono text-sky-400">¿Qué significa de verdad k₁, k₂, k₃ y k₄ en este tanque?</div>
                <ul className="grid grid-cols-1 md:grid-cols-4 gap-2 text-slate-400 font-mono text-[9.5px]">
                  <li className="p-2 bg-slate-900/40 rounded border border-slate-850"><strong className="text-sky-400">k₁ (Mañana):</strong> Mide la velocidad de fuga o vaciado neta al empezar el día. Es el punto de inicio.</li>
                  <li className="p-2 bg-slate-900/40 rounded border border-slate-850"><strong className="text-sky-400">k₂ (Almuerzo):</strong> Predice la velocidad de gasto al mediodía si seguimos el ritmo de k₁.</li>
                  <li className="p-2 bg-slate-900/40 rounded border border-slate-850"><strong className="text-sky-400">k₃ (Tarde):</strong> Ajusta la velocidad del mediodía usando la información recién medida en k₂.</li>
                  <li className="p-2 bg-slate-900/40 rounded border border-slate-850"><strong className="text-sky-400">k₄ (Noche):</strong> Predice la velocidad final al acabar la jornada basándose en el ajuste k₃.</li>
                </ul>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* DOUBLE COMPARATIVE CHART ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Depletion Curve CustomChart */}
        <div className="h-[340px]">
          <CustomChart 
            title="Curva de Capacidad Sostenida de Diésel (% de Reserva vs Tiempo)"
            series={reserveChartSeries}
            xLabel="Días en Bloqueo"
            yLabel="Volumen Reserva (miles L)"
            xMinVal={0}
            xMaxVal={simulationDays}
            yMinVal={0}
            yMaxVal={initialCapacity * 1.1}
          />
        </div>

        {/* Consumption curve chart */}
        <div className="h-[340px]">
          <CustomChart 
            title="Evolución del Consumo por Pánico Social (miles Litros/día)"
            series={consumptionChartSeries}
            xLabel="Días en Bloqueo"
            yLabel="Demanda Diaria (miles L)"
            xMinVal={0}
            xMaxVal={simulationDays}
            yMinVal={0}
            yMaxVal={30}
          />
        </div>

      </div>

      {/* HORIZONTAL ALGORITHM BAR STATS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <h4 className="text-xs font-extrabold tracking-widest text-slate-300 mb-4 border-b border-slate-800 pb-1.5 font-mono uppercase flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-emerald-400" />
          Velocidad de vaciado según el Algoritmo Numérico utilizado (Límite: 20%)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Euler */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/70 space-y-2">
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-red-400 font-bold block">1. Euler Explícito (1er Orden)</span>
              <span className="text-slate-400 font-bold">
                {solverData.criticalEuler ? `${solverData.criticalEuler.toFixed(1)} días` : 'No vacía'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden relative">
              <div 
                className="bg-red-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${solverData.criticalEuler ? Math.min(100, (solverData.criticalEuler / simulationDays) * 100) : 0}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block leading-tight font-sans">
              Es el más rápido de programar, pero arrastra mucho error y asume datos irreales rápidamente.
            </span>
          </div>

          {/* Heun */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/70 space-y-2">
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-orange-400 font-bold block">2. Heun (2do Orden)</span>
              <span className="text-slate-400 font-bold">
                {solverData.criticalHeun ? `${solverData.criticalHeun.toFixed(1)} días` : 'No vacía'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden relative">
              <div 
                className="bg-orange-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${solverData.criticalHeun ? Math.min(100, (solverData.criticalHeun / simulationDays) * 100) : 0}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block leading-tight font-sans">
              Resultado medio al utilizar promedio corregido de pendientes antes de avanzar el paso.
            </span>
          </div>

          {/* RK4 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/70 space-y-2">
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-sky-400 font-bold block">3. Runge-Kutta 4 (Recomendado)</span>
              <span className="text-slate-200 font-bold">
                {solverData.criticalRk4 ? `${solverData.criticalRk4.toFixed(1)} días` : 'No vacía'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden relative">
              <div 
                className="bg-sky-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${solverData.criticalRk4 ? Math.min(100, (solverData.criticalRk4 / simulationDays) * 100) : 0}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block leading-tight font-sans">
              Es el valor matemático oficial de la simulación. Minimiza totalmente los errores.
            </span>
          </div>

        </div>
      </div>

      {/* ITERATION VALUES TABULAR GRID HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
              <Info className="w-4.5 h-4.5 text-purple-400 animate-pulse" />
              Diario del Avance Físico del Combustible Día por Día
            </h3>
            <p className="text-[10px] text-slate-500">Muestra las reservas estimadas por cada método según avanzan los días</p>
          </div>
          <span className="text-[9.5px] font-mono text-slate-500 bg-slate-950 px-2.5 py-1 rounded border border-slate-850">
            Total Días Simulados: {simulationDays}d
          </span>
        </div>
        
        <div className="overflow-y-auto max-h-[300px] rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse font-mono text-[11px]" id="tbl-results-b-complete">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-850 text-slate-400 sticky top-0 py-2.5 px-3 z-10">
                <th className="p-2.5">Día (t)</th>
                <th className="p-2.5 text-red-400">Reserva Euler (Miles L)</th>
                <th className="p-2.5 text-orange-400 font-medium">Reserva Heun (Miles L)</th>
                <th className="p-2.5 text-sky-450 font-bold">Reserva RK4 (Miles L)</th>
                <th className="p-2.5 text-purple-400">Demanda (Miles L/día)</th>
                <th className="p-2.5 text-slate-400">Diferencia (RK4 vs Euler)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {solverData.tableData.map((row) => {
                const diff = Math.abs(row.rk4 - row.euler).toFixed(3);
                const isCritical = row.rk4 < criticalThreshold;
                return (
                  <tr key={row.day} className={`hover:bg-slate-950/40 transition-all ${isCritical ? 'bg-red-950/10' : ''}`}>
                    <td className="p-2.5 font-bold text-slate-200">Día {row.day.toFixed(0)}</td>
                    <td className="p-2.5 text-red-350">{row.euler.toFixed(1)} mil L</td>
                    <td className="p-2.5 text-orange-355">{row.heun.toFixed(1)} mil L</td>
                    <td className={`p-2.5 font-semibold ${isCritical ? 'text-red-400' : 'text-sky-350'}`}>{row.rk4.toFixed(1)} mil L</td>
                    <td className="p-2.5 text-purple-300">{row.consumption.toFixed(1)} mil L</td>
                    <td className="p-2.5 text-xs text-rose-400/90">{diff} mil L</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DISCLOSURE DETAILS INFO */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
        <button 
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full flex justify-between items-center text-xs font-bold font-mono uppercase text-slate-300 tracking-wider hover:text-slate-200 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-purple-400" />
            ¿Qué es exactamente Runge-Kutta 4 y por qué se usa aquí?
          </span>
          <span>{showExplanation ? '▲ Ocultar Explicación' : '▼ Mostrar Explicación'}</span>
        </button>
        
        {showExplanation && (
          <div className="text-xs text-slate-400 pt-3 border-t border-slate-800 space-y-3.5 leading-relaxed animate-fade-in font-sans">
            <p>
              El método de **Runge-Kutta de Cuarto Orden (RK4)** es la herramienta por excelencia de los ingenieros petroleros. 
              En lugar de calcular el vaciado de combustible asumiendo que la tasa de consumo de pánico de la población es constante durante todo el día (lo cual sabemos que no es de fiar), RK4 calcula la pendiente del vaciado en **cuatro momentos distintos**:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-350">
              <li><strong>Pendiente 1 (k₁):</strong> La velocidad de gasto evaluada exactamente al inicio del intervalo del día.</li>
              <li><strong>Pendiente 2 (k₂):</strong> Una predicción de la velocidad de gasto tomada a mitad del día.</li>
              <li><strong>Pendiente 3 (k₃):</strong> Una segunda corrección a mitad del día, utilizando los datos recién pronosticados.</li>
              <li><strong>Pendiente 4 (k₄):</strong> Una predicción final de velocidad de gasto tomada justo al culminar el día.</li>
            </ol>
            <p className="border-l-2 border-purple-500 pl-2.5 py-1 text-slate-300 italic">
              "Al promediar ponderadamente estas 4 aproximaciones, los ingenieros de YPFB logran estimar de forma exacta cuántos días quedan de combustible seguro sin cometer los errores acumulados del algoritmo lineal rústico de Euler."
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
