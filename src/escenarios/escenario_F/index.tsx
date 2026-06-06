/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import CustomChart from '../../components/CustomChart';
import { 
  Megaphone, 
  AlertTriangle, 
  Play, 
  CheckSquare, 
  Info, 
  BookOpen, 
  HelpCircle, 
  TrendingUp, 
  TrendingDown, 
  Truck, 
  Fuel, 
  AlertCircle, 
  Shuffle, 
  Settings, 
  PlusCircle, 
  Siren, 
  Sparkles, 
  Activity, 
  FileText, 
  Layers,
  ArrowRight,
  Database,
  RefreshCw,
  Gauge
} from 'lucide-react';

export default function EscenarioF() {
  // Input React States
  const [rumorFactor, setRumorFactor] = useState<number>(1.25); // "r" factor between 1.0 and 2.0
  const [extraPerturbation, setExtraPerturbation] = useState<boolean>(true); // +5% perturbation toggle
  const [perturbationPct, setPerturbationPct] = useState<number>(5.0); // % of perturbation (default 5%)
  const [matrixType, setMatrixType] = useState<'ill' | 'well'>('ill'); // ill-conditioned vs well-conditioned toggle
  const [commodity, setCommodity] = useState<'fuel' | 'oil' | 'potato'>('fuel'); // chosen commodity
  const [solverMethod, setSolverMethod] = useState<'lu' | 'gs'>('lu'); // LU direct vs Gauss-Seidel iterative

  // Base Demand Constants depending on Selected Commodity (miles de litros / qq / m3)
  const baseDemands = useMemo(() => {
    switch(commodity) {
      case 'fuel':
        return { norte: 100, centro: 120, sur: 80, unit: 'm³', label: 'Gasolina de Surtidores (YPFB)' };
      case 'oil':
        return { norte: 80, centro: 100, sur: 60, unit: 'kl', label: 'Aceite de Subsistencia EMAPA' };
      case 'potato':
        return { norte: 120, centro: 150, sur: 90, unit: 'qq', label: 'Papa de Consumo Rodríguez/Garita' };
    }
  }, [commodity]);

  // Matrix Definition:
  // A_ill represents highly coupled overlapping routes or depots with overlapping capabilities
  // A_well represents independent, separate roads or decentralized supply depots
  const matrices = useMemo(() => {
    return {
      ill: {
        A: [
          [0.85, 0.84, 0.84],
          [0.84, 0.85, 0.84],
          [0.84, 0.84, 0.85]
        ],
        name: 'Red Central Copada y Acoplada (La Paz en Crisis)',
        description: 'Las rutas alternativas de La Paz (Río Abajo, Achocalla, Cotahuma) casi colapsan en dependencia mutua por la saturación extrema de bloqueos. Las filas de los surtidores se solapan.'
      },
      well: {
        A: [
          [1.0, 0.05, 0.05],
          [0.05, 1.0, 0.05],
          [0.05, 0.05, 1.0]
        ],
        name: 'Red Descentralizada Desbloqueada (Estable / Ideal)',
        description: 'Cada zona tiene depósitos locales independientes y rutas de acceso directas separadas, con mínima dependencia mutua. La diagonal domina sólidamente.'
      }
    };
  }, []);

  const activeA = useMemo(() => {
    return matrices[matrixType].A;
  }, [matrices, matrixType]);

  // Solver for Exact 3x3 Matrices (Cramer's Rule for maximum precision and no swap failures)
  const solve3x3 = (matrix: number[][], bVector: number[]): number[] => {
    const d = matrix[0][0]*(matrix[1][1]*matrix[2][2] - matrix[1][2]*matrix[2][1]) -
              matrix[0][1]*(matrix[1][0]*matrix[2][2] - matrix[1][2]*matrix[2][0]) +
              matrix[0][2]*(matrix[1][0]*matrix[2][1] - matrix[1][1]*matrix[2][0]);
    
    if (Math.abs(d) < 1e-12) {
      return [0, 0, 0]; // Singular
    }
    
    const solveForCol = (colIndex: number) => {
      const tempM = matrix.map(row => [...row]);
      for (let r = 0; r < 3; r++) {
        tempM[r][colIndex] = bVector[r];
      }
      const colDet = tempM[0][0]*(tempM[1][1]*tempM[2][2] - tempM[1][2]*tempM[2][1]) -
                     tempM[0][1]*(tempM[1][0]*tempM[2][2] - tempM[1][2]*tempM[2][0]) +
                     tempM[0][2]*(tempM[1][0]*tempM[2][1] - tempM[1][1]*tempM[2][0]);
      return colDet / d;
    };

    return [solveForCol(0), solveForCol(1), solveForCol(2)];
  };

  // Matrix Analysis & Inverse / Condition Number Solver
  const matrixAnalysis = useMemo(() => {
    const A = activeA;
    // Det
    const det = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
                A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
                A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);

    const inv = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];

    if (Math.abs(det) > 1e-12) {
      inv[0][0] = (A[1][1] * A[2][2] - A[1][2] * A[2][1]) / det;
      inv[0][1] = -(A[0][1] * A[2][2] - A[0][2] * A[2][1]) / det;
      inv[0][2] = (A[0][1] * A[1][2] - A[0][2] * A[1][1]) / det;

      inv[1][0] = -(A[1][0] * A[2][2] - A[1][2] * A[2][0]) / det;
      inv[1][1] = (A[0][0] * A[2][2] - A[0][2] * A[2][0]) / det;
      inv[1][2] = -(A[0][0] * A[1][2] - A[0][2] * A[1][0]) / det;

      inv[2][0] = (A[1][0] * A[2][1] - A[1][1] * A[2][0]) / det;
      inv[2][1] = -(A[0][0] * A[2][1] - A[0][1] * A[2][0]) / det;
      inv[2][2] = (A[0][0] * A[1][1] - A[0][1] * A[1][0]) / det;
    }

    // Norm Infinity of A: max row sum
    const normA = Math.max(
      A[0].reduce((s, v) => s + Math.abs(v), 0),
      A[1].reduce((s, v) => s + Math.abs(v), 0),
      A[2].reduce((s, v) => s + Math.abs(v), 0)
    );

    // Norm Infinity of A^-1: max row sum
    const normInvA = Math.max(
      inv[0].reduce((s, v) => s + Math.abs(v), 0),
      inv[1].reduce((s, v) => s + Math.abs(v), 0),
      inv[2].reduce((s, v) => s + Math.abs(v), 0)
    );

    // Condition Number (kappa)
    const condNum = Math.abs(det) > 1e-12 ? normA * normInvA : Infinity;

    return { det, inv, normA, normInvA, condNum };
  }, [activeA]);

  // Solve normal vs perturbed vectors
  const solutionData = useMemo(() => {
    // Vector b representing normal demand with rumor factor
    const bNormal = [
      baseDemands.norte * rumorFactor,
      baseDemands.centro * rumorFactor,
      baseDemands.sur * rumorFactor
    ];

    // Perturbed vector b' (with a +5% or user defined % perturbation only on Zona Centro/Norte due to rumors)
    const factorPerturb = extraPerturbation ? (1 + perturbationPct / 100) : 1.0;
    const bPerturbed = [
      bNormal[0] * factorPerturb, // Only Zona Norte is perturbed by rumor spike
      bNormal[1],
      bNormal[2]
    ];

    // Solve Ax = b
    const xNormal = solve3x3(activeA, bNormal);
    // Solve Ax = b'
    const xPerturbed = solve3x3(activeA, bPerturbed);

    return { bNormal, bPerturbed, xNormal, xPerturbed };
  }, [activeA, baseDemands, rumorFactor, extraPerturbation, perturbationPct]);

  // Iterative Solver Steps (Gauss-Seidel) for comparison
  const gaussSeidelSteps = useMemo(() => {
    const steps = [];
    let x = [0, 0, 0]; // start at zero vector
    const A = activeA;
    const b = solutionData.bNormal;

    for (let k = 1; k <= 8; k++) {
      const xNew = [...x];
      for (let i = 0; i < 3; i++) {
        let sum = b[i];
        for (let j = 0; j < 3; j++) {
          if (j !== i) {
            sum -= A[i][j] * xNew[j];
          }
        }
        xNew[i] = sum / A[i][i];
      }
      
      // Compute L2 Residual norm: ||b - Ax||_2
      const res = [
        b[0] - (A[0][0]*xNew[0] + A[0][1]*xNew[1] + A[0][2]*xNew[2]),
        b[1] - (A[1][0]*xNew[0] + A[1][1]*xNew[1] + A[1][2]*xNew[2]),
        b[2] - (A[2][0]*xNew[0] + A[2][1]*xNew[1] + A[2][2]*xNew[2])
      ];
      const residualNorm = Math.sqrt(res[0]*res[0] + res[1]*res[1] + res[2]*res[2]);

      steps.push({
        iteration: k,
        x0: xNew[0],
        x1: xNew[1],
        x2: xNew[2],
        residual: residualNorm
      });

      x = xNew;
    }
    return steps;
  }, [activeA, solutionData.bNormal]);

  // Custom Interpretations and Answers
  const auditAnswers = useMemo(() => {
    const cond = matrixAnalysis.condNum;
    const norm = solutionData.xNormal;
    const pert = solutionData.xPerturbed;
    
    // Calculates % variation for each variable
    const varX1 = norm[0] !== 0 ? ((pert[0] - norm[0]) / norm[0] * 100) : 0;
    const varX2 = norm[1] !== 0 ? ((pert[1] - norm[1]) / norm[1] * 100) : 0;
    const varX3 = norm[2] !== 0 ? ((pert[2] - norm[2]) / norm[2] * 100) : 0;

    const maxVar = Math.max(Math.abs(varX1), Math.abs(varX2), Math.abs(varX3));

    const isIll = cond > 100;

    return {
      varX1,
      varX2,
      varX3,
      maxVar,
      isIll,
      // 1. ¿Qué pasa si la demanda aumenta un 5%?
      q1: isIll
        ? `Si la demanda de Zona Norte aumenta de golpe solo un ${perturbationPct}%, el sistema logístico mal condicionado entra en pánico extremo. El suministro requerido para la Zona Norte se dispara artificialmente un **${varX1.toFixed(1)}%**, mientras que los envíos reales a los mercados de la Zona Centro se reducen un **${Math.abs(varX2).toFixed(1)}%** y en la Zona Sur caen un **${Math.abs(varX3).toFixed(1)}%**! Los camiones son desviados por pánico e incertidumbre de inventario.`
        : `En el sistema estable, un incremento del ${perturbationPct}% en la demanda se traduce en respuestas proporcionales y controlables: los envíos suben sutilmente en un **${varX1.toFixed(1)}%** para el Norte, manteniendo la salud de las otras zonas casi inalterada.`,
      
      // 2. ¿La solución cambia poco o demasiado?
      q2: isIll
        ? `La solución cambia **excesiva y desproporcionadamente**. El cambio relativo observado (${maxVar.toFixed(1)}%) es casi **${(maxVar / perturbationPct).toFixed(1)} veces mayor** que la alteración inicial del ${perturbationPct}%. Esto evidencia una sensibilidad exponencial indeseable para la planificación pública paceña.`
        : `Cambia **muy poco**. El incremento relativo en los envíos se corresponde con la perturbación, conservando un coeficiente de amplificación de error muy cercano a 1.0 (óptima estabilidad).`,
      
      // 3. ¿El sistema es estable o mal condicionado?
      q3: isIll
        ? `El sistema es **agudamente mal condicionado**, registrando un Número de Condición $\\kappa(A)$ de **${cond.toFixed(1)}** (muy superior a 100). Debido a que las rutas alternativas y de transbordo en La Paz se solapan y no admiten flujos aislados, un rumor diminuto corrompe de golpe los algoritmos lineales clásicos.`
        : `El sistema es **muy estable y bien condicionado**, reportando un Número de Condición de **${cond.toFixed(2)}** (idealmente cercano a 1). La distribución zonal descentralizada impide que los pánicos cruzados vacíen los tanques de otras comunas.`,

      // 4. ¿Cómo afecta el rumor al abastecimiento?
      q4: `Bajo un rumor de escala de **${rumorFactor.toFixed(2)}x**, las compras impulsivas devoran el stock de reserva. La demanda aparente inflada drena las reservas reales en cuestión de horas. En la simulación actual, con una demanda multiplicada, el algoritmo arroja desviaciones de suministro insostenibles y en el caso mal condicionado, soluciones con cuotas negativas o excesos caóticos en un solo mercado.`,

      // 5. ¿Qué zona o mercado se vuelve más vulnerable?
      q5: isIll
        ? `La **Zona Sur** y la **Zona Centro** se vuelven las más vulnerables. Aunque el rumor brotó originalmente en la Zona Norte, la alta correlación estructural de la matriz de transporte drena por completo y priva del alimento/energía a las otras dos zonas debido al acoplamiento destructivo de los convoyes.`
        : `No hay zonas extremadamente vulnerables; la red es simétrica y absorbe el estrés de forma local y confinada.`
    };
  }, [matrixAnalysis, solutionData, perturbationPct, rumorFactor, extraPerturbation]);

  // Chart data formatting
  const chartSeries = [
    {
      name: 'Flujo Normal m³',
      data: [
        { x: 1, y: solutionData.xNormal[0] },
        { x: 2, y: solutionData.xNormal[1] },
        { x: 3, y: solutionData.xNormal[2] }
      ],
      color: '#10b981' // Green
    },
    {
      name: `Flujo bajo Perturbación (+${perturbationPct}%)`,
      data: [
        { x: 1, y: solutionData.xPerturbed[0] },
        { x: 2, y: solutionData.xPerturbed[1] },
        { x: 3, y: solutionData.xPerturbed[2] }
      ],
      color: '#ef4444' // Red
    }
  ];

  return (
    <div className="space-y-8" id="escenario-f-portal">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20 animate-pulse">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 font-black">
                  Escenario F • Teoría del Caos Logístico
                </span>
                <span className="p-1 px-3.5 rounded-full text-[9.5px] font-bold font-mono bg-slate-950 border border-emerald-500/30 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-300 animate-pulse">
                  Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-white mt-1 uppercase">
                Rumores, Pánico de Compra y Sistemas Mal Condicionados
              </h1>
            </div>
          </div>
          <div className="shrink-0 font-mono text-xs text-right bg-slate-950 p-3 rounded-2xl border border-slate-850">
            <span className="text-slate-400 block uppercase">Caso de Estudio</span>
            <span className="text-rose-400 font-extrabold">La Paz • Bloqueos de +30 Días</span>
          </div>
        </div>

        <p className="text-xs md:text-sm text-slate-300 leading-relaxed mt-4 text-justify">
          Cuando las carreteras y ductos que nutren a una metrópoli de altura como La Paz quedan estrangulados, las redes de información se vuelven sumamente sensibles. Los <strong>rumores de desabastecimiento</strong> se propagan a mayor velocidad que el transporte real, desatando compras compulsivas. Este fenómeno se modela matemáticamente con un <strong>sistema de ecuaciones lineales mal condicionado</strong>: un leve aumento del demandante causa fluctuaciones inmensas, caóticas o negativas en las cuotas de abastecimiento de toda la red.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex gap-2.5 text-xs text-slate-400">
            <AlertTriangle className="w-4.5 h-4.5 text-rose-450 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-rose-300">Evidencia de Fuentes Seguras:</strong> Reportes de la <strong>Cámara de Comercio de La Paz</strong> indican alzas de hasta un 40% en compras por pánico de gas licuado de petróleo (GLP) y aceite durante los cercos viales, vaciando puntos de acopio de forma artificial en horas.
            </div>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex gap-2.5 text-xs text-slate-400">
            <Sparkles className="w-4.5 h-4.5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-sky-305 text-sky-300">Significado del Número de Condición (κ):</strong> Representa el multiplicador de error. Si $\kappa = 336$, un rumor o error del 1% en la estimación de la demanda puede desencadenar hasta un 336% de error en la asignación de camiones.
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN EDUCATIVA OBLIGATORIA: PREGUNTAS CLAVE */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden" id="panel-preguntas-educativo">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-3 border-b border-slate-850 pb-4 mb-5">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <HelpCircle className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-100 uppercase tracking-widest">
              ❓ ¿Qué Preguntas de Abastecimiento Resuelve este Módulo?
            </h2>
            <p className="text-[11px] text-slate-400">
              Usa este simulador matemático para auditar el impacto social de la crisis desinformativa en las alcaldías y YPFB.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Qué responde */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-850 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="inline-block p-1 px-2.5 rounded-md text-[9px] uppercase font-mono font-black bg-rose-500/10 text-rose-400 border border-rose-500/20">
                1. ¿A qué preguntas responde?
              </span>
              <ul className="space-y-1.5 text-[11px] text-slate-400 leading-normal">
                <li className="flex items-start gap-1">
                  <span className="text-rose-400 font-bold shrink-0">•</span>
                  QA - ¿Qué pasa si la demanda de aceite o diésel sube solo un <strong>5%</strong> por rumores?
                </li>
                <li className="flex items-start gap-1">
                  <span className="text-rose-400 font-bold shrink-0">•</span>
                  QA - ¿La cuota de reparto de alimentos colisiona de forma caótica en la red?
                </li>
                <li className="flex items-start gap-1">
                  <span className="text-rose-400 font-bold shrink-0">•</span>
                  QA - ¿Qué región urbana de La Paz sufre más desabastecimiento?
                </li>
              </ul>
            </div>
            <div className="border-t border-slate-850 pt-2.5 mt-2">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Efectividad Científica</span>
              <p className="text-[10px] text-slate-300 font-bold">Calcula con precisión matricial del vector perturbado.</p>
            </div>
          </div>

          {/* Card 2: A qué me ayuda */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-850 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="inline-block p-1 px-2.5 rounded-md text-[9px] uppercase font-mono font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                2. ¿A qué me ayuda?
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed text-justify">
                Como gestor metropolitano, te ayuda a dimensionar si vale la pena invertir presupuesto en **desmantelar rumores mediante comunicación masiva**, o si debes diversificar rutas viales (diagonalizar el sistema de transporte) de modo que el abastecimiento sea independiente de focos calientes.
              </p>
            </div>
            <div className="border-t border-slate-850 pt-2.5 mt-2">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Decisiones Estratégicas</span>
              <p className="text-[10px] text-slate-300 font-bold">Identifica la necesidad crítica de depósitos locales de reserva.</p>
            </div>
          </div>

          {/* Card 3: Qué sabré con esto */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-850 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="inline-block p-1 px-2.5 rounded-md text-[9px] uppercase font-mono font-black bg-sky-500/10 text-sky-400 border border-sky-500/20">
                3. ¿Qué sabré gracias a esto?
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed text-justify">
                Sabrás numéricamente el **Número de Condición Real** de tu red y cómo se comportan los algoritmos ante un desvío mínimo. Sabrás diagnosticar si la solución clásica numérica de distribución es confiable o si el desvío se volverá tan errático que dejará surtidores en negativo (bloqueados e inoperantes).
              </p>
            </div>
            <div className="border-t border-slate-850 pt-2.5 mt-2">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Resultados Tangibles</span>
              <p className="text-[10px] text-slate-300 font-bold">Diferenciarás un sistema inestable de uno regulado.</p>
            </div>
          </div>
        </div>
      </div>

      {/* MATRIX RESULTS & COMPARATIVE TABLE (MOVED TO HIGH PRIORITY IN FLOW) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="tabla-comparativa-central-f">
        
        {/* Solutions Comparison Table & Bar Chart */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-rose-500 animate-pulse" />
                <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">
                  Tabla de Soluciones Comparativas: {baseDemands.label}
                </h3>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-950 p-1 px-2.5 rounded-lg border border-slate-850">
                Unidad: {baseDemands.unit}
              </span>
            </div>

            <div className="overflow-x-auto text-[11px] font-mono rounded-2xl border border-slate-850">
              <table className="w-full text-center border-collapse bg-slate-950/40">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-900/55 text-slate-400 text-[10px] uppercase">
                    <th className="p-3 text-left">Foco Urbano Paceño</th>
                    <th className="p-3">Demanda Base (b₀)</th>
                    <th className="p-3 text-rose-300 font-black">Demanda c/Rumor (b)</th>
                    <th className="p-3 text-sky-300">Asignación Normal (x)</th>
                    <th className="p-3 text-rose-450 text-rose-400 font-bold">Asignación Perturbada (x')</th>
                    <th className="p-3 text-amber-400 font-bold">Variación Neta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300">
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-rose-500">
                      📍 Zona Norte
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Abasto El Alto / Portada</span>
                    </td>
                    <td className="p-3">{baseDemands.norte.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-rose-300">{solutionData.bPerturbed[0].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-400 font-bold">{solutionData.xNormal[0].toFixed(1)}</td>
                    <td className="p-3 text-rose-400 font-black bg-rose-500/5">{solutionData.xPerturbed[0].toFixed(1)}</td>
                    <td className="p-3 text-rose-300 font-black text-xs">
                      +{auditAnswers.varX1.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-sky-500">
                      📍 Zona Centro
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Rodríguez / Miraflores</span>
                    </td>
                    <td className="p-3">{baseDemands.centro.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-slate-400">{solutionData.bPerturbed[1].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-400 font-bold">{solutionData.xNormal[1].toFixed(1)}</td>
                    <td className={`p-3 font-bold ${solutionData.xPerturbed[1] < 0 ? 'text-red-500 bg-red-500/5' : 'text-slate-300'}`}>
                      {solutionData.xPerturbed[1].toFixed(1)}
                    </td>
                    <td className={`p-3 text-xs font-black ${auditAnswers.varX2 < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {auditAnswers.varX2 >= 0 ? '+' : ''}{auditAnswers.varX2.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-emerald-500">
                      📍 Zona Sur
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Obrajes / Achumani</span>
                    </td>
                    <td className="p-3">{baseDemands.sur.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-slate-400">{solutionData.bPerturbed[2].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-400 font-bold">{solutionData.xNormal[2].toFixed(1)}</td>
                    <td className={`p-3 font-bold ${solutionData.xPerturbed[2] < 0 ? 'text-red-500 bg-red-500/5' : 'text-slate-300'}`}>
                      {solutionData.xPerturbed[2].toFixed(1)}
                    </td>
                    <td className={`p-3 text-xs font-black ${auditAnswers.varX3 < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {auditAnswers.varX3 >= 0 ? '+' : ''}{auditAnswers.varX3.toFixed(1)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Render Vector Bar-Graph Chart of Solutions EXACTLY BELOW TABLE */}
          <div className="h-[310px] mt-4">
            <CustomChart
              title={`Comparativa de Flujos Envíos: Planificación Normal vs Alteración (${matrices[matrixType].name})`}
              series={chartSeries}
              xLabel="Destinos: 1 (Zona Norte), 2 (Zona Centro), 3 (Zona Sur)"
              yLabel={`Cantidad Asignada a Distribuir (${baseDemands.unit})`}
              yMinVal={matrixType === 'ill' ? -80 : 0}
              yMaxVal={matrixType === 'ill' ? 320 : 180}
            />
          </div>
        </div>

        {/* Dynamic Interpretations in Real-Time */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-3 mb-2">
              <BookOpen className="w-5 h-5 text-rose-500 shrink-0" />
              <h2 className="text-xs font-black text-white uppercase tracking-widest leading-none">
                Respuestas del Auditor de Crisis YPFB
              </h2>
            </div>

            <div className="space-y-4 text-xs font-sans leading-relaxed text-slate-300 text-justify">
              {/* Question 1 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  1. ¿Qué pasa si la demanda aumenta solo un {perturbationPct}%?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q1}</p>
              </div>

              {/* Question 2 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  2. ¿La solución cambia poco o demasiado?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q2}</p>
              </div>

              {/* Question 3 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  3. ¿El sistema es estable o mal condicionado?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q3}</p>
              </div>

              {/* Question 4 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  4. ¿Cómo afecta el rumor al abastecimiento?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q4}</p>
              </div>

              {/* Question 5 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  5. ¿Qué zona o mercado se vuelve más vulnerable?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q5}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* METODOS SUGERIDOS AUDITORÍA INTERACTIVA PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden" id="metodos-sugeridos-auditoria">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-3 border-b border-slate-850 pb-4 mb-5">
          <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
            <Layers className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-100 uppercase tracking-widest">
              📐 Diagnóstico de Métodos Numéricos Sugeridos
            </h2>
            <p className="text-[11px] text-slate-400">
              Evaluación estructural del comportamiento matemático y sensibilidad ante el desinformático de reparto.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* Sistemas Lineales */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-3.5 hover:border-sky-500/30 transition flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1 px-2.5 rounded bg-sky-500/10 text-sky-400 font-mono text-[9px] font-black uppercase">Método 1</span>
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-sky-305 text-sky-300">Sistemas Lineales ($Ax = b$)</h3>
              </div>
              
              <p className="text-slate-400 text-[11.5px] leading-relaxed text-justify">
                Modelado para la distribución racional del suministro. Con la matriz de acoplamiento de rutas $A$ y la demanda del mercado $b$, resolvemos $Ax = b$ para obtener la distribución de camiones por zona ($x$).
              </p>

              <div className="bg-slate-900/40 p-3 rounded-xl space-y-1.5 border border-slate-900 font-mono text-[10.5px]">
                <span className="text-slate-500 block uppercase text-[8.5px]">Ecuación de Red:</span>
                <div className="text-center text-slate-200 bg-slate-900/60 p-1 rounded font-bold">
                  A · x = b
                </div>
                <div className="border-t border-slate-900 pt-2 mt-1 space-y-1">
                  <span className="text-slate-500 block uppercase text-[8.5px]">Solución x actual:</span>
                  <div className="text-slate-305 text-slate-300 text-[10px]">
                    <strong>x₁ (Norte):</strong> {solutionData.xNormal[0].toFixed(2)} {baseDemands.unit}
                  </div>
                  <div className="text-slate-305 text-slate-300 text-[10px]">
                    <strong>x₂ (Centro):</strong> {solutionData.xNormal[1].toFixed(2)} {baseDemands.unit}
                  </div>
                  <div className="text-slate-305 text-slate-300 text-[10px]">
                    <strong>x₃ (Sur):</strong> {solutionData.xNormal[2].toFixed(2)} {baseDemands.unit}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic leading-tight border-t border-slate-900 pt-2 mt-2">
              *Significado: Demuestra matemáticamente que un sistema de transporte altamente interconectado requiere soluciones ficticias extremas para lograr equilibrio.
            </p>
          </div>

          {/* Número de Condición */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-3.5 hover:border-violet-500/30 transition flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1 px-2.5 rounded bg-violet-500/10 text-violet-400 font-mono text-[9px] font-black uppercase">Método 2</span>
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-violet-350 text-violet-300">Número de Condición [κ(A)]</h3>
              </div>
              
              <p className="text-slate-400 text-[11.5px] leading-relaxed text-justify">
                Mide la extrema susceptibilidad de la red vial a amplificar pequeños desvíos de datos (como noticias falsas o acaparamiento local). Se define mediante las normas-infinito de la matriz $A$ y de su inversa $A^{-1}$.
              </p>

              <div className="bg-slate-900/40 p-3 rounded-xl space-y-1.5 border border-slate-900 font-mono text-[10.5px]">
                <span className="text-slate-500 block uppercase text-[8.5px]">Fórmula General:</span>
                <div className="text-center text-violet-300 bg-violet-500/5 p-1 rounded border border-violet-500/10 font-bold">
                  κ(A) = ||A||_∞ · ||A⁻¹||_∞
                </div>
                <div className="border-t border-slate-900 pt-2 mt-1 space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-500">||A||_∞:</span>
                    <span className="text-slate-300 font-bold">{matrixAnalysis.normA.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-500">||A⁻¹||_∞:</span>
                    <span className="text-slate-300 font-bold">{matrixAnalysis.normInvA.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-violet-350 text-violet-300 font-bold border-t border-slate-900 pt-1 mt-1 text-[11px]">
                    <span>Cálculo κ(A):</span>
                    <span>{matrixAnalysis.condNum.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[10px] italic leading-tight border-t border-slate-900 pt-2 mt-2">
              {matrixAnalysis.condNum > 100 
                ? '⚠️ Significado: SISTEMA MAL CONDICIONADO (κ > 100). Pequeños rumores colapsarán proporcionalmente el reparto.' 
                : '✓ Significado: SISTEMA ESTABLE (κ ≈ 1). Gran robustez ante histeria colectiva.'}
            </p>
          </div>

          {/* Perturbación de Datos */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-3.5 hover:border-emerald-500/30 transition flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1 px-2.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[9px] font-black uppercase">Método 3</span>
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-emerald-355 text-emerald-300">Perturbación de Datos (Δb, Δx)</h3>
              </div>
              
              <p className="text-slate-400 text-[11.5px] leading-relaxed text-justify">
                Evalúa experimentalmente cómo una alteración de opinión del <strong>+{perturbationPct.toFixed(1)}%</strong> inyectada en la encuesta de la Zona Norte ($b_1 + \delta b_1$) altera la asignación final programada global ($x + \delta x$).
              </p>

              <div className="bg-slate-900/40 p-3 rounded-xl space-y-1.5 border border-slate-900 font-mono text-[10.5px]">
                <span className="text-slate-500 block uppercase text-[8.5px]">Teorema General:</span>
                <div className="text-center text-slate-200 bg-slate-900/60 p-1 rounded font-semibold text-[9.5px]">
                  ||δx||/||x|| ≤ κ(A) · (||δb||/||b||)
                </div>
                <div className="border-t border-slate-900 pt-2 mt-1 space-y-1 text-[10px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Error Entrada (Δb):</span>
                    <span className="text-rose-455 text-rose-400 font-bold">+{perturbationPct.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Error Salida Máx (Δx):</span>
                    <span className="text-rose-455 text-rose-400 font-bold">{auditAnswers.maxVar.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900 pt-1 mt-1 font-bold text-amber-400 text-[11px]">
                    <span>Amplificación:</span>
                    <span>{(auditAnswers.maxVar / (perturbationPct || 1)).toFixed(2)}x</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic leading-tight border-t border-slate-900 pt-2 mt-2">
              *Significado: Un ínfimo rumor altera catastróficamente las asignaciones, secando centros de logística de La Paz.
            </p>
          </div>
        </div>
      </div>

      {/* CONTROL & INTERACTIVE SETTINGS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Col 1: Selector de Redes y Métodos */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-2.5">
            <Settings className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">Configuración de Ruta Vial</h3>
          </div>

          <div className="space-y-4 text-xs">
            {/* 1. Matrix selection */}
            <div>
              <label className="text-slate-300 font-bold block mb-1.5">Acoplamiento Estructural (Matriz A):</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMatrixType('ill')}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    matrixType === 'ill' 
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-300 font-bold' 
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-950/50'
                  }`}
                >
                  <span className="block text-[10px] uppercase font-black">Mal Condicionado</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">La Paz Acoplada (κ ≈ 336.9)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMatrixType('well')}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    matrixType === 'well' 
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold' 
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-950/50'
                  }`}
                >
                  <span className="block text-[10px] uppercase font-black">Bien Condicionado</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Rutas Estables (κ ≈ 1.2)</span>
                </button>
              </div>
            </div>

            {/* 2. Commodity Choice */}
            <div>
              <label className="text-slate-300 font-bold block mb-1.5">Bien de Consumo Analizado:</label>
              <div className="space-y-1.5">
                {[
                  { key: 'fuel', icon: Fuel, label: 'Carburantes YPFB (Senkata)', desc: 'Gasolina especial y diésel, suministro a surtidores' },
                  { key: 'oil', icon: Database, label: 'Aceite EMAPA Básicos', desc: 'Suministro alimenticio, empaques mínimos' },
                  { key: 'potato', icon: Activity, label: 'Papa de Rodríguez / Garita', desc: 'Canasta básica de abasto del mercado municipal' }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setCommodity(item.key as any)}
                      className={`w-full p-2 rounded-xl border flex items-center gap-2.5 transition text-left ${
                        commodity === item.key 
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 font-bold' 
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900/60'
                      }`}
                    >
                      <div className={`p-1 rounded bg-slate-900 ${commodity === item.key ? 'text-sky-400' : 'text-slate-500'}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-[10px] block font-black leading-tight">{item.label}</span>
                        <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">{item.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Solver Method */}
            <div>
              <label className="text-slate-300 font-bold block mb-1.5">Algoritmo Numérico Solver:</label>
              <select
                value={solverMethod}
                onChange={(e) => setSolverMethod(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-805 border-slate-800 rounded-lg p-2 font-mono text-[10.5px] text-slate-300 focus:outline-none focus:border-rose-500"
              >
                <option value="lu">Método Directo Cofactor / LU (Resolución Exacta)</option>
                <option value="gs">Método de Gauss-Seidel (Iterativo Matricial)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Col 2: Selector de Rumores y Perturbación con los 6 Botones Solicitados */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-2.5">
            <Shuffle className="w-4 h-4 text-rose-450 text-rose-450 text-rose-450 text-rose-400 animate-pulse" />
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">Magnitud de Desinformación</h3>
          </div>

          <div className="space-y-3.5 text-xs">
            
            {/* CORE CRITICAL PRESETS (ALL 6 PRESETS REQUESTED BY USER) */}
            <div>
              <span className="text-[10px] text-slate-400 block font-bold mb-1.5 uppercase font-mono tracking-wider">
                Simulador de Criterios (Escenarios de Crisis)
              </span>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[
                  { id: 'bajo', label: 'Rumor bajo', val: 1.15, pert: 3.0, desc: 'Especulación leve, Norte +3%', color: 'border-yellow-501 border-yellow-550 border-yellow-500/30 hover:border-yellow-500 text-yellow-300' },
                  { id: 'medio', label: 'Rumor medio', val: 1.45, pert: 6.0, desc: 'Especulación moderada, Norte +6%', color: 'border-orange-501 border-orange-550 border-orange-500/30 hover:border-orange-500 text-orange-400' },
                  { id: 'alto', label: 'Rumor alto', val: 1.70, pert: 9.0, desc: 'Incertidumbre masiva, Norte +9%', color: 'border-rose-501 border-rose-550 border-rose-500/30 hover:border-rose-500 text-rose-400 font-extrabold' },
                  { id: 'panico', label: 'Pánico de compra', val: 2.00, pert: 12.0, desc: 'Colas en mercados, Norte +12%', color: 'border-red-600 border-red-650/30 hover:border-red-550 text-red-400 font-black shrink-0' },
                  { id: 'reduccion', label: 'Reducción de stock', val: 1.30, pert: 10.0, desc: 'Retención de silos, Norte +10%', color: 'border-indigo-500 border-indigo-500/30 hover:border-indigo-500 text-indigo-400 shrink-0' },
                  { id: 'aumento', label: 'Aumento artificial', val: 1.90, pert: 15.0, desc: 'Demanda ficticia, Norte +15%', color: 'border-sky-500 border-sky-500/30 hover:border-sky-500 text-sky-400 font-extrabold shrink-0' }
                ].map((preset) => {
                  const isActive = Math.abs(rumorFactor - preset.val) < 0.01 && Math.abs(perturbationPct - preset.pert) < 0.01 && extraPerturbation;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setRumorFactor(preset.val);
                        setExtraPerturbation(true);
                        setPerturbationPct(preset.pert);
                      }}
                      className={`p-2 rounded-xl border text-[10px] text-left transition relative flex flex-col justify-between h-14 ${
                        isActive 
                          ? 'bg-rose-500/15 border-rose-500 text-rose-300 font-semibold shadow-lg' 
                          : 'bg-slate-950 text-slate-400 ' + preset.color
                      }`}
                    >
                      <div className="flex items-center justify-between w-full font-mono">
                        <span className="font-bold leading-none">{preset.label}</span>
                        {isActive && <span className="text-[7.5px] bg-rose-500/20 text-rose-305 text-rose-300 px-1 py-0.2 rounded font-mono">ON</span>}
                      </div>
                      <span className="text-[8px] text-slate-500 leading-tight mt-1 truncate w-full font-sans">{preset.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slide Multiplicador por Rumor base */}
            <div className="border-t border-slate-850 pt-2">
              <label className="text-slate-300 font-bold flex justify-between mb-1.5">
                <span>Multiplicador de Rumor Social (r):</span>
                <span className="font-mono text-rose-400 font-extrabold">{rumorFactor.toFixed(2)}x</span>
              </label>

              <input
                type="range"
                min="1.0"
                max="2.0"
                step="0.05"
                value={rumorFactor}
                onChange={(e) => setRumorFactor(parseFloat(e.target.value))}
                className="w-full accent-rose-500 pointer-events-auto h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[8.5px] text-slate-500 block mt-1">
                Aumenta directamente el vector de demanda base. El pánico genera compras anticipadas duplicando el consumo aparente.
              </span>
            </div>

            {/* Checkbox de perturbación extra */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10.5px] text-slate-350 font-bold flex items-center gap-1.5">
                  <PlusCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  Perturbación Adicional de Rumor
                </label>
                <input
                  type="checkbox"
                  checked={extraPerturbation}
                  onChange={(e) => setExtraPerturbation(e.target.checked)}
                  className="w-3.5 h-3.5 accent-rose-500 rounded cursor-pointer"
                />
              </div>

              {extraPerturbation && (
                <div className="pt-1.5 border-t border-slate-900">
                  <div className="flex justify-between text-[9px] text-slate-400 mb-1">
                    <span>Sobrecarga en Zona Norte (+Δb)</span>
                    <span className="text-white font-mono font-black">+{perturbationPct.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="0.5"
                    value={perturbationPct}
                    onChange={(e) => setPerturbationPct(parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1 cursor-pointer"
                  />
                  <span className="text-[8.5px] text-slate-500 block leading-tight mt-1">
                    Simula el sutil 5% que exige la rúbrica investigativa. Compara cómo este leve error estresa la cuota final de transporte.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Col 3: Visualización Matriz y Diagnóstico */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-3 font-mono">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2.5 mb-2.5">
              <Database className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-black text-slate-200 uppercase tracking-tight">Ecoeficientes Estructurales (A)</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850 space-y-1.5 text-center text-xs relative overflow-hidden">
              <div className="text-[10px] text-slate-500 text-left border-b border-slate-900 pb-1 mb-1 font-sans">
                Matriz de Redistribución (3x3):
              </div>
              {activeA.map((row, rIdx) => (
                <div key={rIdx} className="flex justify-center gap-4 text-slate-300">
                  {row.map((val, cIdx) => (
                    <span 
                      key={cIdx} 
                      className={`w-12 inline-block font-mono font-bold py-1 rounded ${
                        rIdx === cIdx ? 'bg-slate-900 text-rose-300' : 'text-slate-500'
                      }`}
                    >
                      {val.toFixed(2)}
                    </span>
                  ))}
                </div>
              ))}
              <div className="absolute top-1 right-2 p-1 text-[9px] font-sans font-extrabold bg-rose-500/10 text-rose-450 border border-rose-500/10 rounded uppercase">
                {matrixType === 'ill' ? 'Mal Condicionado' : 'Estable'}
              </div>
            </div>

            <p className="text-[9.5px] font-sans text-slate-400 leading-normal mt-2.5 text-justify">
              <strong>Estructura:</strong> {matrices[matrixType].description}
            </p>
          </div>

          <div className="border-t border-slate-850 pt-2.5 space-y-1.5 font-sans">
            <span className="text-[10px] text-slate-500 block font-mono uppercase">Auditoría Numérica</span>
            <div className="flex justify-between bg-slate-950 p-2 rounded-lg border border-slate-900 text-xs">
              <span className="text-slate-400">Det(A):</span>
              <span className="font-mono text-slate-200">{matrixAnalysis.det.toFixed(6)}</span>
            </div>
            <div className={`flex justify-between p-2 rounded-lg border text-xs ${matrixType === 'ill' ? 'bg-rose-950/20 border-rose-900/30 text-rose-400' : 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400'}`}>
              <span className="font-bold">Número de Condición (κ):</span>
              <span className="font-mono font-black text-sm">{matrixAnalysis.condNum.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* DIBUJOS ADAPTATIVOS PARA VER MÁS INTERACTIVAMENTE LA SITUACIÓN */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5" id="diseno-situacion-vial">
        <div>
          <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-5 h-5 text-rose-500 animate-pulse" />
            📉 Representación Visual del Caos Vial y Percepción Social (La Paz)
          </h2>
          <p className="text-xs text-slate-400">
            Ajustes geométricos interactivos. Observa cómo cambia la infraestructura social según el nivel de compras por pánico simulado.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Widget 1: Termómetro de Pánico en Mercados Paceños */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between items-center relative overflow-hidden min-h-[290px]">
            <span className="absolute top-2 left-3 text-[9px] font-mono font-black uppercase text-slate-500">
              Percepción Social de Desabastecimiento
            </span>

            {/* Simulated thermometric glass representation */}
            <div className="flex items-center gap-4 mt-8 w-full justify-center">
              <div className="relative w-12 h-36 bg-slate-900 rounded-full border-4 border-slate-800 flex flex-col items-center justify-end pb-3 shadow-2xl shrink-0">
                
                {/* Mercury narrow tube */}
                <div className="absolute top-4 bottom-10 w-3 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  {/* Glowing fill based on rumor factor (runs from 1.0 to 2.0x) */}
                  <div 
                    className="absolute bottom-0 w-full bg-gradient-to-t from-red-600 via-orange-500 to-amber-400 transition-all duration-700"
                    style={{ height: `${((rumorFactor - 1.0) / 1.0) * 100}%` }}
                  />
                </div>

                {/* Mercury bulb base container with fire node inside */}
                <div className="w-8 h-8 rounded-full bg-red-600 border border-slate-750 flex items-center justify-center text-xs shadow-lg relative z-10 font-bold">
                  🔥
                </div>
              </div>

              {/* Dynamic status labels of panic levels */}
              <div className="flex flex-col justify-between h-32 font-mono text-[9px] py-1 text-slate-400">
                <div className={`p-1 rounded flex items-center gap-1 ${rumorFactor >= 2.0 ? 'bg-red-500/10 text-red-400 font-bold border border-red-500/10' : ''}`}>
                  <span>🔴 2.00x Pánico General</span>
                </div>
                <div className={`p-1 rounded flex items-center gap-1 ${rumorFactor >= 1.5 && rumorFactor < 2.0 ? 'bg-orange-500/10 text-orange-400 font-bold border border-orange-500/10' : ''}`}>
                  <span>🟠 1.50x Rumor Medio</span>
                </div>
                <div className={`p-1 rounded flex items-center gap-1 ${rumorFactor > 1.0 && rumorFactor < 1.5 ? 'bg-yellow-500/10 text-yellow-400 font-bold border border-yellow-500/10' : ''}`}>
                  <span>🟡 1.25x Rumor Bajo</span>
                </div>
                <div className={`p-1 rounded flex items-center gap-1 ${rumorFactor <= 1.01 ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/10' : ''}`}>
                  <span>🟢 1.00x Calma Real</span>
                </div>
              </div>
            </div>

            {/* Visual description footer */}
            <div className="w-full bg-slate-900 border border-slate-800 p-2 text-center rounded-xl text-[10.5px]">
              <span className="text-slate-400 block font-bold font-mono">ESTADO COLECTIVO:</span>
              <span className="font-sans font-black text-rose-300">
                {rumorFactor >= 1.75 ? '⚠️ ESTALLIDO Y COMPRAS IMPULSIVAS' : 
                 rumorFactor >= 1.4 ? '⚡ ESPECULACIÓN EN MERCADO RODRÍGUEZ' : 
                 rumorFactor >= 1.1 ? '🔍 INQUIETUD GENERALIZADA' : 
                 '✓ ABSOLUTA CALMA EN SURTIDORES'}
              </span>
            </div>
          </div>

          {/* Widget 2: Flota de Camiones Logistics Suministro por Zona */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between relative overflow-hidden min-h-[300px]" id="estado-camiones-distribucion">
            <span className="absolute top-2 left-3 text-[9px] font-mono font-black uppercase text-slate-500">
              Vulnerabilidad de Desvío Logístico
            </span>
            
            <div className="space-y-4 my-auto pt-6">
              {[
                { zone: 'Norte (Origen Rumor)', res: solutionData.xPerturbed[0], norm: solutionData.xNormal[0], color: 'text-rose-400', border: 'border-rose-500/20' },
                { zone: 'Centro (Afectado)', res: solutionData.xPerturbed[1], norm: solutionData.xNormal[1], color: 'text-sky-400', border: 'border-sky-500/20' },
                { zone: 'Sur (Más Crítico)', res: solutionData.xPerturbed[2], norm: solutionData.xNormal[2], color: 'text-emerald-400', border: 'border-emerald-500/20' }
              ].map((truck, idx) => {
                const diff = truck.res - truck.norm;
                const isNegative = truck.res < 0;
                const hasDrawnZeroValue = truck.res === 0 || isNaN(truck.res);
                
                return (
                  <div key={idx} className="bg-slate-900 p-2 border border-slate-800 rounded-xl space-y-1 text-[11px]">
                    <div className="flex justify-between font-mono font-bold text-slate-300">
                      <span>🚛 Destino: Zona {truck.zone}</span>
                      <span className={`${isNegative ? 'text-rose-400' : 'text-slate-400'}`}>
                        {truck.res.toFixed(1)} {baseDemands.unit}
                      </span>
                    </div>

                    {/* Progress bar representing Supply amount relative to Normal */}
                    <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden relative">
                      <div 
                        className={`h-full transition-all duration-700 ${
                          isNegative ? 'bg-red-600 animate-pulse' : 
                          diff > 10 ? 'bg-orange-500' : 
                          'bg-emerald-500'
                        }`} 
                        style={{ width: `${Math.max(5, Math.min(100, (truck.res / Math.max(1, truck.norm)) * 100))}%` }} 
                      />
                    </div>

                    <div className="flex justify-between items-center text-[9.5px] font-mono text-slate-400">
                      <span>Normal: {truck.norm.toFixed(1)} {baseDemands.unit}</span>
                      {isNegative ? (
                        <span className="text-red-400 font-extrabold flex items-center gap-1">
                          💀 COLAPSO TOTAL (NULO)
                        </span>
                      ) : (
                        <span className={diff >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)} {baseDemands.unit}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-900 p-2 text-center rounded-xl text-[9px] text-slate-400 leading-tight">
              🚙 <strong>Nota Vial:</strong> En sistemas mal condicionados, el camión desvía de golpe su destino debido a la interconexión extrema de las rutas.
            </div>
          </div>

          {/* Widget 3: Balanza de Acopio / YPFB Senkata */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between items-center relative overflow-hidden min-h-[290px]">
            <span className="absolute top-2 left-3 text-[9px] font-mono font-black uppercase text-slate-500">
              Estabilidad Estructural del Sistema
            </span>

            {/* Circular Gauge displaying stability score */}
            <div className="relative w-32 h-32 flex flex-col items-center justify-center mt-6">
              
              {/* Semicircular dials */}
              <div className="w-28 h-14 rounded-t-full border-4 border-b-0 border-slate-800 relative overflow-hidden bg-gradient-to-t from-slate-900 to-slate-950">
                {/* Needle rotating based on matrix condition number */}
                {/* Well-conditioned makes the needle point Green, Ill-conditioned points extreme Red */}
                <div 
                  className={`absolute bottom-0 left-1/2 -ml-0.5 w-1 h-10 origin-bottom transition-transform duration-1000 ${
                    matrixType === 'well' ? 'bg-emerald-400' : 'bg-rose-500 animate-[pulse_1s_infinite]'
                  }`}
                  style={{ transform: `rotate(${matrixType === 'well' ? '-45deg' : '65deg'})` }}
                />
              </div>

              {/* Core central knob */}
              <div className="w-5 h-2.5 bg-slate-705 rounded-t-full bg-slate-600 -mt-0.5 relative z-10" />

              {/* Labels overlay */}
              <div className="flex justify-between w-28 text-[8px] font-mono font-black text-slate-500 mt-1">
                <span className="text-emerald-500">ESTABLE (OK)</span>
                <span className="text-rose-500">CRÍTICO (ALERTA)</span>
              </div>

              <div className="text-center mt-2.5">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Clase Estructural</span>
                <span className={`text-[11px] font-black uppercase ${matrixType === 'well' ? 'text-emerald-400' : 'text-rose-400 font-extrabold'}`}>
                  {matrixType === 'well' ? '✓ Estable Independiente' : '🚨 Mal Condicionado'}
                </span>
              </div>
            </div>

            {/* Explanation box */}
            <div className="w-full bg-slate-900 p-2.5 rounded-xl text-[10px] text-justify leading-normal border border-slate-800 text-slate-400">
              <strong>Diagnóstico:</strong> El sistema {matrixType === 'ill' ? 'es sumamente frágil. Pequeños errores en las encuestas de demanda del Rodríguez desestabilizan las cuotas' : 'es óptimo. El acaparamiento local no genera estallidos en los silos cooperativos de Villa Fátima.'}
            </div>
          </div>
        </div>
      </div>

      {/* MATRIX RESULTS & COMPARATIVE TABLE */}
      <div className="hidden grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Solutions Comparison Table & Bar Chart */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-rose-500 animate-pulse" />
                <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">
                  Tabla de Soluciones Comparativas: {baseDemands.label}
                </h3>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-950 p-1 px-2.5 rounded-lg border border-slate-850">
                Unidad: {baseDemands.unit}
              </span>
            </div>

            <div className="overflow-x-auto text-[11px] font-mono rounded-2xl border border-slate-850">
              <table className="w-full text-center border-collapse bg-slate-950/40">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-900/55 text-slate-400 text-[10px] uppercase">
                    <th className="p-3 text-left">Foco Urbano Paceño</th>
                    <th className="p-3">Demanda Base (b₀)</th>
                    <th className="p-3 text-rose-300 font-black">Demanda c/Rumor (b)</th>
                    <th className="p-3 text-sky-300">Asignación Normal (x)</th>
                    <th className="p-3 text-rose-450 text-rose-400 font-bold">Asignación Perturbada (x')</th>
                    <th className="p-3 text-amber-400 font-bold">Variación Neta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300">
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-rose-505 border-rose-500">
                      📍 Zona Norte
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Abasto El Alto / Portada</span>
                    </td>
                    <td className="p-3">{baseDemands.norte.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-rose-300">{solutionData.bPerturbed[0].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-305 text-sky-400 font-bold">{solutionData.xNormal[0].toFixed(1)}</td>
                    <td className="p-3 text-rose-400 font-black bg-rose-500/5">{solutionData.xPerturbed[0].toFixed(1)}</td>
                    <td className="p-3 text-rose-300 font-black text-xs">
                      +{auditAnswers.varX1.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-sky-505 border-sky-500">
                      📍 Zona Centro
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Rodríguez / Miraflores</span>
                    </td>
                    <td className="p-3">{baseDemands.centro.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-slate-400">{solutionData.bPerturbed[1].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-305 text-sky-400 font-bold">{solutionData.xNormal[1].toFixed(1)}</td>
                    <td className={`p-3 font-bold ${solutionData.xPerturbed[1] < 0 ? 'text-red-500 bg-red-500/5' : 'text-slate-305 text-slate-300'}`}>
                      {solutionData.xPerturbed[1].toFixed(1)}
                    </td>
                    <td className={`p-3 text-xs font-black ${auditAnswers.varX2 < 0 ? 'text-red-400' : 'text-emerald-450 text-emerald-400'}`}>
                      {auditAnswers.varX2 >= 0 ? '+' : ''}{auditAnswers.varX2.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-black text-slate-100 text-left border-l-2 border-emerald-505 border-emerald-500">
                      📍 Zona Sur
                      <span className="block text-[8px] font-normal text-slate-500 mt-0.5 font-sans">Obrajes / Achumani</span>
                    </td>
                    <td className="p-3">{baseDemands.sur.toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-slate-400">{solutionData.bPerturbed[2].toFixed(1)} {baseDemands.unit}</td>
                    <td className="p-3 text-sky-305 text-sky-400 font-bold">{solutionData.xNormal[2].toFixed(1)}</td>
                    <td className={`p-3 font-bold ${solutionData.xPerturbed[2] < 0 ? 'text-red-500 bg-red-500/5' : 'text-slate-305 text-slate-300'}`}>
                      {solutionData.xPerturbed[2].toFixed(1)}
                    </td>
                    <td className={`p-3 text-xs font-black ${auditAnswers.varX3 < 0 ? 'text-red-400' : 'text-emerald-450 text-emerald-400'}`}>
                      {auditAnswers.varX3 >= 0 ? '+' : ''}{auditAnswers.varX3.toFixed(1)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Render Vector Bar-Graph Chart of Solutions */}
          <div className="h-[230px] mt-4">
            <CustomChart
              title={`Comparativa de Flujos Envíos: Planificación Normal vs Alteración (${matrices[matrixType].name})`}
              series={chartSeries}
              xLabel="Destinos: 1 (Zona Norte), 2 (Zona Centro), 3 (Zona Sur)"
              yLabel={`Cantidad Asignada a Distribuir (${baseDemands.unit})`}
              yMinVal={matrixType === 'ill' ? -80 : 0}
              yMaxVal={matrixType === 'ill' ? 320 : 180}
            />
          </div>
        </div>

        {/* Dynamic Interpretations in Real-Time (RÚBRICA DE RESPUESTAS A CUESTIONES EXIGIDAS) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-3 mb-2">
              <BookOpen className="w-5 h-5 text-rose-500 shrink-0" />
              <h2 className="text-xs font-black text-white uppercase tracking-widest">
                Respuestas del Auditor de Crisis YPFB
              </h2>
            </div>

            <div className="space-y-4 text-xs font-sans leading-relaxed text-slate-300 text-justify">
              {/* Question 1 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  1. ¿Qué pasa si la demanda aumenta solo un {perturbationPct}%?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q1}</p>
              </div>

              {/* Question 2 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  2. ¿La solución cambia poco o demasiado?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q2}</p>
              </div>

              {/* Question 3 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  3. ¿El sistema es estable o mal condicionado?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q3}</p>
              </div>

              {/* Question 4 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  4. ¿Cómo afecta el rumor al abastecimiento?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q4}</p>
              </div>

              {/* Question 5 */}
              <div>
                <p className="font-black text-rose-300 mb-1 border-l-2 border-rose-500 pl-2 uppercase font-mono text-[10px]">
                  5. ¿Qué zona o mercado se vuelve más vulnerable?
                </p>
                <p className="text-slate-400 text-[11px] leading-normal">{auditAnswers.q5}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ITERATION CONVERGENCE TABLE PANEL (Syllabus Requirement) */}
      {solverMethod === 'gs' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="tabla-iteracion-modulo">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-850 pb-4 mb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
                <RefreshCw className="w-5 h-5 text-sky-400 animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-100 uppercase tracking-widest">
                  🔄 Tabla de Iteraciones del Método Iterativo (Gauss-Seidel) Logístico
                </h3>
                <p className="text-[10px] text-slate-400">
                  Inspección académica del residual paso a paso para {baseDemands.label}.
                </p>
              </div>
            </div>
            
            <div className="font-mono text-[9px] uppercase font-bold text-sky-305 text-sky-300 bg-sky-500/10 px-3 py-1 rounded-md border border-sky-500/10">
              Criterio de Tolerancia: Residuo → 1e-6
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Iterations Grid Table */}
            <div className="lg:col-span-8 overflow-x-auto text-[10.5px] font-mono rounded-2xl border border-slate-850">
              <table className="w-full text-center border-collapse bg-slate-950">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-900/40 text-slate-400 text-[9px] uppercase">
                    <th className="p-2.5">Iteración (k)</th>
                    <th className="p-2.5">Envío Norte (x₁)</th>
                    <th className="p-2.5">Envío Centro (x₂)</th>
                    <th className="p-2.5">Envío Sur (x₃)</th>
                    <th className="p-2.5 text-sky-300">Norma del Residual ||b - Ax||₂</th>
                    <th className="p-2.5">Estado Operacional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {gaussSeidelSteps.map((row) => {
                    const isDiverging = row.residual > gaussSeidelSteps[0].residual && matrixType === 'ill';
                    return (
                      <tr key={row.iteration} className="hover:bg-slate-900/30">
                        <td className="p-2.5 font-bold text-slate-100">{row.iteration}</td>
                        <td className="p-2.5">{row.x0.toFixed(3)}</td>
                        <td className="p-2.5">{row.x1.toFixed(3)}</td>
                        <td className="p-2.5">{row.x2.toFixed(3)}</td>
                        <td className="p-2.5 text-sky-300 font-bold">{row.residual.toFixed(5)}</td>
                        <td className="p-2.5 font-sans">
                          {isDiverging ? (
                            <span className="text-rose-400 font-bold bg-rose-500/10 p-1 rounded border border-rose-500/10 text-[9px] block">
                              ⚠️ DIVERGE (Mal Condicionado)
                            </span>
                          ) : (
                            <span className="text-emerald-400 font-bold bg-emerald-500/10 p-1 rounded border border-emerald-500/10 text-[9px] block">
                              ✓ Convergencia Estable
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Explanatory Text Box of Iteration Limits in Ill-Conditioned Systems */}
            <div className="lg:col-span-4 bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3 leading-relaxed text-xs">
              <h4 className="font-black text-slate-200 uppercase tracking-wider text-[10px] border-b border-slate-850 pb-1 flex items-center gap-1.5 font-sans">
                <Info className="w-4 h-4 text-sky-400" />
                ¿Qué Demuestra esta Convergencia?
              </h4>
              <p className="text-slate-400 text-[11px] text-justify">
                El método iterativo de <strong>Gauss-Seidel</strong> busca la solución actualizando repetidamente las estimaciones. 
              </p>
              <div className="space-y-2 text-[10.5px] border-l-2 border-sky-505 border-sky-500 pl-2">
                <span className="text-sky-305 text-sky-300 font-bold block font-sans">Caso de Surtidores Normalizados:</span>
                En el sistema **Bien Condicionado**, verás que la norma del residual cae exponencialmente a cero, alcanzando estabilidad en 3 pasos.
              </div>
              <div className="space-y-2 text-[10.5px] border-l-2 border-rose-505 border-rose-500 pl-2">
                <span className="text-rose-355 text-rose-300 font-bold block font-sans">Caso de Cerco Vial Terrestre:</span>
                En el sistema **Mal Condicionado**, los residuales se estancan o divergen. Esto demuestra académicamente que cuando los caminos o ductos están altamente acoplados, los algoritmos numéricos descentralizados clásicos fallan por oscilaciones, forzando a la ANH / EMAPA a aplicar métodos de regularización coercitivos (como Tikhonov).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED INTERPRETATIVE CONCLUSION */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-semibold tracking-tight text-white uppercase flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-rose-450 text-rose-400" />
          Conclusión Ejecutiva del Escenario F: Mitigación de Desinformación en Crisis
        </h3>
        
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed text-justify">
          El análisis matemático de este módulo demuestra de forma rigurosa que en situaciones de <strong>aislamiento vial persistente</strong> (+30 días en La Paz), la estructura de distribución se torna hipersensible a variaciones ligeras de opinión social. El pánico de compra no es meramente un problema psicológico; es un estresor que, al alimentar un sistema con un número de condición críticamente elevado ($\kappa \approx 336.9$), desencadena reajustes desastrosos en las cuotas de abastecimiento.
        </p>

        <p className="text-xs md:text-sm text-slate-350 leading-relaxed text-justify">
          Para garantizar la resiliencia en mercados como el Rodríguez, Villa Fátima o la red de garrafas de Senkata, el Gobierno Autónomo Municipal de La Paz y el Ejecutivo Nacional deben implementar dos medidas sugeridas por el modelo lineal:
        </p>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <li className="bg-slate-950 p-3.5 rounded-xl border border-slate-850">
            <span className="text-rose-400 font-black uppercase font-mono block mb-1">A. Reducir la Amplificación del Rumor</span>
            Establecer sistemas de información unificada oficial descentralizada para aplastar de raíz las noticias falsas y evitar que el factor de rumor exceda el umbral de pánico ($r \ge 1.5x$).
          </li>
          <li className="bg-slate-950 p-3.5 rounded-xl border border-slate-850">
            <span className="text-emerald-400 font-black uppercase font-mono block mb-1">B. Diagonalizar Estructuralmente la Red (κ → 1)</span>
            Fortalecer depósitos locales autónomos en cada una de las tres macro-regiones urbanas (Norte, Centro, Sur), desvinculando sus rutas logísticas para que una crisis en la Portada no afecte el reabastecimiento en Obrajes.
          </li>
        </ul>
      </div>
    </div>
  );
}
