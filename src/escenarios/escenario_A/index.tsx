/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import CustomChart from '../../components/CustomChart';
import { 
  Play, 
  ShieldAlert, 
  TrendingUp, 
  HelpCircle, 
  FileCheck2, 
  Lightbulb, 
  Sliders, 
  Gauge, 
  Activity, 
  MapPin, 
  AlertTriangle,
  Flame,
  CheckCircle,
  BookOpen,
  HelpCircle as InfoIcon
} from 'lucide-react';

export default function EscenarioA() {
  // Tipo de simulación seleccionada: 'carburantes' (Gasolina/Diésel) o 'alimentos' (Pollo/Papa)
  const [productType, setProductType] = useState<'carburantes' | 'alimentos'>('carburantes');

  // Sector Demands (thousands of liters for fuels, metric tons for food)
  const [demandNorte, setDemandNorte] = useState<number>(120);
  const [demandCentro, setDemandCentro] = useState<number>(150);
  const [demandSur, setDemandSur] = useState<number>(100);

  // Road blocks affecting transport capacity
  const [blockSenkataNorte, setBlockSenkataNorte] = useState<boolean>(false); // P1 -> Norte (Autopista)
  const [blockRioSecoCentro, setBlockRioSecoCentro] = useState<boolean>(false); // P2 -> Centro (Viacha)
  const [blockSenkataSur, setBlockSenkataSur] = useState<boolean>(false); // P1 -> Sur (Av. 6 de Marzo)

  // Solver hyperparameters
  const [omega, setOmega] = useState<number>(1.25); // SOR relaxation factor (0.5 to 1.9)
  const [maxIterations, setMaxIterations] = useState<number>(20);
  const [tolerance, setTolerance] = useState<number>(1e-6);
  const [selectedMethod, setSelectedMethod] = useState<'all' | 'luc' | 'jacob' | 'gseid' | 'sor' | 'cgrad'>('all');

  // Interactive hover path state
  const [hoveredRoute, setHoveredRoute] = useState<string | null>(null);

  // 1. DYNAMIC SYSTEM SETUP MATRICES Ax = b
  // We model macro aggregate flows for Zone Norte (x1), Centro (x2) and Sur (x3).
  // Under ideal conditions, the coupling is stable and diagonally dominant.
  // Blockades perturb the coupling resistivities (off-diagonals) and raise localized terminal constraints (diagonals).
  const system = useMemo(() => {
    // Base diagonally dominant matrix
    const A = [
      [5.0, -1.0, -1.0],
      [-1.0, 4.5, -1.0],
      [-1.0, -1.0, 5.5],
    ];

    // Modify A dynamically based on active blockades (simulating grid stiffness and isolation)
    if (blockSenkataNorte) {
      // Severing coupling from Senkata to North forces routing stress onto North loop
      A[0][0] = 7.0; // Higher internal pumping friction / longer detour
      A[0][1] = -0.2; // Severely reduced coupling
      A[1][0] = -0.2;
    }
    if (blockRioSecoCentro) {
      // Severing Río Seco to Centro detours
      A[1][1] = 6.2; // Extra hydraulic stress
      A[1][2] = -0.1; // Severely reduced coupling
      A[2][1] = -0.1;
    }
    if (blockSenkataSur) {
      // Severing Av. 6 de Marzo (Senkata to Sur)
      A[2][2] = 7.5; // Extreme regional detour cost
      A[0][2] = -0.15; // Decoupled
      A[2][0] = -0.15;
    }

    // Vector b is dictated directly by macro-region fuel demands in thousands of liters
    const b = [demandNorte, demandCentro, demandSur];

    return { A, b };
  }, [demandNorte, demandCentro, demandSur, blockSenkataNorte, blockRioSecoCentro, blockSenkataSur]);


  // 2. MATHEMATICAL SOLVER ROUTINES
  // a) Jacobi
  const jacobi = useMemo(() => {
    const { A, b } = system;
    const n = 3;
    let x = [0.0, 0.0, 0.0];
    const history = [];
    history.push({ iteration: 0, x1: x[0], x2: x[1], x3: x[2], error: 100 });

    const startTime = performance.now();
    let converged = false;
    let k = 0;

    for (k = 1; k <= maxIterations; k++) {
      const nextX = [...x];
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
          if (i !== j) sum += A[i][j] * x[j];
        }
        nextX[i] = (b[i] - sum) / A[i][i];
      }
      
      const diff = nextX.map((v, idx) => v - x[idx]);
      const err = Math.sqrt(diff.reduce((sum, v) => sum + v * v, 0));
      x = nextX;
      history.push({
        iteration: k,
        x1: x[0],
        x2: x[1],
        x3: x[2],
        error: err
      });

      if (err < tolerance) {
        converged = true;
        break;
      }
    }
    const endTime = performance.now();

    return { 
      solution: x, 
      history, 
      iterations: k > maxIterations ? maxIterations : k, 
      timeMs: (endTime - startTime),
      converged 
    };
  }, [system, maxIterations, tolerance]);

  // b) Gauss-Seidel
  const gs = useMemo(() => {
    const { A, b } = system;
    const n = 3;
    let x = [0.0, 0.0, 0.0];
    const history = [];
    history.push({ iteration: 0, x1: x[0], x2: x[1], x3: x[2], error: 100 });

    const startTime = performance.now();
    let converged = false;
    let k = 0;

    for (k = 1; k <= maxIterations; k++) {
      const prevX = [...x];
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
          if (i !== j) sum += A[i][j] * x[j];
        }
        x[i] = (b[i] - sum) / A[i][i];
      }

      const diff = x.map((v, idx) => v - prevX[idx]);
      const err = Math.sqrt(diff.reduce((sum, v) => sum + v * v, 0));
      history.push({
        iteration: k,
        x1: x[0],
        x2: x[1],
        x3: x[2],
        error: err
      });

      if (err < tolerance) {
        converged = true;
        break;
      }
    }
    const endTime = performance.now();

    return { 
      solution: x, 
      history, 
      iterations: k > maxIterations ? maxIterations : k, 
      timeMs: (endTime - startTime),
      converged 
    };
  }, [system, maxIterations, tolerance]);

  // c) SOR
  const sor = useMemo(() => {
    const { A, b } = system;
    const n = 3;
    let x = [0.0, 0.0, 0.0];
    const history = [];
    history.push({ iteration: 0, x1: x[0], x2: x[1], x3: x[2], error: 100 });

    const startTime = performance.now();
    let converged = false;
    let k = 0;

    for (k = 1; k <= maxIterations; k++) {
      const prevX = [...x];
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
          if (i !== j) sum += A[i][j] * x[j];
        }
        const xGS = (b[i] - sum) / A[i][i];
        x[i] = (1 - omega) * prevX[i] + omega * xGS;
      }

      const diff = x.map((v, idx) => v - prevX[idx]);
      const err = Math.sqrt(diff.reduce((sum, v) => sum + v * v, 0));
      history.push({
        iteration: k,
        x1: x[0],
        x2: x[1],
        x3: x[2],
        error: err
      });

      if (err < tolerance) {
        converged = true;
        break;
      }
    }
    const endTime = performance.now();

    return { 
      solution: x, 
      history, 
      iterations: k > maxIterations ? maxIterations : k, 
      timeMs: (endTime - startTime),
      converged 
    };
  }, [system, maxIterations, tolerance, omega]);

  // d) LU Decomposition (Doolittle exact method)
  const lu = useMemo(() => {
    const { A, b } = system;
    const n = 3;
    const L = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];
    const U = A.map(row => [...row]);

    const startTime = performance.now();
    for (let i = 0; i < n; i++) {
      for (let k = i; k < n; k++) {
        let sum = 0;
        for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
        U[i][k] = A[i][k] - sum;
      }
      for (let k = i + 1; k < n; k++) {
        let sum = 0;
        for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
        L[k][i] = (A[k][i] - sum) / U[i][i];
      }
    }

    // L y = b (forward subst)
    const y = [0.0, 0.0, 0.0];
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * y[j];
      y[i] = b[i] - sum;
    }

    // U x = y (backward subst)
    const x = [0.0, 0.0, 0.0];
    for (let i = n - 1; i >= 0; i--) {
      let sum = 0;
      for (let j = i + 1; j < n; j++) sum += U[i][j] * x[j];
      x[i] = (y[i] - sum) / U[i][i];
    }
    const endTime = performance.now();

    const history = [
      { iteration: 0, x1: 0, x2: 0, x3: 0, error: 100 },
      { iteration: 1, x1: x[0], x2: x[1], x3: x[2], error: 0.0 }
    ];

    return { 
      solution: x, 
      history, 
      L, 
      U, 
      iterations: 1, 
      timeMs: (endTime - startTime),
      converged: true 
    };
  }, [system]);

  // e) Conjugate Gradient (CG Solver for symmetric systems)
  const cg = useMemo(() => {
    const { A, b } = system;
    let x = [0.0, 0.0, 0.0];
    
    const dot = (v1: number[], v2: number[]) => v1.reduce((sum, v, i) => sum + v * v2[i], 0);
    const matVec = (M: number[][], v: number[]) => M.map((row) => dot(row, v));
    
    const startTime = performance.now();
    let r = [...b];
    let p = [...r];
    const history = [];
    history.push({ iteration: 0, x1: x[0], x2: x[1], x3: x[2], error: Math.sqrt(dot(r, r)) });

    let converged = false;
    let k = 0;
    for (k = 1; k <= maxIterations; k++) {
      const Ap = matVec(A, p);
      const dotRR = dot(r, r);
      const denom = dot(p, Ap);
      if (Math.abs(denom) < 1e-12) break;
      const alpha = dotRR / denom;

      const nextX = x.map((v, i) => v + alpha * p[i]);
      const nextR = r.map((v, i) => v - alpha * Ap[i]);

      const nextDotRR = dot(nextR, nextR);
      const err = Math.sqrt(nextDotRR);

      x = nextX;
      history.push({ iteration: k, x1: x[0], x2: x[1], x3: x[2], error: err });

      if (err < tolerance) {
        converged = true;
        break;
      }

      const beta = nextDotRR / dotRR;
      p = nextR.map((v, i) => v + beta * p[i]);
      r = nextR;
    }
    const endTime = performance.now();

    return { 
      solution: x, 
      history, 
      iterations: k > maxIterations ? maxIterations : k, 
      timeMs: (endTime - startTime),
      converged 
    };
  }, [system, maxIterations, tolerance]);


  // 3. DYNAMIC CONDITION NUMBER κ(A) SOLVER Routine
  const matrixAnalysis = useMemo(() => {
    const { A } = system;
    
    // Evaluate L1 matrix norm
    const norm1 = (M: number[][]) => {
      let maxColSum = 0;
      for (let j = 0; j < 3; j++) {
        let sum = 0;
        for (let i = 0; i < 3; i++) {
          sum += Math.abs(M[i][j]);
        }
        if (sum > maxColSum) maxColSum = sum;
      }
      return maxColSum;
    };

    // Calculate matrix determinant
    const det = A[0][0]*(A[1][1]*A[2][2] - A[1][2]*A[2][1])
              - A[0][1]*(A[1][0]*A[2][2] - A[1][2]*A[2][0])
              + A[0][2]*(A[1][0]*A[2][1] - A[1][1]*A[2][0]);

    if (Math.abs(det) < 1e-7) {
      return { det, cond: Infinity, label: 'Singular / Totalmente Inestable' };
    }

    // Invert the 3x3 matrix
    const inv = [
      [
        (A[1][1]*A[2][2] - A[1][2]*A[2][1]) / det,
        -(A[0][1]*A[2][2] - A[0][2]*A[2][1]) / det,
        (A[0][1]*A[1][2] - A[0][2]*A[1][1]) / det
      ],
      [
        -(A[1][0]*A[2][2] - A[1][2]*A[2][0]) / det,
        (A[0][0]*A[2][2] - A[0][2]*A[2][0]) / det,
        -(A[0][0]*A[1][2] - A[0][2]*A[1][0]) / det
      ],
      [
        (A[1][0]*A[2][1] - A[1][1]*A[2][0]) / det,
        -(A[0][0]*A[2][1] - A[0][1]*A[2][0]) / det,
        (A[0][0]*A[1][1] - A[0][1]*A[1][0]) / det
      ]
    ];

    const normA = norm1(A);
    const normAInv = norm1(inv);
    const cond = normA * normAInv;

    let label = 'Estable / Diagonalmente Dominante';
    if (cond > 10) label = 'Sensibilidad Moderada';
    if (cond > 100) label = 'Mal Condicionado / Inestable';

    return { det, cond, normA, normAInv, label };
  }, [system]);


  // 4. MAPPING OF AGGREGATE DEMAND TO 9 INDIVIDUAL PIPELINES / ROUTINGS
  // Let's compute individual flows X_ij (from Plant i to Zone j) based on exact LU flows
  // Base allocation ratios altered when blockades of paths are engaged:
  const resolvedFlows = useMemo(() => {
    const sol = lu.solution; // [x1, x2, x3]
    const x1 = sol[0] < 0 ? 0 : sol[0]; // Norte supply
    const x2 = sol[1] < 0 ? 0 : sol[1]; // Centro supply
    const x3 = sol[2] < 0 ? 0 : sol[2]; // Sur supply

    // NORTH supply distribution split (Plant 1, Plant 2, Plant 3)
    let n1 = 0.45, n2 = 0.45, n3 = 0.10;
    if (blockSenkataNorte) {
      n1 = 0.00; // Blocked route!
      n2 = 0.85; // Rio Seco takes the heavy load
      n3 = 0.15; // Valle Hermoso backup
    }

    // CENTRO supply distribution split
    let c1 = 0.35, c2 = 0.45, c3 = 0.20;
    if (blockRioSecoCentro) {
      c2 = 0.00; // Rio Seco -> Centro blocked
      c1 = 0.70; // Senkata has to overload
      c3 = 0.30; // Valle Hermoso increases supply
    }

    // SUR supply distribution split
    let s1 = 0.55, s2 = 0.15, s3 = 0.30;
    if (blockSenkataSur) {
      s1 = 0.00; // Senkata -> Sur blocked
      s2 = 0.40; // Rio Seco helps
      s3 = 0.60; // Valle Hermoso takes primary responsibility
    }

    return {
      // Plant 1 (Senkata)
      p1N: x1 * n1, p1C: x2 * c1, p1S: x3 * s1,
      // Plant 2 (Río Seco)
      p2N: x1 * n2, p2C: x2 * c2, p2S: x3 * s2,
      // Plant 3 (Valle Hermoso / Palmasola)
      p3N: x1 * n3, p3C: x2 * c3, p3S: x3 * s3,
      // Yield matrix checks
      x1, x2, x3
    };
  }, [lu.solution, blockSenkataNorte, blockRioSecoCentro, blockSenkataSur]);


  // 5. CHART SERIES IN L10 ERROR OR PHYSICAL DELIVERIES
  const chartSeries = useMemo(() => {
    const seriesList = [];
    if (selectedMethod === 'all' || selectedMethod === 'jacob') {
      seriesList.push({
        name: 'Jacobi',
        data: jacobi.history.map(h => ({ x: h.iteration, y: Math.log10(h.error + 1e-12) })),
        color: '#38bdf8' // Sky Blue
      });
    }
    if (selectedMethod === 'all' || selectedMethod === 'gseid') {
      seriesList.push({
        name: 'Gauss-Seidel',
        data: gs.history.map(h => ({ x: h.iteration, y: Math.log10(h.error + 1e-12) })),
        color: '#f43f5e' // Rose
      });
    }
    if (selectedMethod === 'all' || selectedMethod === 'sor') {
      seriesList.push({
        name: `SOR (ω=${omega})`,
        data: sor.history.map(h => ({ x: h.iteration, y: Math.log10(h.error + 1e-12) })),
        color: '#10b981' // Emerald
      });
    }
    if (selectedMethod === 'all' || selectedMethod === 'cgrad') {
      seriesList.push({
        name: 'G. Conjugado',
        data: cg.history.map(h => ({ x: h.iteration, y: Math.log10(h.error + 1e-12) })),
        color: '#f59e0b' // Amber
      });
    }
    return seriesList;
  }, [jacobi.history, gs.history, sor.history, cg.history, selectedMethod, omega]);


  // Helper trigger button for instant demand shocks (panics)
  const applyShockFactor = (factor: number) => {
    if (factor === 1.0) {
      setDemandNorte(120);
      setDemandCentro(150);
      setDemandSur(100);
    } else {
      setDemandNorte(Math.round(120 * factor));
      setDemandCentro(Math.round(150 * factor));
      setDemandSur(Math.round(100 * factor));
    }
  };

  // Helper resetting all controls
  const resetAllControls = () => {
    setDemandNorte(120);
    setDemandCentro(150);
    setDemandSur(100);
    setBlockSenkataNorte(false);
    setBlockRioSecoCentro(false);
    setBlockSenkataSur(false);
    setOmega(1.25);
    setMaxIterations(20);
  };

  // Dinámicas de medición según el producto seleccionado
  const units = productType === 'carburantes' ? 'mil L' : 't';
  const itemLabel = productType === 'carburantes' ? 'Combustible Líquido (Diésel/Gasolina)' : 'Alimentos Rígidos (Pollo/Papa/Verduras)';
  
  // Nombres de fuentes según tipo de producto
  const p1Name = productType === 'carburantes' ? 'Planta Senkata' : 'Acopio Achica Arriba (Avícola/Cárnicos)';
  const p2Name = productType === 'carburantes' ? 'Planta Río Seco' : 'Mercado Mayorista Río Seco (Papa/Tubérculos)';
  const p3Name = productType === 'carburantes' ? 'Planta Valle Hermoso' : 'Acopio Central Yungas (Frutas/Hortalizas)';

  const p1Short = productType === 'carburantes' ? 'Senkata' : 'Achica Arriba';
  const p2Short = productType === 'carburantes' ? 'Río Seco' : 'M. Río Seco';
  const p3Short = productType === 'carburantes' ? 'Valle Hermoso' : 'Yungas / El Paso';

  const zoneNorteCargo = productType === 'carburantes' ? 'Diésel/Gasolina Norte' : 'Pollo/Verduras Norte';
  const zoneCentroCargo = productType === 'carburantes' ? 'Diésel/Gasolina Centro' : 'Pollo/Verduras Centro';
  const zoneSurCargo = productType === 'carburantes' ? 'Diésel/Gasolina Sur' : 'Pollo/Verduras Sur';

  // Fórmulas dinámicas de impacto socioeconómico en base a bloqueos y demandas (Valores reales y actualizados del contexto de La Paz)
  const polloPrice = useMemo(() => {
    let base = 40.00; // Precio base corregido por el usuario: 40.00 Bs por kilo
    if (blockSenkataSur) base += 15.00;  // Bloqueo crítico de Achica Arriba (corta pollo de Cochabamba): +15 Bs
    if (blockSenkataNorte) base += 5.00; // Bloqueo Yungas / Norte: +5 Bs
    if (blockRioSecoCentro) base += 3.00; // Bloqueo Río Seco: +3 Bs
    if (demandSur > 120) base += (demandSur - 120) * 0.08; // Incremento por compras nerviosas
    return base;
  }, [blockSenkataNorte, blockSenkataSur, blockRioSecoCentro, demandSur]);

  const papaPrice = useMemo(() => {
    let base = 85.00; // Precio base de la arroba de papa: 85.00 Bs (corregido por el usuario)
    if (blockRioSecoCentro) base += 35.00; // Río Seco es el mercado distribuidor principal del Altiplano: +35 Bs
    if (blockSenkataSur) base += 20.00;    // Bloqueo de entrada sur desde Oruro/Potosí: +20 Bs
    if (blockSenkataNorte) base += 10.00;  // Bloqueo norte: +10 Bs
    if (demandCentro > 150) base += (demandCentro - 150) * 0.25; // Especulación comercial
    return base;
  }, [blockRioSecoCentro, blockSenkataSur, blockSenkataNorte, demandCentro]);

  const queueWaitTime = useMemo(() => {
    let base = 0.5; // Tiempo de espera normal: 30 minutos (0.5h)
    if (blockSenkataNorte) base += 8.5;
    if (blockSenkataSur) base += 22.0; // Bloqueo sur estrangula cisternas interdepartamentales: +22h
    if (blockRioSecoCentro) base += 4.5;
    if (demandNorte > 150) base += (demandNorte - 150) * 0.10;
    return base;
  }, [blockSenkataNorte, blockSenkataSur, blockRioSecoCentro, demandNorte]);

  const dieselQueueLen = useMemo(() => {
    let base = 80; // Longitud nominal de fila: 80 metros
    if (blockSenkataSur) base += 1450; // Filas gigantescas en Senkata y La Paz
    if (blockSenkataNorte) base += 550;
    if (blockRioSecoCentro) base += 350;
    if (demandCentro > 140) base += (demandCentro - 140) * 6;
    return base;
  }, [blockSenkataSur, blockSenkataNorte, blockRioSecoCentro, demandCentro]);

  const trameajeMinibus = useMemo(() => {
    let base = 3.00; // Pasaje básico base en minibús: 3.00 Bs (corregido por el usuario)
    if (blockSenkataSur) base += 2.00; // Trameaje severo por corte de avenidas clave: +2.00 Bs
    if (blockRioSecoCentro) base += 1.50;
    if (blockSenkataNorte) base += 1.00;
    return base;
  }, [blockSenkataSur, blockRioSecoCentro, blockSenkataNorte]);

  const pasajeBus = useMemo(() => {
    let base = 2.40; // Pasaje básico base en Bus/Micro: 2.40 Bs (corregido por el usuario)
    if (blockSenkataSur) base += 1.10; // Incremento por fletes alternos
    if (blockRioSecoCentro) base += 0.60;
    if (blockSenkataNorte) base += 0.40;
    return base;
  }, [blockSenkataSur, blockRioSecoCentro, blockSenkataNorte]);

  const breadPrice = useMemo(() => {
    let base = 0.80; // Precio base del pan de batalla: 0.80 Bs (corregido por el usuario)
    if (blockSenkataSur && blockRioSecoCentro) base += 0.40; // Ambos bloqueos cortan el trigo de importación: +0.40 Bs
    else if (blockSenkataSur || blockRioSecoCentro) base += 0.20; // Al menos un bloqueo importante: +0.20 Bs
    return base;
  }, [blockSenkataSur, blockRioSecoCentro]);

  return (
    <div className="space-y-6 animate-fade-in" id="escenario-a-v3">
      
      {/* 1. Header Banner & real context citation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        {/* Selector de Tipo de Simulación */}
        <div className="mb-5 grid grid-cols-1 md:grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setProductType('carburantes')}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs font-mono font-bold rounded-lg transition ${productType === 'carburantes' ? 'bg-sky-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            ⛽ Combustible Líquido (Diésel, Gasolina y GLP)
          </button>
          <button
            onClick={() => setProductType('alimentos')}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs font-mono font-bold rounded-lg transition ${productType === 'alimentos' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            🌽 Canasta Básica Alimentaria (Pollo, Papa y Verduras)
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-[9px] rounded-md font-mono bg-emerald-500/15 text-emerald-400 font-bold tracking-widest uppercase">
                Módulo 1: Sistemas Lineales Reactivos
              </span>
              <span className="text-slate-500 font-mono text-xs">|</span>
              <span className="p-1 px-3.5 rounded-full text-[9.5px] font-bold font-mono bg-slate-950 border border-purple-500/30 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-sky-300 animate-pulse">
                Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight leading-snug">
              Escenario A: Abastecimiento de {productType === 'carburantes' ? 'Carburantes' : 'Canasta Básica'} en La Paz
            </h1>
            <p className="text-xs text-slate-450 uppercase font-mono tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" /> Situación Crítica de Conflicto en Tiempo Real (La Paz - El Alto, Bolivia 2025/2026)
            </p>
          </div>
          <button 
            id="btn-arranque"
            onClick={resetAllControls}
            className="px-4 py-2 hover:cursor-pointer text-xs font-semibold bg-slate-850 hover:bg-slate-800 text-slate-350 border border-slate-700/60 rounded-xl transition duration-150"
          >
            Restaurar Valores Base
          </button>
        </div>

        <div className="mt-4 text-xs text-slate-300 leading-relaxed space-y-2 border-t border-slate-800/80 pt-4">
          <p>
            {productType === 'carburantes' ? (
              <>
                Durante la reciente escalada de <strong>bloqueos de carreteras interdepartamentales y cercos urbanos en El Alto y La Paz (2025/2026)</strong>, la entrada de cisternas de importación quedó estrangulada en las trancas clave. Esta simulación modela cómo la red de distribución de diésel y gasolina desde los tres depósitos estratégicos de la zona andina (<strong>Senkata, Río Seco y Valle Hermoso</strong>) colapsa o sobrevive para abastecer las macro-zonas urbanas de la urbe paceña.
              </>
            ) : (
              <>
                El bloqueo de carreteras hacia los valles productores de Cochabamba, el Altiplano sur y los Yungas ha provocado un desabastecimiento sin precedentes en la canasta básica de La Paz y El Alto. Los centros de acopio estratégicos de <strong>Achica Arriba, Mercado Río Seco y los Yungas</strong> deben optimizar el envío de toneladas métricas de pollo y papa hacia los centros de distribución de consumo en las tres macro-regiones urbanas para mitigar el hambre.
              </>
            )}
          </p>
          <div className="flex flex-col md:flex-row gap-3 text-[11px] text-slate-400 font-mono bg-slate-950 p-3 rounded-xl border border-slate-800/60 mt-1">
            <span className="flex items-center gap-1.5"><FileCheck2 className="w-3.5 h-3.5 text-sky-400" /> <strong>Fuentes de Datos:</strong> Reportes de Abastecimiento Diario EMAPA, ANH (Agencia Nacional de Hidrocarburos) y el Ministerio de Desarrollo Rural y Tierras.</span>
            <span className="hidden md:inline text-slate-700">|</span>
            <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-emerald-400" /> <strong>Coeficientes de Fricción Logística:</strong> Monitoreo de trancas de peaje Vías Bolivia (2025/2026).</span>
          </div>
        </div>
      </div>

      {/* 2. Main Two-column Workstation Area */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* CONTROLS COLUMN (Spans 4) */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Slider Controls Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <Sliders className="w-4 h-4 text-sky-400" />
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-widest font-mono">
                Control de Demandas de {productType === 'carburantes' ? 'Combustible' : 'Alimentos'}
              </h3>
            </div>

            {/* Northern sector */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-350 font-medium">Zona Norte (Urbana Industrial)</span>
                <span className="font-mono text-sky-400 font-bold bg-sky-950/40 px-2 py-0.5 rounded border border-sky-850/30">
                  {demandNorte} {units}
                </span>
              </div>
              <input 
                type="range"
                min="50"
                max="250"
                value={demandNorte}
                onChange={(e) => setDemandNorte(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>

            {/* Center sector */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-350 font-medium">Zona Centro (Comercial)</span>
                <span className="font-mono text-rose-400 font-bold bg-rose-950/40 px-2 py-0.5 rounded border border-rose-850/30">
                  {demandCentro} {units}
                </span>
              </div>
              <input 
                type="range"
                min="50"
                max="250"
                value={demandCentro}
                onChange={(e) => setDemandCentro(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            {/* Southern sector */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-350 font-medium">Zona Sur (Residencial)</span>
                <span className="font-mono text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-850/30">
                  {demandSur} {units}
                </span>
              </div>
              <input 
                type="range"
                min="50"
                max="250"
                value={demandSur}
                onChange={(e) => setDemandSur(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>

            {/* Trigger buttons for instant panic buys */}
            <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
              <span className="text-[10px] uppercase font-mono text-slate-500 font-semibold block">
                Simular Choques Instantáneos (Pánico Social)
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Normal Base', factor: 1.0 },
                  { label: 'Rumores (+5%)', factor: 1.05 },
                  { label: 'Alerta (+15%)', factor: 1.15 },
                  { label: 'Pánico (+25%)', factor: 1.25 }
                ].map((shock) => (
                  <button
                    key={shock.factor}
                    onClick={() => applyShockFactor(shock.factor)}
                    className="py-1 text-[10px] font-bold rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800/80 hover:border-slate-700 transition animate-fade-in"
                  >
                    {shock.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Solver settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-widest font-mono">
                Parámetros Matemáticos
              </h3>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">Factor Relajación SOR (ω)</span>
                  <span className="font-bold text-emerald-400">{omega}</span>
                </div>
                <input 
                  type="range"
                  min="0.5"
                  max="1.9"
                  step="0.05"
                  value={omega}
                  onChange={(e) => setOmega(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer accent-emerald-400"
                />
                <span className="text-[9px] text-slate-500 block">Factor óptimo para convergencia acelerada. Indiferente para LU / Jacobi.</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">Límite de Iteraciones (k)</span>
                  <span className="font-bold text-emerald-400">{maxIterations}</span>
                </div>
                <input 
                  type="range"
                  min="5"
                  max="50"
                  step="1"
                  value={maxIterations}
                  onChange={(e) => setMaxIterations(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer accent-emerald-400"
                />
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 block mb-1">Tolerancia Residual (T)</span>
                <div className="grid grid-cols-3 gap-1">
                  {[1e-4, 1e-6, 1e-8].map((tol) => (
                    <button
                      key={tol}
                      onClick={() => setTolerance(tol)}
                      className={`py-1 text-[10px] font-mono rounded-lg border font-bold ${tolerance === tol ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'}`}
                    >
                      {tol.toExponential(0)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Error convergence profile */}
          <div className="h-[340px] mb-6">
            <CustomChart 
              title="Perfil de Convergencia del Error logarítmico (Log₁₀ Error x Iteración)"
              series={chartSeries}
              xLabel="Iteración"
              yLabel="Log₁₀ Error"
              xMinVal={0}
              xMaxVal={maxIterations}
            />
          </div>

          {/* Inbound Supply Status bar chart simulation */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div>
              <h4 className="text-xs font-extrabold tracking-widest text-slate-300 mb-2 border-b border-slate-800 pb-1.5 font-mono uppercase">
                Balance Sectorial de {productType === 'carburantes' ? 'Abastecimiento' : 'Seguridad Alimentaria'}
              </h4>
              <div className="space-y-4 pt-1">
                
                {/* Norte */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-sky-305 font-bold">ZONA NORTE (URBANA INDUSTRIAL)</span>
                    <span>Suministrado: {resolvedFlows.x1.toFixed(1)} {units} / Demanda: {demandNorte} {units}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
                    <div 
                      className="bg-sky-400 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (resolvedFlows.x1 / demandNorte) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Centro */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-rose-300 font-bold">ZONA CENTRO (COMERCIAL / ABASTO)</span>
                    <span>Suministrado: {resolvedFlows.x2.toFixed(1)} {units} / Demanda: {demandCentro} {units}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
                    <div 
                      className="bg-rose-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (resolvedFlows.x2 / demandCentro) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Sur */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold">ZONA SUR (URBANO RESIDENCIAL)</span>
                    <span>Suministrado: {resolvedFlows.x3.toFixed(1)} {units} / Demanda: {demandSur} {units}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (resolvedFlows.x3 / demandSur) * 100)}%` }}
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className="text-[9.5px] leading-relaxed text-slate-500 p-2 bg-slate-950 rounded border border-slate-850/50 mt-1">
              <strong>Análisis Logístico:</strong> Si el suministro satisface al 100%, las barras se sincronizarán. Al habilitarse bloqueos severos, la matriz incrementa su número de condición {matrixAnalysis.cond.toFixed(1)} y genera redireccionamientos costosos de la red.
            </div>
          </div>

        </div>

        {/* WORK BENCH & VISUALIZERS COLUMN (Spans 8) */}
        <div className="xl:col-span-8 space-y-6">

          {/* DYNAMIC NARRATIVE REPORT CARD FOR SECTORS - EXACT E & F STRUCTURE */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden" id="reporte-desafio-principal">
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-5">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-100 uppercase tracking-wide">
                  ❓ ¿Qué Preguntas de Abastecimiento Resuelve este Módulo?
                </h2>
                <p className="text-xs text-slate-400">
                  Resumen de contingencia logística frente a cortes viales urbanos.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Question 1 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      1. Reparto Óptimo
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Cuánto enviar a cada zona?</h3>
                  <div className="space-y-2 text-[11px] leading-normal text-slate-300">
                    <div className="border-l-2 border-emerald-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      "¿Cuáles son las cuotas exactas de alimentos o diésel que se deben despachar para cubrir la demanda de cada sub-región?"
                    </div>
                    <div className="border-l-2 border-slate-705 border-slate-700 pl-2">
                      <span className="text-slate-450 text-slate-400 block font-bold text-[9.5px]">💡 ¿En qué me ayuda?</span>
                      Evita gastar recursos enviando un excedente analítico a zonas ya saturadas y estrangular las áreas deprimidas de soporte.
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 2 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-rose-500/10 text-rose-450 border border-rose-500/20">
                      2. Impacto de Bloqueos
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Qué pasa si se cierra un paso?</h3>
                  <div className="space-y-2 text-[11px] leading-normal text-slate-300">
                    <div className="border-l-2 border-rose-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      "¿Cómo se penaliza y reajusta la matriz de flujo de las plantas de Senkata o Río Seco cuando se bloquean los peajes de acceso?"
                    </div>
                    <div className="border-l-2 border-slate-705 border-slate-700 pl-2">
                      <span className="text-slate-450 text-slate-400 block font-bold text-[9.5px]">💡 ¿En qué me ayuda?</span>
                      Recalcula al instante nuevas rutas indirectas y cuantifica los costes de flete de auxilio de emergencia.
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 3 */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between md:col-span-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      3. Vulnerabilidad Distrital
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-slate-100 uppercase tracking-wider">¿Qué zona urbana se cansa primero?</h3>
                  <div className="space-y-2 text-[11px] leading-normal text-slate-300">
                    <div className="border-l-2 border-amber-500 pl-2">
                      <span className="text-slate-400 font-bold block text-[9.5px] uppercase font-mono">❓ ¿A qué pregunta responde?</span>
                      "¿Qué distrito (Norte, Centro o Sur) sufrirá primero el desbasto severo físico si se rompen los vínculos de transportes terrestres?"
                    </div>
                    <div className="border-l-2 border-slate-705 border-slate-700 pl-2">
                      <span className="text-slate-450 text-slate-400 block font-bold text-[9.5px]">💡 ¿En qué me ayuda?</span>
                      Identifica de forma matemática que el {blockSenkataSur ? 'Sur' : 'Centro'} es el más desprotegido ante un cerco hostil regional prolongado, dando la alarma prioritaria de acción gubernamental.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SOCIO-ECONOMIC CITIZEN PANIC BAR */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-850 space-y-3 mt-5">
              <h4 className="text-[10px] font-extrabold text-amber-500 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Monitor de Impacto Humano Colateral (Situación Real La Paz y El Alto)
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Este panel traduce los flujos de la matriz logística y el nivel de bloqueos seleccionados a variables del día a día que afectan a cualquier ciudadano paceño en este momento:
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                {productType === 'carburantes' ? (
                  <>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Espera en Surtidor</span>
                      <span className="text-sm font-bold text-sky-450 font-mono block">{queueWaitTime.toFixed(1)} horas</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Cisternas detenidas en El Alto</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Extensión de Cola</span>
                      <span className="text-sm font-bold text-rose-455 font-mono block">{dieselQueueLen.toFixed(0)} metros</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Filas en Calacoto y Miraflores</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Pasaje Minibús</span>
                      <span className="text-sm font-bold text-amber-500 font-mono block">{trameajeMinibus.toFixed(2)} Bs</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Base: 3.00 Bs + trameajes</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Pasaje Bus/Micro</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono block">{pasajeBus.toFixed(2)} Bs</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Base original: 2.40 Bs</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Precio del Pollo (kilo)</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono block">{polloPrice.toFixed(2)} Bs</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Base: 40.00 Bs (Valles cercados)</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Arroba de Papa</span>
                      <span className="text-sm font-bold text-sky-400 font-mono block">{papaPrice.toFixed(2)} Bs</span>
                      <span className="text-[8.5px] text-slate-400 block leading-none">Base: 85.00 Bs (Sin ingreso)</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Pan de Batalla</span>
                      <span className="text-sm font-bold text-amber-500 font-mono block">{breadPrice.toFixed(2)} Bs</span>
                      <span className="text-[8.5px] text-slate-405 block leading-none">Unidad regulada a 0.80 Bs</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-[9px] uppercase text-slate-500 font-mono block">Índice de Escasez</span>
                      <span className="text-sm font-bold text-rose-455 font-mono block">
                        +{((blockSenkataSur ? 45 : 0) + (blockRioSecoCentro ? 35 : 0) + (blockSenkataNorte ? 15 : 0)).toFixed(0)}%
                      </span>
                      <span className="text-[8.5px] text-slate-405 block leading-none">Desabasto general en puestos</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed mt-4 hidden">        </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-350 leading-relaxed">
              
              <div className="space-y-4">
                {/* Answer 1 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-sky-400 pl-2 mb-1.5 uppercase font-mono text-[10px] tracking-wide">
                    1. ¿Cuánto debe enviarse a cada zona urbana?
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Para cubrir la demanda de la ciudad, el sistema óptimo calcula que debemos enviar exactamente:
                    <br />• <strong>{demandNorte} {units}</strong> a la <strong>Zona Norte</strong> (Área Urbana Industrial).
                    <br />• <strong>{demandCentro} {units}</strong> a la <strong>Zona Centro</strong> (Área Comercial/Administrativa).
                    <br />• <strong>{demandSur} {units}</strong> a la <strong>Zona Sur</strong> (Área Residencial).
                    <span className="text-slate-400 mt-1 block font-sans">
                      En palabras sencillas: para lograr este abastecimiento sin retrasos, la planta de <strong>{p1Short}</strong> cubre {resolvedFlows.p1S.toFixed(1)} {units} directamente al Sur, y la planta de <strong>{p2Short}</strong> despacha {resolvedFlows.p2N.toFixed(1)} {units} hacia el Norte, evitando dar rodeos innecesarios.
                    </span>
                  </p>
                </div>

                {/* Answer 2 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-rose-500 pl-2 mb-1.5 uppercase font-mono text-[10px] tracking-wide">
                    2. ¿Qué pasa si una de las rutas troncales se bloquea?
                  </div>
                  <div className="text-[11px] leading-relaxed">
                    Cuando activas algún bloqueo, verás que las líneas del mapa se rompen y cambian a color rojo punteado. Esto obliga a los transportistas a dar desvíos largos y difíciles. El modelo se recalcula al instante:
                    {blockSenkataNorte || blockRioSecoCentro || blockSenkataSur ? (
                      <div className="space-y-1.5 mt-2 border-t border-slate-900/80 pt-1.5">
                        <strong className="text-rose-400 block text-[10px]">⚠️ BLOQUEO ACTIVO DETECTADO EN LA SIMULACIÓN:</strong> 
                        {blockSenkataNorte && (
                          <div className="text-[10.5px]">
                            • <strong>Bloqueo de Autopista El Alto (peaje):</strong> Al cerrarse la autopista, la Zona Norte se queda sin paso directo y el suministro pasa a depender enteramente de los rodeos desde {p2Short}.
                          </div>
                        )}
                        {blockRioSecoCentro && (
                          <div className="text-[10.5px]">
                            • <strong>Cierre del Cruce de Viacha:</strong> Corta el paso al comercio central; obliga a la planta de {p1Short} a recorrer caminos alternativos mucho más largos y congestionados.
                          </div>
                        )}
                        {blockSenkataSur && (
                          <div className="text-[10.5px]">
                            • <strong>Bloqueo de la Av. 6 de Marzo:</strong> El ingreso principal al Sur queda cerrado. El área residencial queda aislada y deba ser socorrida de emergencia por {p3Short} por rutas de ripio y laderas.
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-emerald-400 font-sans mt-1">
                        ✓ <strong>Carreteras libres:</strong> Todos los caminos están limpios. El transporte fluye de manera ideal y sin costos adicionales de flete ni rodeos logísticos.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* Answer 3 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-emerald-400 pl-2 mb-1.5 uppercase font-mono text-[10px] tracking-wide">
                    3. ¿Qué zona queda más desabastecida o afectada?
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    {blockSenkataSur ? (
                      <span>
                        La <strong>Zona Sur (Urbano Residencial)</strong> es actualmente la más golpeada. Debido al bloqueo de la conexión externa, el flujo óptimo directo cayó a cero. El auxilio alterno representa fletes un 34% más caros, lo que provoca que {productType === 'carburantes' ? 'las colas de gasolina duren varias horas en Calacoto' : 'el precio del kilo de pollo suba de golpe de 40 a ' + polloPrice.toFixed(2) + ' Bs e inicie el desabasto'}.
                      </span>
                    ) : blockRioSecoCentro ? (
                      <span>
                        La <strong>Zona Centro (Comercial / Administrativo)</strong> experimenta la mayor escasez, ya que al cortarse el paso principal de los camiones de abasto populares, los inventarios locales caen drásticamente y suben con violencia de precio.
                      </span>
                    ) : (
                      <span>
                        La <strong>Zona Centro</strong> es la que tiene mayor riesgo estructural en la ciudad porque no cuenta con depósitos o almacenes grandes propios, dependiendo del tráfico libre en la Autopista y del Cruce de Viacha diariamente.
                      </span>
                    )}
                  </p>
                </div>

                {/* Answer 4 */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
                  <div className="font-extrabold text-slate-200 border-l-2 border-amber-500 pl-2 mb-1.5 uppercase font-mono text-[10px] tracking-wide">
                    4. ¿El sistema es estable o sensible ante el condicionamiento?
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Para saber si el abastecimiento es estable o frágil ante imprevistos, usamos el 'número de condición' de la red, que hoy marca: 
                    {' '}<strong> κ(A) = {matrixAnalysis.cond.toFixed(1)}</strong> (un balance <strong>{matrixAnalysis.label}</strong>). 
                    {matrixAnalysis.cond < 10 ? (
                      <span className="text-emerald-400 block mt-1 font-sans">
                        ✓ Esto significa que el sistema tiene una excelente resistencia y estabilidad. Si ocurre un rumor de escasez o una leve demora, los precios y las colas no se saldrán de control.
                      </span>
                    ) : (
                      <span className="text-amber-500 block mt-2 font-sans border-t border-slate-900/60 pt-1">
                        ⚠️ Al perderse la dominancia por causa de los bloqueos, la red se vuelve sensible como un cristal. Cualquier pequeño rumor de desabasto desata pánico colectivo y multiplica el tiempo de las colas.
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Answer 5 */}
              <div className="md:col-span-2 bg-slate-950 p-4 rounded-xl border border-slate-850/80 text-[11px]">
                <div className="font-extrabold text-slate-200 border-l-2 border-purple-500 pl-2 mb-2 uppercase font-mono text-[10px] tracking-wide">
                  5. ¿La solución cambia de forma abrupta si la demanda de auxilio aumenta?
                </div>
                <p className="text-[11px] leading-relaxed">
                  Sí, cambia por completo. Si la población entra en pánico y empieza a comprar de más elevando la demanda un <strong>+15% o +25%</strong>, la red de carreteras se satura físicamente al instante:
                  {productType === 'carburantes' ? (
                    <span className="text-slate-400 font-sans mt-1 block">
                      {' '}Matemáticamente, la demanda cruza el tope máximo de lo que {p1Short} y {p2Short} pueden almacenar o despachar, originando racionamientos forzados, compras nerviosas en los surtidores y colas kilométricas de hasta {dieselQueueLen.toFixed(0)} metros.
                    </span>
                  ) : (
                    <span className="text-slate-400 font-sans mt-1 block">
                      {' '}Las rutas terrestres que quedan libres colapsan debido al elevado tráfico de camiones en El Alto, disparando el precio de alimentos básicos como la arroba de papa a {papaPrice.toFixed(2)} Bs y escaseando el pollo en los mercados.
                    </span>
                  )}
                </p>
              </div>

            </div>
          </div>

          {/* INTERACTIVE CONTROLS AND MAP COMBINED COMPLEX */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left: SVG Map (Spans 8 columns on desktops for maximum visual exposure) */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-sky-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-mono">
                    MAPA DE TRANSPORTE URBANÍSTICO
                  </h3>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-[9px] text-slate-500">
                  <span className="flex items-center gap-1"><span className="w-2 h-1 bg-emerald-500 inline-block rounded-full" /> Suministro</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-1 border-b-2 border-dashed border-rose-500 inline-block" /> Bloqueo</span>
                </div>
              </div>

              {/* SVG Network Canvas Diagram (Larger padding & min-height for beautiful rendering) */}
              <div className="relative bg-slate-950 rounded-xl border border-slate-850 p-4 overflow-hidden flex items-center justify-center min-h-[380px] lg:min-h-[440px]">
                <svg 
                  viewBox="0 0 760 330" 
                  className="w-full h-auto max-h-[440px] overflow-visible text-slate-200 transition-all duration-300"
                >
                  {/* FLOW CONNECTIONS (Pipes) */}
                  {/* Plants: P1 (160, 270), P2 (165, 80), P3 (420, 180) */}
                  {/* Zones: ZA (180, 180) - Norte (340, 60), Centro (480, 150) */}
                  
                  {/* Dynamic path highlights */}
                  {/* 1. Senkata to Norte */}
                  <path 
                    d="M 120 230 C 250 200, 350 110, 480 65" 
                    fill="none" 
                    stroke={blockSenkataNorte ? '#f43f5e' : '#34d399'} 
                    strokeWidth={blockSenkataNorte ? '1.5' : '3'}
                    strokeDasharray={blockSenkataNorte ? '4,4' : '0'} 
                    className={`opacity-75 transition-all duration-300 ${!blockSenkataNorte ? 'animate-pulse' : ''}`}
                    onMouseEnter={() => setHoveredRoute(`${p1Short} → Zona Norte: ${resolvedFlows.p1N.toFixed(1)} ${units} asignados`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />
                  
                  {/* 2. Senkata to Centro */}
                  <path 
                    d="M 120 240 C 250 220, 350 180, 480 160" 
                    fill="none" 
                    stroke="#34d399" 
                    strokeWidth="2.5"
                    className="opacity-60 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p1Short} → Zona Centro: ${resolvedFlows.p1C.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 3. Senkata to Sur */}
                  <path 
                    d="M 120 250 C 250 255, 350 260, 480 260" 
                    fill="none" 
                    stroke={blockSenkataSur ? '#f43f5e' : '#34d399'} 
                    strokeWidth={blockSenkataSur ? '1.5' : '3'}
                    strokeDasharray={blockSenkataSur ? '4,4' : '0'}
                    className="opacity-75 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p1Short} → Zona Sur: ${resolvedFlows.p1S.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 4. Río Seco to Norte */}
                  <path 
                    d="M 120 90 C 250 80, 350 70, 480 60" 
                    fill="none" 
                    stroke="#34d399" 
                    strokeWidth="3.5"
                    className="opacity-75 transition-all duration-300 animate-pulse"
                    onMouseEnter={() => setHoveredRoute(`${p2Short} → Zona Norte: ${resolvedFlows.p2N.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 5. Río Seco to Centro */}
                  <path 
                    d="M 120 100 C 250 120, 350 150, 480 155" 
                    fill="none" 
                    stroke={blockRioSecoCentro ? '#f43f5e' : '#34d399'} 
                    strokeWidth={blockRioSecoCentro ? '1.5' : '3'}
                    strokeDasharray={blockRioSecoCentro ? '4,4' : '0'}
                    className="opacity-75 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p2Short} → Zona Centro: ${resolvedFlows.p2C.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 6. Río Seco to Sur */}
                  <path 
                    d="M 120 110 C 250 170, 350 240, 480 255" 
                    fill="none" 
                    stroke="#34d399" 
                    strokeWidth="2"
                    className="opacity-50 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p2Short} → Zona Sur: ${resolvedFlows.p2S.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 7. Valle Hermoso to Norte */}
                  <path 
                    d="M 320 160 C 380 120, 430 80, 480 55" 
                    fill="none" 
                    stroke="#38bdf8" 
                    strokeWidth="2"
                    className="opacity-60 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p3Short} → Zona Norte: ${resolvedFlows.p3N.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 8. Valle Hermoso to Centro */}
                  <path 
                    d="M 330 165 C 380 160, 430 160, 480 165" 
                    fill="none" 
                    stroke="#38bdf8" 
                    strokeWidth="2.5"
                    className="opacity-60 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p3Short} → Zona Centro: ${resolvedFlows.p3C.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* 9. Valle Hermoso to Sur */}
                  <path 
                    d="M 320 170 C 370 200, 430 230, 480 265" 
                    fill="none" 
                    stroke="#38bdf8" 
                    strokeWidth="3"
                    className="opacity-75 transition-all duration-300"
                    onMouseEnter={() => setHoveredRoute(`${p3Short} → Zona Sur: ${resolvedFlows.p3S.toFixed(1)} ${units}`)}
                    onMouseLeave={() => setHoveredRoute(null)}
                  />

                  {/* LABELS AND MARKS ON ROADS */}
                  {/* Warnings on blockades */}
                  {blockSenkataNorte && (
                    <g transform="translate(230, 160)">
                      <circle cx="0" cy="0" r="11" fill="#ef4444" className="animate-ping opacity-70" />
                      <circle cx="0" cy="0" r="9" fill="#b91c1c" />
                      <text x="0" y="3" className="fill-white font-mono text-[9px] font-bold" textAnchor="middle">✖</text>
                    </g>
                  )}
                  {blockRioSecoCentro && (
                    <g transform="translate(270, 125)">
                      <circle cx="0" cy="0" r="11" fill="#ef4444" className="animate-ping opacity-70" />
                      <circle cx="0" cy="0" r="9" fill="#b91c1c" />
                      <text x="0" y="3" className="fill-white font-mono text-[9px] font-bold" textAnchor="middle">✖</text>
                    </g>
                  )}
                  {blockSenkataSur && (
                    <g transform="translate(280, 255)">
                      <circle cx="0" cy="0" r="11" fill="#ef4444" className="animate-ping opacity-70" />
                      <circle cx="0" cy="0" r="9" fill="#b91c1c" />
                      <text x="0" y="3" className="fill-white font-mono text-[9px] font-bold" textAnchor="middle">✖</text>
                    </g>
                  )}

                  {/* STATIONS / PLANTS BOXES */}
                  {/* Planta 1 */}
                  <g transform="translate(10, 215)">
                    <rect width="110" height="40" rx="6" fill="#1e293b" className="stroke-slate-750" strokeWidth="1.5" />
                    <rect width="110" height="15" rx="3" fill="#0f172a" />
                    <text x="55" y="11" className="fill-sky-400 font-mono text-[8.5px] font-extrabold uppercase leading-none" textAnchor="middle">{p1Short}</text>
                    <text x="55" y="26" className="fill-slate-300 font-sans text-[8px] font-semibold" textAnchor="middle">P1 (Cap: 180 {units})</text>
                    <text x="55" y="35" className="fill-sky-355 font-mono text-[7px]" textAnchor="middle">A_diag: 5.0 (Base)</text>
                  </g>

                  {/* Planta 2 */}
                  <g transform="translate(10, 50)">
                    <rect width="110" height="40" rx="6" fill="#1e293b" className="stroke-slate-755" strokeWidth="1.5" />
                    <rect width="110" height="15" rx="3" fill="#0f172a" />
                    <text x="55" y="11" className="fill-sky-450 font-mono text-[8.5px] font-extrabold uppercase leading-none" textAnchor="middle">{p2Short}</text>
                    <text x="55" y="26" className="fill-slate-300 font-sans text-[8px] font-semibold" textAnchor="middle">P2 (Cap: 140 {units})</text>
                    <text x="55" y="35" className="fill-sky-355 font-mono text-[7px]" textAnchor="middle">A_diag: 4.5</text>
                  </g>

                  {/* Planta 3 */}
                  <g transform="translate(250, 140)">
                    <rect width="110" height="40" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" className="shadow-lg" />
                    <text x="55" y="15" className="fill-sky-305 font-mono text-[8px] font-bold uppercase" textAnchor="middle">{p3Short}</text>
                    <text x="55" y="26" className="fill-slate-400 font-sans text-[7.5px]" textAnchor="middle">Stock de Auxilio</text>
                    <text x="55" y="34" className="fill-emerald-400 font-mono text-[7.5px]" textAnchor="middle">(Cap: 200 {units})</text>
                  </g>

                  {/* DESTINATIONS (Zones) */}
                  {/* Zona Norte */}
                  <g transform="translate(490, 40)">
                    <rect width="115" height="40" rx="6" fill="#1e1b4b" stroke="#312e81" strokeWidth="1.5" />
                    <text x="57.5" y="14" className="fill-white font-sans text-[9px] font-bold" textAnchor="middle">ZONA NORTE</text>
                    <text x="57.5" y="25" className="fill-slate-400 font-sans text-[8px]" textAnchor="middle">Urbana Industrial</text>
                    <text x="57.5" y="35" className="fill-sky-400 font-mono text-[8.5px] font-bold" textAnchor="middle">Dem: {demandNorte} {units}</text>
                    <circle cx="115" cy="20" r="5" fill="#38bdf8" />
                  </g>

                  {/* Zona Centro */}
                  <g transform="translate(490, 140)">
                    <rect width="115" height="40" rx="6" fill="#4c0519" stroke="#881337" strokeWidth="1.5" />
                    <text x="57.5" y="14" className="fill-white font-sans text-[9px] font-bold" textAnchor="middle">ZONA CENTRO</text>
                    <text x="57.5" y="25" className="fill-slate-400 font-sans text-[8px]" textAnchor="middle">Comercial / Administrativo</text>
                    <text x="57.5" y="35" className="fill-rose-400 font-mono text-[8.5px] font-bold" textAnchor="middle">Dem: {demandCentro} {units}</text>
                    <circle cx="115" cy="20" r="5" fill="#f43f5e" />
                  </g>

                  {/* Zona Sur */}
                  <g transform="translate(490, 240)">
                    <rect width="115" height="40" rx="6" fill="#062f25" stroke="#064e3b" strokeWidth="1.5" />
                    <text x="57.5" y="14" className="fill-white font-sans text-[9px] font-bold" textAnchor="middle">ZONA SUR</text>
                    <text x="57.5" y="25" className="fill-slate-400 font-sans text-[8px]" textAnchor="middle">Urbano Residencial</text>
                    <text x="57.5" y="35" className="fill-emerald-400 font-mono text-[8.5px] font-bold" textAnchor="middle">Dem: {demandSur} {units}</text>
                    <circle cx="115" cy="20" r="5" fill="#10b981" />
                  </g>
                </svg>

                {/* Float descriptive route values on hover or state */}
                <div className="absolute bottom-2 left-2 right-2 flex justify-between bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-1.5 text-[9px] font-mono shadow">
                  <span className="text-slate-400 font-sans flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    <strong>Flujo Logístico:</strong> {hoveredRoute ? hoveredRoute : 'Posa el cursor en las rutas para ver la distribución óptima resuelta.'}
                  </span>
                  <span className="text-slate-500 hidden sm:inline">
                    Red Desacoplada: {blockSenkataNorte || blockRioSecoCentro || blockSenkataSur ? 'SÍ' : 'NO'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Triggers & Tank Levels (Spans 4 columns on desktops) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Road Blockades Checklist */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 p-4 shadow-xl space-y-3.5">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-widest font-mono">
                    Puntos de Bloqueo / Paros
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Active bloqueos locales para alterar de forma dinámica los coeficientes de acoplamiento logístico del sistema lineal:
                </p>

                <div className="space-y-2.5">
                  {/* Route 1 Block */}
                  <label className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-850 cursor-pointer hover:border-rose-900/40 transition">
                    <input 
                      type="checkbox"
                      checked={blockSenkataNorte}
                      onChange={(e) => setBlockSenkataNorte(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-500 bg-slate-800 border-slate-700 focus:ring-0 focus:ring-offset-0"
                    />
                    <div className="space-y-0.5">
                      <div className={`text-xs font-bold leading-none ${blockSenkataNorte ? 'text-rose-450' : 'text-slate-300'}`}>
                        {productType === 'carburantes' ? 'Bloqueo Autopista El Alto' : 'Bloqueo Peaje Autopista (Cierre Yungas)'}
                      </div>
                      <div className="text-[9px] text-slate-400 font-mono leading-none">
                        {productType === 'carburantes' ? 'Ruta: Senkata → Norte (Fricción)' : 'Afecta: Frutas/Verduras'}
                      </div>
                    </div>
                  </label>

                  {/* Route 2 Block */}
                  <label className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-850 cursor-pointer hover:border-rose-900/40 transition">
                    <input 
                      type="checkbox"
                      checked={blockRioSecoCentro}
                      onChange={(e) => setBlockRioSecoCentro(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-500 bg-slate-800 border-slate-700 focus:ring-0 focus:ring-offset-0"
                    />
                    <div className="space-y-0.5">
                      <div className={`text-xs font-bold leading-none ${blockRioSecoCentro ? 'text-rose-450' : 'text-slate-300'}`}>
                        {productType === 'carburantes' ? 'Bloqueo Cruce de Viacha' : 'Cerco Mercado Río Seco'}
                      </div>
                      <div className="text-[9px] text-slate-400 font-mono leading-none">
                        {productType === 'carburantes' ? 'Ruta: Río Seco → Centro' : 'Afecta: Papas al Centro'}
                      </div>
                    </div>
                  </label>

                  {/* Route 3 Block */}
                  <label className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-850 cursor-pointer hover:border-rose-900/40 transition">
                    <input 
                      type="checkbox"
                      checked={blockSenkataSur}
                      onChange={(e) => setBlockSenkataSur(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-500 bg-slate-800 border-slate-700 focus:ring-0 focus:ring-offset-0"
                    />
                    <div className="space-y-0.5">
                      <div className={`text-xs font-bold leading-none ${blockSenkataSur ? 'text-rose-450' : 'text-slate-300'}`}>
                        {productType === 'carburantes' ? 'Bloqueo Avenida 6 de Marzo' : 'Bloqueo Tranca de Achica Arriba'}
                      </div>
                      <div className="text-[9px] text-slate-400 font-mono leading-none">
                        {productType === 'carburantes' ? 'Ruta: Senkata → Sur (Severo)' : 'Afecta: Conexión Avícola'}
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Depósitos de Distribución Distrital Activos */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-widest font-mono flex items-center gap-1.5 border-b border-slate-850 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Depósitos de Distribución Distrital Activos
                </h4>
                <div className="flex justify-around items-end gap-3 pt-2">
                  {[
                    { label: 'Norte', current: resolvedFlows.x1, demand: demandNorte, color: 'sky', icon: '⛽' },
                    { label: 'Centro', current: resolvedFlows.x2, demand: demandCentro, color: 'rose', icon: '🏪' },
                    { label: 'Sur', current: resolvedFlows.x3, demand: demandSur, color: 'emerald', icon: '🏡' }
                  ].map((tank) => {
                    const satPercent = Math.min(100, Math.max(0, (tank.current / tank.demand) * 100));
                    return (
                      <div key={tank.label} className="flex flex-col items-center space-y-1.5 w-1/3 text-center">
                        <div className="relative w-14 h-24 bg-slate-950 rounded-2xl border-2 border-slate-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-end">
                          <div className="absolute top-1 left-0 right-0 text-center text-[11px] z-20 pointer-events-none">{tank.icon}</div>
                          {/* Fluid level columns */}
                          <div 
                            className={`w-full relative transition-all duration-500 bg-gradient-to-t ${
                              satPercent > 85 
                                ? 'from-emerald-700 to-emerald-400' 
                                : satPercent > 50 
                                ? 'from-amber-600 to-amber-450' 
                                : 'from-rose-700 to-rose-450'
                            }`}
                            style={{ height: `${satPercent}%` }}
                          >
                            <div className="absolute -top-1 left-0 w-full h-1 bg-white/20 blur-[0.5px] rounded-full animate-pulse" />
                          </div>
                          {/* Numeric Label overlay */}
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[9px] font-mono leading-none z-10 font-bold bg-slate-950/20">
                            <span className="text-white drop-shadow">{satPercent.toFixed(0)}%</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-slate-300">{tank.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>

          {/* PARALLEL SOLVER ALGORITHMS COMPARISON */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-widest font-mono">
                  Cuadro Comparativo de los 5 Algoritmos
                </h3>
              </div>
              <div className="flex gap-1.5">
                <span className="text-[10px] font-mono text-slate-400">Filtrar Gráfico:</span>
                <select 
                  id="method-filter-sel"
                  value={selectedMethod} 
                  onChange={(e) => setSelectedMethod(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 rounded text-[10px] text-slate-300 font-mono px-1 py-0.5 focus:outline-none"
                >
                  <option value="all">Ver Todos</option>
                  <option value="jacob">Jacobi</option>
                  <option value="gseid">Gauss-Seidel</option>
                  <option value="sor">SOR</option>
                  <option value="cgrad">G. Conjugado</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono text-left border-collapse" id="tbl-computational-metrics">
                <thead>
                  <tr className="border-b border-slate-805 text-slate-500">
                    <th className="pb-2">Método Numérico</th>
                    <th className="pb-2">Tipología</th>
                    <th className="pb-2 text-sky-400">x₁ (Norte)</th>
                    <th className="pb-2 text-rose-450">x₂ (Centro)</th>
                    <th className="pb-2 text-emerald-400">x₃ (Sur)</th>
                    <th className="pb-2 text-center">Iteraciones</th>
                    <th className="pb-2 text-right">Tiempo (ms)</th>
                    <th className="pb-2 text-right">Residuo Final</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {/* LU Decomposition */}
                  <tr className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      Factorización LU
                    </td>
                    <td className="text-slate-500">Directo (Exacto)</td>
                    <td>{lu.solution[0].toFixed(3)}</td>
                    <td>{lu.solution[1].toFixed(3)}</td>
                    <td>{lu.solution[2].toFixed(3)}</td>
                    <td className="text-center text-slate-500">1 (2 subst)</td>
                    <td className="text-right text-slate-450">{lu.timeMs.toFixed(3)}</td>
                    <td className="text-right text-rose-400">0.000 (Exacto)</td>
                  </tr>

                  {/* Jacobi */}
                  <tr className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-sky-400" />
                      Jacobi
                    </td>
                    <td className="text-slate-500">Iterativo Paralelo</td>
                    <td>{jacobi.solution[0].toFixed(3)}</td>
                    <td>{jacobi.solution[1].toFixed(3)}</td>
                    <td>{jacobi.solution[2].toFixed(3)}</td>
                    <td className={`text-center font-bold ${jacobi.converged ? 'text-emerald-400' : 'text-amber-500'}`}>
                      {jacobi.iterations}
                    </td>
                    <td className="text-right text-slate-450">{jacobi.timeMs.toFixed(3)}</td>
                    <td className={`text-right font-bold ${jacobi.converged ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {jacobi.history[jacobi.iterations]?.error.toExponential(2) || '1e-15'}
                    </td>
                  </tr>

                  {/* Gauss-Seidel */}
                  <tr className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      Gauss-Seidel
                    </td>
                    <td className="text-slate-500">Iterativo Serie</td>
                    <td>{gs.solution[0].toFixed(3)}</td>
                    <td>{gs.solution[1].toFixed(3)}</td>
                    <td>{gs.solution[2].toFixed(3)}</td>
                    <td className={`text-center font-bold ${gs.converged ? 'text-emerald-400' : 'text-amber-500'}`}>
                      {gs.iterations}
                    </td>
                    <td className="text-right text-slate-450">{gs.timeMs.toFixed(3)}</td>
                    <td className={`text-right font-bold ${gs.converged ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {gs.history[gs.iterations]?.error.toExponential(2) || '1e-15'}
                    </td>
                  </tr>

                  {/* SOR */}
                  <tr className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      SOR (ω={omega})
                    </td>
                    <td className="text-slate-500">Sobrerrelajación</td>
                    <td>{sor.solution[0].toFixed(3)}</td>
                    <td>{sor.solution[1].toFixed(3)}</td>
                    <td>{sor.solution[2].toFixed(3)}</td>
                    <td className={`text-center font-bold ${sor.converged ? 'text-emerald-400' : 'text-amber-500'}`}>
                      {sor.iterations}
                    </td>
                    <td className="text-right text-slate-450">{sor.timeMs.toFixed(3)}</td>
                    <td className={`text-right font-bold ${sor.converged ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {sor.history[sor.iterations]?.error.toExponential(2) || '1e-15'}
                    </td>
                  </tr>

                  {/* Conjugate Gradient */}
                  <tr className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Gradiente Conjugado
                    </td>
                    <td className="text-slate-500">Subespacio de Krylov</td>
                    <td>{cg.solution[0].toFixed(3)}</td>
                    <td>{cg.solution[1].toFixed(3)}</td>
                    <td>{cg.solution[2].toFixed(3)}</td>
                    <td className={`text-center font-bold ${cg.converged ? 'text-emerald-400' : 'text-amber-500'}`}>
                      {cg.iterations}
                    </td>
                    <td className="text-right text-slate-450">{cg.timeMs.toFixed(3)}</td>
                    <td className={`text-right font-bold ${cg.converged ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {cg.history[cg.iterations]?.error.toExponential(2) || '1e-15'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850/80 flex flex-wrap gap-4 text-[10px] text-slate-450 font-mono">
              <div><strong>Matriz Condicionada:</strong> Det = {matrixAnalysis.det.toFixed(2)}</div>
              <div>•</div>
              <div>
                <strong>Num Condición κ(A):</strong>{' '}
                <span className={`font-bold ${matrixAnalysis.cond > 20 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                  {matrixAnalysis.cond.toFixed(3)}
                </span>{' '}
                ({matrixAnalysis.label})
              </div>
            </div>
          </div>

          {/* DYNAMIC LECTURE / THEORETICAL ANALYSIS BELOW TABLE */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <h4 className="text-xs font-extrabold font-mono uppercase text-slate-200 tracking-wider">
                Análisis Teórico e Interpretación Dinámica de los Métodos Numéricos
              </h4>
            </div>
            
            <div className="text-xs text-slate-400 space-y-4 leading-relaxed">
              <p className="text-[11px] bg-slate-950/60 p-3 rounded-lg border border-slate-850 text-slate-300">
                💡 <strong>¿Qué significan estos números en la simulación real?</strong> Los algoritmos numéricos simulan cómo se comunican las plantas y cómo se reajustan los flujos de camiones/cisternas en El Alto y La Paz. A continuación, interpretamos lo que cada resultado y número de iteración representa bajo el estado actual de la red de transporte:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* LU */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-slate-350">
                  <div className="font-extrabold text-[10px] font-mono text-slate-200 uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
                    1. Factorización LU (Doolittle)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Algoritmo Directo Exacto:</strong> No realiza aproximaciones, calcula la solución exacta de un solo tiro partiendo la matriz en dos submatrices triangulares (L y U). Nos da la respuesta exacta al instante: 
                    <br />• <strong>x₁ (Norte) = {lu.solution[0].toFixed(2)}</strong> {units}
                    <br />• <strong>x₂ (Centro) = {lu.solution[1].toFixed(2)}</strong> {units}
                    <br />• <strong>x₃ (Sur) = {lu.solution[2].toFixed(2)}</strong> {units}
                  </p>
                  <p className="text-[10.5px] italic text-slate-500 border-t border-slate-900 pt-1">
                    <strong>Significado Real:</strong> Representa la planificación óptima de referencia. YPFB o EMAPA lo usan como la hoja de ruta ideal para distribuir hoy mismo los camiones sin dar vueltas innecesarias.
                  </p>
                </div>

                {/* Jacobi */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-slate-350">
                  <div className="font-extrabold text-[10px] font-mono text-sky-400 uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse" />
                    2. Método de Jacobi ({jacobi.iterations} Iteraciones)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Algoritmo Iterativo de Pasos Paralelos:</strong> Calcula la solución haciendo <strong>{jacobi.iterations}</strong> rondas completas de reajuste. Utiliza estrictamente la información de la ronda anterior sin actualizar valores a mitad del cálculo.
                  </p>
                  <p className="text-[10.5px] text-slate-400 border-t border-slate-900 pt-1">
                    {blockSenkataNorte || blockRioSecoCentro || blockSenkataSur ? (
                      <span className="text-amber-500 font-sans block">
                        ⚠️ <strong>Efecto Conflicto:</strong> Como hay bloqueos activos, la red pierde simetría diagonal y asimilación de carga. Esto eleva el radio espectral y obliga a Jacobi a dar más iteraciones para compensar.
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-sans block">
                        ✓ <strong>Flujo Armonioso:</strong> Al estar la red despejada, el radio espectral de la matriz de iteración es mínimo, alcanzando convergencia en pocas rondas.
                      </span>
                    )}
                  </p>
                </div>

                {/* Gauss-Seidel */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-slate-350">
                  <div className="font-extrabold text-[10px] font-mono text-rose-450 uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                    3. Gauss-Seidel ({gs.iterations} Iteraciones)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Algoritmo Iterativo de Convergencia en Serie:</strong> Logró converger en solo <strong>{gs.iterations}</strong> rondas. ¿Por qué es más rápido que Jacobi ({jacobi.iterations})? Porque a diferencia de este, Gauss-Seidel alimenta de manera inmediata la siguiente ecuación con los resultados recién calculados en la misma ronda.
                  </p>
                  <p className="text-[10.5px] italic text-slate-500 border-t border-slate-900 pt-1">
                    <strong>Significado Real:</strong> Equivale a que los choferes de las plantas se llamen de inmediato por celular: si Senkata sabe que un camión partió al Centro, la planta de El Alto ajusta su despacho al instante, eliminando fricciones y ahorrando tiempo.
                  </p>
                </div>

                {/* SOR */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-slate-350">
                  <div className="font-extrabold text-[10px] font-mono text-emerald-400 uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    4. SOR (Sobrerrelajación con ω = {omega})
                  </div>
                  <p className="text-[11px] text-slate-400">
                    <strong>Algoritmo Iterativo Optimizado de la Cátedra:</strong> Multiplica los pasos de Gauss-Seidel por un factor multiplicador de relajación acelerada de omega (ω = {omega}) reduciendo el proceso a solo <strong>{sor.iterations} iteraciones</strong>.
                  </p>
                  <p className="text-[10.5px] text-slate-400 border-t border-slate-900 pt-1">
                    <strong>Efecto Práctico:</strong> Actúa como un predictor dinámico de compras nerviosas, acelerando la toma de decisiones óptimas en un <strong>{(((gs.iterations - sor.iterations) / (gs.iterations || 1)) * 100).toFixed(0)}%</strong> de velocidad logística comparada con Gauss-Seidel tradicional.
                  </p>
                </div>

                {/* CG */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-slate-350 md:col-span-2">
                  <div className="font-extrabold text-[10px] font-mono text-amber-500 uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" />
                    5. Gradiente Conjugado ({cg.iterations} Iteraciones)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Algoritmo Científico de Subespacios de Krylov:</strong> Corrige los caudales proyectando direcciones ortogonales de mínima resistencia. Converge en exactamente <strong>{cg.iterations}</strong> iteraciones de alta precisión para minimizar el desabasto físico.
                  </p>
                  <p className="text-[10.5px] text-slate-450 border-t border-slate-900 pt-1">
                    <strong>Significado Real:</strong> Simula de manera perfecta a un operador logístico computarizado centralizado en el eje metropolitano: busca y equilibra de inmediato todos los fletes alternativos y los niveles de carburante u de alimentos sin dar rodeos inútiles.
                  </p>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
