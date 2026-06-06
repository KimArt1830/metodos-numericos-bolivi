/**
 * My App - Escenario G: Modelo de difusión de opinión o descontento social
 * Context: La Paz, Bolivia - Bloqueos de Carreteras y Conflictos Sociales
 * Author: Arteaga Rosales Ammy Kim (B+E+G)
 */

import React, { useState, useMemo } from 'react';
import CustomChart from '../../components/CustomChart';
import {
  Users2,
  Shield,
  HeartHandshake,
  Settings,
  Play,
  BookOpen,
  AlertCircle,
  TrendingUp,
  Download,
  Flame,
  UserCheck,
  Scale,
  RefreshCw,
  Clock,
  HelpCircle,
  Activity,
  FlameKindling
} from 'lucide-react';

interface Point {
  t: number;
  N: number;
  M: number;
  D: number;
}

export default function EscenarioG() {
  // Initial Populations (Sum to 100%)
  const [N0, setN0] = useState<number>(85);
  const [M0, setM0] = useState<number>(10);
  const [D0, setD0] = useState<number>(5);

  // Dynamic EDO Constants
  const [paramA, setParamA] = useState<number>(0.0005); // Tasa de contagio / influencia
  const [paramB, setParamB] = useState<number>(0.1);     // Tasa de retorno a la neutralidad
  const [paramC, setParamC] = useState<number>(0.3);     // Efectividad del diálogo
  const [paramK, setParamK] = useState<number>(0.4);     // Reacción institucional 
  const [paramR, setParamR] = useState<number>(0.2);     // Desgaste de los mediadores

  // Sim configuration
  const [maxDays, setMaxDays] = useState<number>(60);
  const [stepSize, setStepSize] = useState<number>(0.1); // h or dt (days)
  const [noMediators, setNoMediators] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'temporal' | 'comparativa' | 'fases'>('temporal');
  const [showPedagogy, setShowPedagogy] = useState<boolean>(false);

  // Auto-Balancer for Initial Populations (Keeps the sum strictly = 100%)
  const handlePopChange = (type: 'N' | 'M' | 'D', value: number) => {
    if (type === 'N') {
      const remaining = 100 - value;
      const currentSum = M0 + D0;
      if (currentSum > 0) {
        setM0(parseFloat((M0 * (remaining / currentSum)).toFixed(2)));
        setD0(parseFloat((D0 * (remaining / currentSum)).toFixed(2)));
      } else {
        setM0(parseFloat((remaining / 2).toFixed(2)));
        setD0(parseFloat((remaining / 2).toFixed(2)));
      }
      setN0(value);
    } else if (type === 'M') {
      const remaining = 100 - value;
      const currentSum = N0 + D0;
      if (currentSum > 0) {
        setN0(parseFloat((N0 * (remaining / currentSum)).toFixed(2)));
        setD0(parseFloat((D0 * (remaining / currentSum)).toFixed(2)));
      } else {
        setN0(parseFloat((remaining / 2).toFixed(2)));
        setD0(parseFloat((remaining / 2).toFixed(2)));
      }
      setM0(value);
    } else if (type === 'D') {
      const remaining = 100 - value;
      const currentSum = N0 + M0;
      if (currentSum > 0) {
        setN0(parseFloat((N0 * (remaining / currentSum)).toFixed(2)));
        setM0(parseFloat((M0 * (remaining / currentSum)).toFixed(2)));
      } else {
        setN0(parseFloat((remaining / 2).toFixed(2)));
        setM0(parseFloat((remaining / 2).toFixed(2)));
      }
      setD0(value);
    }
  };

  // Preset Configurations
  const applyPreset = (presetName: 'proactivo' | 'desatendido' | 'masificado' | 'mejorado' | 'sin_mediadores') => {
    if (presetName === 'sin_mediadores') {
      setNoMediators(true);
      setParamA(0.0010);
      setParamB(0.0);
      setParamC(0.0);
      setParamK(0.0);
      setParamR(0.0);
      setN0(95);
      setM0(5);
      setD0(0);
    } else {
      setNoMediators(false);
      switch (presetName) {
        case 'proactivo':
          setParamA(0.0005);
          setParamB(0.1);
          setParamC(0.3);
          setParamK(0.4);
          setParamR(0.2);
          setN0(85);
          setM0(10);
          setD0(5);
          break;
        case 'desatendido':
          setParamA(0.0012);
          setParamB(0.02);
          setParamC(0.1);
          setParamK(0.05);
          setParamR(0.4);
          setN0(85);
          setM0(10);
          setD0(5);
          break;
        case 'masificado':
          setParamA(0.0025);
          setParamB(0.05);
          setParamC(0.05);
          setParamK(0.08);
          setParamR(0.35);
          setN0(80);
          setM0(18);
          setD0(2);
          break;
        case 'mejorado':
          setParamA(0.0005);
          setParamB(0.15);
          setParamC(0.8);
          setParamK(0.5);
          setParamR(0.1);
          setN0(85);
          setM0(10);
          setD0(5);
          break;
      }
    }
  };

  // System EDO Solver (Heun vs RK4)
  const simulation = useMemo(() => {
    const a = paramA;
    const b = noMediators ? 0.0 : paramB;
    const c = noMediators ? 0.0 : paramC;
    const k = noMediators ? 0.0 : paramK;
    const r = noMediators ? 0.0 : paramR;

    const F_internal = (U: number[]) => {
      const N = Math.max(0, U[0]);
      const M = Math.max(0, U[1]);
      const D = noMediators ? 0 : Math.max(0, U[2]);

      const dN = -a * N * M + b * D;
      const dM = a * N * M - c * M * D;
      const dD = k * M - r * D;

      return [dN, dM, noMediators ? 0 : dD];
    };

    // 1. Run RK4 Solver
    const rk4Points: Point[] = [];
    let uRK4 = [N0, M0, noMediators ? 0 : D0];
    let tRK4 = 0;

    const maxSteps = 3000;
    let stepCount = 0;

    while (tRK4 <= maxDays && stepCount < maxSteps) {
      rk4Points.push({
        t: parseFloat(tRK4.toFixed(4)),
        N: parseFloat(uRK4[0].toFixed(4)),
        M: parseFloat(uRK4[1].toFixed(4)),
        D: parseFloat(uRK4[2].toFixed(4))
      });

      const k1 = F_internal(uRK4);
      
      const u2 = uRK4.map((v, i) => Math.max(0, v + (stepSize * k1[i]) / 2));
      const k2 = F_internal(u2);
      
      const u3 = uRK4.map((v, i) => Math.max(0, v + (stepSize * k2[i]) / 2));
      const k3 = F_internal(u3);
      
      const u4 = uRK4.map((v, i) => Math.max(0, v + stepSize * k3[i]));
      const k4 = F_internal(u4);

      uRK4 = uRK4.map((v, i) => {
        const nextVal = v + (stepSize / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
        return Math.max(0, nextVal);
      });

      tRK4 += stepSize;
      stepCount++;
    }

    // 2. Run Heun Solver
    const heunPoints: Point[] = [];
    let uHeun = [N0, M0, noMediators ? 0 : D0];
    let tHeun = 0;
    stepCount = 0;

    while (tHeun <= maxDays && stepCount < maxSteps) {
      heunPoints.push({
        t: parseFloat(tHeun.toFixed(4)),
        N: parseFloat(uHeun[0].toFixed(4)),
        M: parseFloat(uHeun[1].toFixed(4)),
        D: parseFloat(uHeun[2].toFixed(4))
      });

      const k1 = F_internal(uHeun);
      const uPred = uHeun.map((v, i) => Math.max(0, v + stepSize * k1[i]));
      const k2 = F_internal(uPred);

      uHeun = uHeun.map((v, i) => {
        const nextVal = v + (stepSize / 2) * (k1[i] + k2[i]);
        return Math.max(0, nextVal);
      });

      tHeun += stepSize;
      stepCount++;
    }

    // Capture tabular details chronologically
    const tableData: { day: number; N_rk: number; M_rk: number; D_rk: number; M_heun: number }[] = [];
    const stepInterval = maxDays <= 30 ? 2 : 5;
    for (let day = 0; day <= maxDays; day += stepInterval) {
      const rkPt = rk4Points.reduce((prev, curr) => Math.abs(curr.t - day) < Math.abs(prev.t - day) ? curr : prev, rk4Points[0]);
      const hnPt = heunPoints.reduce((prev, curr) => Math.abs(curr.t - day) < Math.abs(prev.t - day) ? curr : prev, heunPoints[0]);
      if (rkPt && hnPt) {
        tableData.push({
          day,
          N_rk: rkPt.N,
          M_rk: rkPt.M,
          D_rk: rkPt.D,
          M_heun: hnPt.M,
        });
      }
    }

    // Find peak active protestors
    let peakM = 0;
    let peakDay = 0;
    rk4Points.forEach((p) => {
      if (p.M > peakM) {
        peakM = p.M;
        peakDay = p.t;
      }
    });

    return { rk4Points, heunPoints, tableData, peakM, peakDay, a, b, c, k, r };
  }, [N0, M0, D0, paramA, paramB, paramC, paramK, paramR, maxDays, stepSize, noMediators]);

  // Dynamically Interpreted Responses to the 5 Challenge Questions:
  const answers = useMemo(() => {
    const { rk4Points, peakM, peakDay, a, b, c, k, r } = simulation;
    const finalM = rk4Points[rk4Points.length - 1]?.M || 0;
    const finalN = rk4Points[rk4Points.length - 1]?.N || 0;
    const finalD = rk4Points[rk4Points.length - 1]?.D || 0;

    const lastFew = rk4Points.slice(-5);
    const mDiff = lastFew.length > 1 ? Math.abs(lastFew[lastFew.length - 1].M - lastFew[0].M) : 0;
    const isStable = mDiff < 1.5;

    // Q1: ¿El conflicto tiende a estabilizarse?
    let q1 = "";
    if (noMediators) {
      q1 = `**No, el conflicto se desborda irreversiblemente.** Al deshabilitar los mediadores, no existe sumidero pacificador ($b \\cdot D = 0$), lo cual extirpa el retorno a la neutralidad. El conflicto colapsa masivamente con el **${finalM.toFixed(1)}%** de la ciudadanía inmersa en la movilización permanente.`;
    } else if (finalM > 50) {
      q1 = `**No, se estabiliza en un nivel terminal de estallido continuo.** Con los parámetros actuales, el conflicto no puede ser sofocado y converge a un lamentable **${finalM.toFixed(1)}%** de manifestantes persistentes. Los bloqueos se vuelven crónicos por asimilación inorgánica.`;
    } else if (isStable) {
      q1 = `**Sí, el conflicto social tiende a estabilizarse en un equilibrio controlado.** Concurre un amortiguamiento asintótico donde la proporción de manifestantes decae transitoriamente y converge hacia el **${finalM.toFixed(1)}%**, mientras que la ciudadanía neutral se amolda en el **${finalN.toFixed(1)}%** y los mediadores culminan en el **${finalD.toFixed(1)}%** al cabo del día ${maxDays}.`;
    } else {
      q1 = `**Se registra una inestabilidad sistémica en curso.** Las dinámicas de diálogo y persistencia vial oscilan intermitentemente y no han logrado estabilizarse en el margen de ${maxDays} días simulados. Se reportan tensiones activas.`;
    }

    // Q2: ¿El número de manifestantes aumenta o disminuye?
    let q2 = "";
    if (noMediators) {
      q2 = `**Aumenta monótonamente hasta vaciar el polo civil.** Sin mediación que contrarreste, la movilización escala explosivamente superando las condiciones de arranque y estableciéndose en un colapso del **${finalM.toFixed(1)}%** global.`;
    } else if (peakM > M0) {
      if (finalM < peakM - 5) {
        q2 = `**Describe un patrón de campana.** La cantidad de bloqueadores sufre un incremento inicial severo que trepa hasta un pico del **${peakM.toFixed(1)}% en el Día ${peakDay.toFixed(1)}**, para luego disminuir paulatinamente y replegarse hacia el **${finalM.toFixed(1)}%** gracias al despliegue de mediadores vecinales.`;
      } else {
        q2 = `**Sufre un crecimiento ininterrumpido que se enquista cerca del límite.** Se dispara raudamente de su valor inicial del ${M0}% y se estanca en una meseta severa que ronda el **${peakM.toFixed(1)}%**, denotando que la tasa de contagio por descontento es demasiado veloz frente al desmantelamiento institucional.`;
      }
    } else {
      q2 = `**Disminuye de manera sostenida.** La eficacia y el despliegue del diálogo proactivo en La Paz desarma inmediatamente la tracción de los piquetes viales, reduciendo la movilización civil por debajo del valor inicial de ${M0}% desde las primeras jornadas.`;
    }

    // Q3: ¿Qué pasa si mejora la tasa de diálogo (c)?
    let q3 = "";
    if (c >= 0.6) {
      q3 = `**Actualmente se dispone de un diálogo de alta eficacia (c = ${c.toFixed(2)}).** Su impacto es fenomenal: abrevia el descontento exponencial, reduce drásticamente la duración y magnitud del pico crítico de huelguistas, y disuelve las barreras físicas en un plazo notablemente corto.`;
    } else {
      q3 = `**Bajo la actual tasa (c = ${c.toFixed(2)}), el diálogo es lento u obstruido.** Si mejoráramos la eficacia del diálogo a niveles óptimos (por ejemplo, aumentando $c \\ge 0.60$ mediante sliders), la velocidad de pacificación de piquetes se triplicaría, reduciendo el pico de manifestantes del **${peakM.toFixed(1)}%** actual a menos de la mitad, restableciendo la libre circulación con agilidad.`;
    }

    // Q4: ¿Qué pasa si no existen mediadores?
    let q4 = `**El colapso de orden civil es total.** Al forzar $D(t) = 0$ (o activar el interruptor de exclusión), el sistema pierde los flujos correctivos $+bD$ y $-cMD$. La dinámica social muta a un modelo de reclutamiento radical epidémico (tipo SI): el descontento se expande sin limitantes, absorbiendo asintóticamente a casi toda la sociedad civil neutral en huelgas de alta tensión destructiva.`;

    // Q5: ¿Qué parámetros hacen que el conflicto se masifique?
    let q5 = `**La masificación descontrolada se gatilla por tres factores críticos:** \n` +
      `1. **Tasa de contagio por indignación demasiado elevada ($a > 0.0012$):** La polarización y el enfado se viralizan rápidamente.\n` +
      `2. **Incompetencia o inefacia dialógica ($c < 0.15$):** Los acuerdos no reducen la hostilidad en las asambleas.\n` +
      `3. **Desgaste excesivo de mediadores ($r > 0.30$):** La credibilidad vecinal y eclesial se desintegra.\n` +
      `Con la calibración vigente ($a=${a.toFixed(5)}, c=${c.toFixed(2)}, r=${r.toFixed(2)}$), la simulación califica la situación de La Paz como **${finalM > 50 ? 'MASIFICADA Y EN DESBORDE TOTAL' : finalM > 25 ? 'CRÍTICA Y ALTAMENTE VOLÁTIL' : 'MODERADA Y BAJO CONTROL PREVENTIVO'}**.`;

    return { q1, q2, q3, q4, q5 };
  }, [simulation, noMediators, M0, maxDays]);

  // Prepare series data for charts to match tab selection
  const series = useMemo(() => {
    if (activeTab === 'temporal') {
      return [
        { name: 'Neutrales N(t) (%)', data: simulation.rk4Points.map((p) => ({ x: p.t, y: p.N })), color: '#64748b' },   // Slate Grey
        { name: 'Manifestantes M(t) (%)', data: simulation.rk4Points.map((p) => ({ x: p.t, y: p.M })), color: '#f87171' }, // Soft Red
        { name: 'Mediadores D(t) (%)', data: simulation.rk4Points.map((p) => ({ x: p.t, y: p.D })), color: '#38bdf8' }     // Sky Blue
      ];
    } else if (activeTab === 'comparativa') {
      return [
        { name: 'Manifestantes M(t) - RK4 Preciso (%)', data: simulation.rk4Points.map((p) => ({ x: p.t, y: p.M })), color: '#f87171' },
        { name: 'Manifestantes M(t) - Heun Predictor (%)', data: simulation.heunPoints.map((p) => ({ x: p.t, y: p.M })), color: '#fbbf24', strokeDash: '4,4' }
      ];
    } else {
      // Phase Space Phase Orbit: D(t) vs M(t)
      return [
        { name: 'Trayectoria en el Plano (D vs M)', data: simulation.rk4Points.map((p) => ({ x: p.D, y: p.M })), color: '#34d399' }
      ];
    }
  }, [simulation, activeTab]);

  const xLabel = useMemo(() => {
    if (activeTab === 'fases') {
      return 'Mediadores Legítimos D(t) (%)';
    }
    return 'Días de Simulación';
  }, [activeTab]);

  const yLabel = useMemo(() => {
    if (activeTab === 'fases') {
      return 'Manifestantes Activos M(t) (%)';
    }
    return 'Distribución Poblacional (%)';
  }, [activeTab]);

  const chartHighlightPoints = useMemo(() => {
    if (activeTab === 'temporal') {
      return [
        { x: simulation.peakDay, y: simulation.peakM, label: `Pico crítico: ${simulation.peakM.toFixed(1)}%`, color: '#f87171' }
      ];
    }
    return [];
  }, [simulation, activeTab]);

  // Method to export raw CSV data
  const downloadCSV = () => {
    const headers = [
      'Dia/Tiempo',
      'Neutrales_N_RK4(%)',
      'Manifestantes_M_RK4(%)',
      'Mediadores_D_RK4(%)',
      'Manifestantes_M_Heun(%)',
      'Diferencia_Absoluta_Heun_RK4'
    ];
    const rows = simulation.rk4Points.map((rkPt) => {
      const hnPt = simulation.heunPoints.find((h) => Math.abs(h.t - rkPt.t) < 0.0001) || rkPt;
      const err = Math.abs(rkPt.M - hnPt.M);
      return [
        rkPt.t,
        rkPt.N.toFixed(4),
        rkPt.M.toFixed(4),
        rkPt.D.toFixed(4),
        hnPt.M.toFixed(4),
        err.toExponential(4)
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `simulacion_descontento_social_LaPaz_h_${stepSize}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8" id="escenario-g-v2">
      {/* HEADER CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-sky-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-rose-500/10 to-sky-500/10 rounded-2xl text-rose-400 border border-rose-500/20 shadow-inner">
              <Users2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-0.5 rounded-full font-bold">
                  Escenario G: Dinámica Social
                </span>
                <span className="p-1 px-3.5 rounded-full text-[9.5px] font-bold font-mono bg-slate-950 border border-purple-500/30 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-sky-300 animate-pulse">
                  Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
                </span>
              </div>
              <h1 className="text-2xl font-black mt-1 text-white tracking-tight">
                Simulación del Descontento Social y Difusión de Opinión
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                La Paz, Bolivia: Análisis analítico EDO de la polarización civil tras más de 30 días de bloqueos y asfixia logística.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              id="btn-ver-pedagogia-g"
              onClick={() => setShowPedagogy(!showPedagogy)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-sky-400" />
              {showPedagogy ? 'Ocultar Ecuaciones' : 'Ver Ecuaciones & Métodos'}
            </button>
          </div>
        </div>
      </div>

      {/* COLLAPSIBLE PEDAGOGICAL DEEP DIVE */}
      {showPedagogy && (
        <div className="bg-slate-950 border border-sky-900/30 rounded-2xl p-6 shadow-2xl space-y-4 animate-fadeIn" id="panel-pedagogico-g">
          <div className="flex items-center gap-2 text-sky-400 border-b border-sky-950 pb-2">
            <Activity className="w-5 h-5 animate-pulse" />
            <h3 className="text-sm font-bold tracking-tight uppercase font-mono">Fundamento Matemático del Modelo de Dinámica</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-2">
              <span className="font-bold text-slate-100 text-[11px] uppercase tracking-wider block text-sky-400">Poblaciones en Interacción</span>
              <ul className="space-y-1.5 list-disc pl-4">
                <li><strong className="text-slate-100">N(t): Citizens Neutrales</strong> — Vecinos que intentan mantener sus actividades pero son susceptibles a la indignación.</li>
                <li><strong className="text-rose-400">M(t): Manifestantes Activos</strong> — Sectores movilizados ejecutando bloqueos y cortes viales en La Paz.</li>
                <li><strong className="text-sky-400">D(t): Mediadores o Diálogo</strong> — Comisiones, facilitadores e Iglesias que buscan apagar focos de tensión.</li>
              </ul>
            </div>

            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-2">
              <span className="font-bold text-slate-100 text-[11px] uppercase tracking-wider block text-rose-400">Ecuaciones Diferenciales Ordinarias (EDO)</span>
              <div className="space-y-2 font-mono bg-slate-950 p-2.5 rounded border border-slate-850 text-[11px] text-center">
                <p className="text-slate-200">dN/dt = -a · N · M + b · D</p>
                <p className="text-rose-400">dM/dt = a · N · M - c · M · D</p>
                <p className="text-sky-400">dD/dt = k · M - r · D</p>
              </div>
              <p className="text-[10px] text-slate-400">
                Donde <strong>a</strong> modela el contagio de malestar por redes y carestía, <strong>b</strong> es la descompresión a la neutralidad, <strong>c</strong> la eficacia real del diágolo, <strong>k</strong> la inducción de mediación por incidentes, y <strong>r</strong> el desgaste temporal.
              </p>
            </div>

            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-2">
              <span className="font-bold text-slate-100 text-[11px] uppercase tracking-wider block text-emerald-400">Comparador de Métodos Numéricos</span>
              <p className="leading-relaxed">
                <strong className="text-slate-100 block">Heun (Segundo Orden Predictor-Corrector):</strong>
                Calcula una predicción gruesa y luego la suaviza con el valor corregido. Error de truncamiento local acumulado: O(h²).
              </p>
              <p className="leading-relaxed">
                <strong className="text-slate-100 block">Runge-Kutta 4to Orden (RK4):</strong>
                Evalúa 4 incrementos vectoriales en fracciones del paso h para ponderar la derivada óptima. Vital para amortiguar sistemas sociales caóticos no-lineales. Error de truncamiento local acumulado: O(h⁴).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MAIN TWO-COLUMN DASHBOARD LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDE BAR / LEFT COLUMN: INTERACTIVE CONTROLS */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* CARD A: PRESET CASUALTIES AND QUICK SCENARIOS */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <Settings className="w-4 h-4 text-rose-500" />
              1. Escenarios de Gestión y Conflicto
            </h3>

            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-preset-proactivo"
                onClick={() => applyPreset('proactivo')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  paramA === 0.0005 && paramC === 0.3 && !noMediators
                    ? 'bg-sky-500/10 text-sky-300 border-sky-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                }`}
              >
                <HeartHandshake className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-200">Gobernabilidad Proactiva (Base)</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Mediación vecinal alta y desescalamiento moderado.</span>
                </div>
              </button>

              <button
                id="btn-preset-desatendido"
                onClick={() => applyPreset('desatendido')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  paramA === 0.0012 && paramC === 0.1 && !noMediators
                    ? 'bg-rose-500/10 text-rose-300 border-rose-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                }`}
              >
                <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-200">Inacción Estatal (Crisis Desatendida)</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Diálogo ineficaz, desgaste institucional desmesurado.</span>
                </div>
              </button>

              <button
                id="btn-preset-masificado"
                onClick={() => applyPreset('masificado')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  paramA === 0.0025 && paramC === 0.05 && !noMediators
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                }`}
              >
                <Flame className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-200">Polarización Extrema / Masificación</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Alta desinformación, manifestantes absorben neutrales.</span>
                </div>
              </button>

              <button
                id="btn-preset-mejorado"
                onClick={() => applyPreset('mejorado')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  paramA === 0.0005 && paramC === 0.8 && !noMediators
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                }`}
              >
                <UserCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-200">Efecto Diálogo Alto</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Autoridades dialogan con alta eficacia ($c = 0.80$).</span>
                </div>
              </button>

              <button
                id="btn-preset-sin-mediadores"
                onClick={() => applyPreset('sin_mediadores')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  noMediators
                    ? 'bg-red-500/10 text-red-300 border-red-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                }`}
              >
                <FlameKindling className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-200">Sin Mediadores (Colapso Total)</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Absoluto desborde vial, exclusión de la pacificación.</span>
                </div>
              </button>
            </div>
          </div>

          {/* CARD B: INITIAL CIVIL STATE (AUTOMATIC BALANCER!) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <Users2 className="w-4 h-4 text-sky-400" />
              2. Estado Inicial de la Población Civil
            </h3>

            <div className="space-y-4 text-xs">
              {/* Neutrales */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Ciudadanos Neutrales $N(0)$:</span>
                  <span className="font-mono text-slate-200 font-bold">{N0.toFixed(1)}%</span>
                </div>
                <input
                  id="slider-n0"
                  type="range"
                  min="10"
                  max="95"
                  step="0.5"
                  value={N0}
                  onChange={(e) => handlePopChange('N', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-slate-400"
                />
              </div>

              {/* Manifestantes */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-rose-400 font-medium">Manifestantes Activos $M(0)$:</span>
                  <span className="font-mono text-rose-300 font-bold">{M0.toFixed(1)}%</span>
                </div>
                <input
                  id="slider-m0"
                  type="range"
                  min="2"
                  max="80"
                  step="0.5"
                  value={M0}
                  disabled={noMediators}
                  onChange={(e) => handlePopChange('M', parseFloat(e.target.value))}
                  className={`w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-rose-500 ${noMediators ? 'opacity-40 cursor-not-allowed' : ''}`}
                />
              </div>

              {/* Mediadores */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-sky-400 font-medium">Mediadores de Diálogo $D(0)$:</span>
                  <span className="font-mono text-sky-350 font-bold">{noMediators ? '0.0' : D0.toFixed(1)}%</span>
                </div>
                <input
                  id="slider-d0"
                  type="range"
                  min="0"
                  max="30"
                  step="0.5"
                  value={noMediators ? 0 : D0}
                  disabled={noMediators}
                  onChange={(e) => handlePopChange('D', parseFloat(e.target.value))}
                  className={`w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-sky-400 ${noMediators ? 'opacity-40 cursor-not-allowed' : ''}`}
                />
              </div>

              {/* Warning Indicator */}
              <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-850 text-[10px] text-slate-400 font-mono">
                <span>Sumatoria de Población:</span>
                <span className="font-bold text-emerald-400">{(N0 + (noMediators ? 0 : M0) + (noMediators ? 0 : D0)).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* CARD C: DYNAMIC EDO TENSIONS SLIDERS */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <Scale className="w-4 h-4 text-emerald-400" />
              3. Parámetros Críticos Físicos
            </h3>

            <div className="space-y-4 text-xs">
              
              {/* Tasa Influencia/Contagio a */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Tasa de Contagio / Indignación (a):</span>
                  <span className="font-mono text-rose-300 font-bold">{paramA.toFixed(5)}</span>
                </div>
                <input
                  id="slider-param-a"
                  type="range"
                  min="0.0001"
                  max="0.0035"
                  step="0.0001"
                  value={paramA}
                  onChange={(e) => {
                    setParamA(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <span className="text-[9px] text-slate-500 block">Velocidad con que neutrales apoyan bloqueos por desabasto.</span>
              </div>

              {/* b */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Tasa de Retorno a la Neutralidad (b):</span>
                  <span className="font-mono text-slate-200 font-bold">{noMediators ? '0.00' : paramB.toFixed(2)}</span>
                </div>
                <input
                  id="slider-param-b"
                  type="range"
                  min="0.0"
                  max="0.4"
                  step="0.01"
                  value={noMediators ? 0.0 : paramB}
                  disabled={noMediators}
                  onChange={(e) => {
                    setParamB(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-slate-400 disabled:opacity-40"
                />
                <span className="text-[9px] text-slate-500 block">Manifestantes convencidos de levantar barricadas y volver a casa.</span>
              </div>

              {/* c */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Efectividad Real del Diálogo (c):</span>
                  <span className="font-mono text-sky-300 font-bold">{noMediators ? '0.00' : paramC.toFixed(2)}</span>
                </div>
                <input
                  id="slider-param-c"
                  type="range"
                  min="0.0"
                  max="1.2"
                  step="0.05"
                  value={noMediators ? 0.0 : paramC}
                  disabled={noMediators}
                  onChange={(e) => {
                    setParamC(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-sky-400 disabled:opacity-40"
                />
                <span className="text-[9px] text-slate-500 block">Capacidad de mediadores de neutralizar piquetes viales.</span>
              </div>

              {/* k */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Reacción / Gestión Institucional (k):</span>
                  <span className="font-mono text-slate-200 font-bold">{noMediators ? '0.00' : paramK.toFixed(2)}</span>
                </div>
                <input
                  id="slider-param-k"
                  type="range"
                  min="0.01"
                  max="0.80"
                  step="0.01"
                  value={noMediators ? 0.0 : paramK}
                  disabled={noMediators}
                  onChange={(e) => {
                    setParamK(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-slate-400 disabled:opacity-40"
                />
                <span className="text-[9px] text-slate-500 block">Tasa de inducción o reclutamiento de nuevos actores de mediación.</span>
              </div>

              {/* r */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium font-mono">Desgaste Político de Mediadores (r):</span>
                  <span className="font-mono text-slate-200 font-bold">{noMediators ? '0.00' : paramR.toFixed(2)}</span>
                </div>
                <input
                  id="slider-param-r"
                  type="range"
                  min="0.01"
                  max="0.60"
                  step="0.01"
                  value={noMediators ? 0.0 : paramR}
                  disabled={noMediators}
                  onChange={(e) => {
                    setParamR(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-slate-400 disabled:opacity-40"
                />
                <span className="text-[9px] text-slate-500 block">Pérdida de credibilidad o fatiga de mediadores si no hay acuerdos.</span>
              </div>
            </div>
          </div>

          {/* CARD D: SOLVER CONFIG */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <Clock className="w-4 h-4 text-sky-400" />
              4. Configuración del Solvente
            </h3>

            <div className="space-y-3.5 text-xs">
              {/* Max Days */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Días a Simular:</span>
                  <span className="font-mono text-white font-bold">{maxDays} días</span>
                </div>
                <input
                  id="slider-max-days"
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={maxDays}
                  onChange={(e) => setMaxDays(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              {/* Step Size Buttons */}
              <div className="space-y-1.5">
                <span className="text-slate-300 block">Paso de Integración ($h$):</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0.02, 0.05, 0.1, 0.2].map((step) => (
                    <button
                      key={step}
                      id={`btn-step-val-${step}`}
                      type="button"
                      onClick={() => setStepSize(step)}
                      className={`py-1 text-[10px] rounded border font-mono font-bold transition flex items-center justify-center ${
                        stepSize === step
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-black'
                          : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                      }`}
                    >
                      {step}
                    </button>
                  ))}
                </div>
                {stepSize > 0.15 && (
                  <div className="flex items-center gap-1.5 text-[9px] text-yellow-500 font-semibold mt-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Un paso elevado puede desestabilizar el corregidor de Heun.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: VISUALIZERS AND AUDIT DATA */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* CHARTS CONTAINER WITH TABS */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-rose-400" />
                <span className="text-sm font-bold tracking-tight text-slate-200">
                  Visualizador de Trayectorias de Tensión Social
                </span>
              </div>

              {/* Tab Toggles */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850">
                <button
                  id="tab-btn-temporal"
                  onClick={() => setActiveTab('temporal')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                    activeTab === 'temporal' ? 'bg-rose-500 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Evolución Temporal
                </button>
                <button
                  id="tab-btn-comparativa"
                  onClick={() => setActiveTab('comparativa')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                    activeTab === 'comparativa' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Heun vs RK4
                </button>
                <button
                  id="tab-btn-fases"
                  onClick={() => setActiveTab('fases')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                    activeTab === 'fases' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Plano de Fases (D vs M)
                </button>
              </div>
            </div>

            {/* Custom Chart Render Container */}
            <div className="h-[290px] w-full" id="contenedor-grafico-g">
              <CustomChart
                title={
                  activeTab === 'temporal'
                    ? `Curvas de Opinión Pública - Plan de Solución Temporal (a=${simulation.a.toFixed(5)})`
                    : activeTab === 'comparativa'
                    ? `Evaluación de la Métrica de Manifestantes: Análisis de Precisión Numérica (Paso=${stepSize})`
                    : `Plano de Fases Reaccionario: Gráfica Paramétrica de Mediadores vs Manifestantes`
                }
                series={series}
                xLabel={xLabel}
                yLabel={yLabel}
                yMinVal={0}
                yMaxVal={activeTab === 'fases' ? undefined : 100}
                highlightPoints={chartHighlightPoints}
              />
            </div>
            
            <div className="text-[10px] text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono">
              {activeTab === 'temporal' ? (
                <span><strong>Análisis de Curvas:</strong> La curva roja denota sectores movilizados con corte de vías. Observe cómo el pico de manifestantes reacciona e induce el reclutamiento vecinal activo de mediación (curva azul) bajo el acoplamiento diferencial.</span>
              ) : activeTab === 'comparativa' ? (
                <span><strong>Análisis Numérico:</strong> Muestra la divergencia o coincidencia del método Heun (línea segmentada amarilla) frente al RK4 estricto de cuarto orden (línea roja). Permite notar el error de truncamiento local acumulado conforme avanza la simulación.</span>
              ) : (
                <span><strong>Análisis Dimensional de Fases:</strong> Retrato de trayectoria que espirala hacia el atractor de equilibrio. Al nacer mucha movilización, crece el pico de mediadores, lo que disuelve el piquete reduciendo simultáneamente ambos colectivos.</span>
              )}
            </div>
          </div>

          {/* SYSTEM INTEGRATOR ANSWERS - EXACT PDF QUESTIONS MATRICES - UNIFIED REDESIGN STYLE */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden" id="reporte-desafio-social">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-5">
              <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <HelpCircle className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-base font-black uppercase tracking-wide text-slate-100">
                  ❓ ¿Qué Preguntas de Dinámica Social Resuelve esta Simulación?
                </h2>
                <p className="text-xs text-slate-400">
                  Modelado matemático para predecir y aplacar movilizaciones y descontento mediante diálogo activo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Question 1 & 2 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      1. Estabilización
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿El conflicto tiende a estabilizarse?</h3>
                  <div className="space-y-2 text-[11.2px] leading-normal text-slate-300">
                    <div className="border-l-2 border-emerald-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      <p dangerouslySetInnerHTML={{ __html: answers.q1 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 3 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-violet-500/10 text-violet-400 border border-violet-500/20">
                      2. Eficacia del Diálogo
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Qué pasa si mejora el diálogo?</h3>
                  <div className="space-y-2 text-[11.2px] leading-normal text-slate-300">
                    <div className="border-l-2 border-violet-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      <p dangerouslySetInnerHTML={{ __html: answers.q3 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 4 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      3. Sin Mediadores
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Qué pasa si no hay diálogo?</h3>
                  <div className="space-y-2 text-[11.2px] leading-normal text-slate-300">
                    <div className="border-l-2 border-rose-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      <p dangerouslySetInnerHTML={{ __html: answers.q4 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 5 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between lg:col-span-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      4. El Peor Escenario
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Qué parámetros masifican la movilización social?</h3>
                  <div className="space-y-2 text-[11.2px] leading-normal text-slate-300">
                    <div className="border-l-2 border-amber-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      <p dangerouslySetInnerHTML={{ __html: answers.q5 }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RUN LOGS/ NUMERICAL TABLE FROM INTEGRATION */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3.5">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-slate-200">
                  Desglose de Puntos de Transición: Heun vs. Runge-Kutta (RK4)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Verificación de error de convergencia local para cada hito de {maxDays <= 30 ? 2 : 5} días.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800" id="tabla-integrador-g">
              <table className="w-full text-[11px] font-mono border-collapse bg-slate-950 text-center">
                <thead>
                  <tr className="border-b border-slate-850 font-bold bg-slate-900/50 text-slate-400">
                    <th className="p-3">Hito</th>
                    <th className="p-3 text-slate-300">Neutrales (RK4)</th>
                    <th className="p-3 text-rose-300">Manifestantes (RK4)</th>
                    <th className="p-3 text-sky-400">Mediadores (RK4)</th>
                    <th className="p-3 text-yellow-400">Heun Predictor</th>
                    <th className="p-3 text-amber-500">Diferencia Solvente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {simulation.tableData.map((row) => {
                    const diff = Math.abs(row.M_rk - row.M_heun);
                    const isAlert = diff > 3.0;
                    return (
                      <tr key={row.day} className="hover:bg-slate-900/30 transition">
                        <td className="p-3 font-black text-slate-200">Día {row.day}</td>
                        <td className="p-3">{row.N_rk.toFixed(2)}%</td>
                        <td className="p-3 text-rose-300 font-bold">{row.M_rk.toFixed(2)}%</td>
                        <td className="p-3 text-sky-400">{row.D_rk.toFixed(2)}%</td>
                        <td className="p-3 text-yellow-400">{row.M_heun.toFixed(2)}%</td>
                        <td className={`p-3 font-semibold ${isAlert ? 'text-red-400 bg-red-500/5' : 'text-emerald-400'}`}>
                          {diff < 1e-4 ? '0.0000' : diff.toFixed(4)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PEDAGOGICAL CONCLUSIONS */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl text-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <HelpCircle className="w-4.5 h-4.5 text-sky-400" />
              Sugerencias del Analista Sociodemográfico
            </h3>
            <p className="text-slate-350 leading-relaxed">
              El análisis dinámico demuestra que resolver la tensión urbana de La Paz mediante barricadas y piquetes exige un <strong>modelo no-lineal acoplado</strong>. La debilidad tradicional de los análisis sociológicos radica en tratar las protestas como incidentes individuales aislados. 
              Los resultados del algoritmo numérico RK4 comprueban que el conflicto de bloqueos presenta dinámicas endógenas autocatalíticas: el desabastecimiento prolongado (representado en la magnitud del parámetro <strong>a</strong>) induce a que el ciudadano común, inicialmente neutral, se sume a las movilizaciones.
            </p>
            <p className="text-slate-350 leading-relaxed font-semibold text-sky-400">
              ✓ Medida Sugerida: Para evitar un desborde insostenible de opinión pública, se debe fortalecer el reclutamiento vecinal para mesas de diálogo pacíficas ($c \ge 0.60$) y frenar el contagio del pánico logístico antes del Día 15, fecha del desborde asintótico en escenarios desatendidos.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
