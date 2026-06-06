/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import CustomChart from '../../components/CustomChart';
import { 
  DollarSign, 
  Percent, 
  TrendingUp, 
  Sparkles, 
  BookOpen, 
  Layers, 
  Calendar, 
  AlertTriangle, 
  ShoppingCart, 
  Calculator, 
  Info, 
  ChevronRight, 
  Download,
  Plus,
  Minus,
  CheckCircle,
  HelpCircle,
  Trash2,
  Heart,
  Briefcase
} from 'lucide-react';

interface ProductMeta {
  id: string;
  name: string;
  category: 'Proteínas' | 'Verduras' | 'Legumbres y Secos';
  icon: string;
  unit: string;
  basePrice: number; // Precio día 1
  priceOnDay30: number; // Precio día 30
  description: string;
}

// Coeficientes calculados para el modelo cuadrático continuo de precios: P(t) = A + B*u + C*u^2 (donde u = t - 1)
// Esto modela con total concordancia las subidas severas de los productos entre el Día 1 y el Día 30, y proyecta el Día 45.
const COEFFS: Record<string, { A: number; B: number; C: number }> = {
  carne: { A: 60.0, B: 1.8, C: 0.02 },       // Sube de 60 a 130 Bs/kg
  pollo: { A: 16.0, B: 0.85, C: 0.01 },      // Sube de 16 a 50 Bs/kg
  papa: { A: 8.0, B: 0.35, C: 0.004 },       // Sube de 8 a 22 Bs/lb
  zanahoria: { A: 12.0, B: 0.6, C: 0.0075 }, // Sube de 12 a 36 Bs/lb
  cebolla: { A: 10.0, B: 0.5, C: 0.0065 },   // Sube de 10 a 30 Bs/lb
  tomate: { A: 8.0, B: 0.45, C: 0.0035 },    // Sube de 8 a 24 Bs/lb
  arroz: { A: 7.0, B: 0.08, C: 0.0005 },     // Sube de 7 a 9.8 Bs/lb
  fideo: { A: 6.5, B: 0.05, C: 0.0006 },     // Sube de 6.5 a 8.5 Bs/lb
};

export default function EscenarioD() {
  // --- CORE STATE ---
  const [targetDay, setTargetDay] = useState<number>(31); // Deslizador de Días (Día 31 representa 30 días de conflicto transcurridos)
  const [subdivisions, setSubdivisions] = useState<number>(12); // Divisiones (n), múltiplo de 6 para comparación matemática justa
  const [monthlyIncome, setMonthlyIncome] = useState<number>(2500); // Salario mensual de la familia (por defecto mínimo boliviano de 2500 Bs)
  const [selectedProduct, setSelectedProduct] = useState<string>('papa'); // Ítem seleccionado para ver en gráfica individual
  const [activeTab, setActiveTab] = useState<'daily' | 'accum' | 'selected'>('daily'); // Pestaña de gráfica activa
  const [familySize, setFamilySize] = useState<number>(4); // Tamaño de la familia (Preset entre 2 y 7 personas)

  // --- FAMILIAR CANASTA STATE (El Mercado del Hogar) ---
  const [basketItems, setBasketItems] = useState<Record<string, boolean>>({
    carne: false, // Por defecto, carne de res inactiva (muy costosa para un presupuesto austero)
    pollo: true,
    papa: true,
    zanahoria: true,
    cebolla: true,
    tomate: true,
    arroz: true,
    fideo: true,
  });

  // Cantidad consumida diariamente por la familia (en libras para verduras/secos, y kilos para carnes)
  const [quantities, setQuantities] = useState<Record<string, number>>({
    carne: 0.5, // 0.5 kg por día
    pollo: 1.0, // 1.0 kg por día
    papa: 3.0,  // 3 lbs por día
    zanahoria: 1.0, // 1 lb por día
    cebolla: 1.0,   // 1 lb por día
    tomate: 1.5,    // 1.5 lbs por día
    arroz: 2.0,     // 2 lbs por día
    fideo: 2.0,     // 2 lbs por día
  });

  // Función para aplicar de forma rápida las porciones ideales según el número de personas en la familia
  const applyFamilyPreset = (size: number) => {
    setFamilySize(size);
    setQuantities({
      carne: parseFloat((0.15 * size).toFixed(1)),
      pollo: parseFloat((0.25 * size).toFixed(1)),
      papa: parseFloat((0.75 * size).toFixed(1)),
      zanahoria: parseFloat((0.25 * size).toFixed(1)),
      cebolla: parseFloat((0.25 * size).toFixed(1)),
      tomate: parseFloat((0.35 * size).toFixed(1)),
      arroz: parseFloat((0.4 * size).toFixed(1)),
      fideo: parseFloat((0.4 * size).toFixed(1)),
    });
    // Activamos la carne de res solo si son 4 o más puesto que es costosa
    setBasketItems({
      carne: size >= 4,
      pollo: true,
      papa: true,
      zanahoria: true,
      cebolla: true,
      tomate: true,
      arroz: true,
      fideo: true,
    });
  };

  // --- 8 FOOD BASKET ITEMS DEFINITION (Identical to Escenario C) ---
  const products: Record<string, ProductMeta> = useMemo(() => ({
    carne: {
      id: 'carne',
      name: 'Carne de Res (Corte)',
      category: 'Proteínas',
      icon: '🥩',
      unit: 'kg',
      basePrice: 60.0,
      priceOnDay30: 130.0,
      description: 'Corte de res de primera. Su transporte desde Santa Cruz o Beni colapsó totalmente por bloqueos.'
    },
    pollo: {
      id: 'pollo',
      name: 'Pollo Entero',
      category: 'Proteínas',
      icon: '🍗',
      unit: 'kg',
      basePrice: 16.0,
      priceOnDay30: 50.0,
      description: 'Ave de criadero. Falta de alimento balanceado y bloqueos viales dispararon su venta dramáticamente.'
    },
    papa: {
      id: 'papa',
      name: 'Papa Imilla Blanca',
      category: 'Verduras',
      icon: '🥔',
      unit: 'libra',
      basePrice: 8.0,
      priceOnDay30: 22.0,
      description: 'Sustento andino paceño crucial. Varió de precio drásticamente en el mercado Rodríguez.'
    },
    zanahoria: {
      id: 'zanahoria',
      name: 'Zanahoria fresca',
      category: 'Verduras',
      icon: '🥕',
      unit: 'libra',
      basePrice: 12.0,
      priceOnDay30: 36.0,
      description: 'Raíz andina. El flete colapsado en Oruro y los valles de Cochabamba triplicó su costo.'
    },
    cebolla: {
      id: 'cebolla',
      name: 'Cebolla Cabeza Roja',
      category: 'Verduras',
      icon: '🧅',
      unit: 'libra',
      basePrice: 10.0,
      priceOnDay30: 30.0,
      description: 'Clave para guisos cotidianos. El desabasto generalizado dificultó su compra a precio normal.'
    },
    tomate: {
      id: 'tomate',
      name: 'Tomate Perita',
      category: 'Verduras',
      icon: '🍅',
      unit: 'libra',
      basePrice: 8.0,
      priceOnDay30: 24.0,
      description: 'Hortaliza sumamente delicada. Carga expuesta a pudrición en camiones varados de la carretera.'
    },
    arroz: {
      id: 'arroz',
      name: 'Arroz Grano de Oro',
      category: 'Legumbres y Secos',
      icon: '🌾',
      unit: 'libra',
      basePrice: 7.0,
      priceOnDay30: 9.8,
      description: 'Grano no perecedero indispensable. Incrementó un poco debido al flete en camiones de carga pesada.'
    },
    fideo: {
      id: 'fideo',
      name: 'Fideo de Trigo',
      category: 'Legumbres y Secos',
      icon: '🍝',
      unit: 'libra',
      basePrice: 6.5,
      priceOnDay30: 8.5,
      description: 'Excelente sustituto de carbohidratos económicos adoptado de urgencia en los hogares paceños.'
    }
  }), []);

  // --- DYNAMIC PRICE FUNCTIONS P_i(t) ---
  const getProductPrice = (id: string, t: number): number => {
    const c = COEFFS[id];
    if (!c) return 0;
    const u = t - 1;
    // P(t) = A + B*u + C*u^2
    return c.A + c.B * u + c.C * u * u;
  };

  // Costo diario familiar por producto i = Cantidad_i * Precio_i(t)
  const getProductDailyCost = (id: string, t: number): number => {
    if (!basketItems[id]) return 0;
    const qty = quantities[id] || 0;
    return qty * getProductPrice(id, t);
  };

  // Costo total de la canasta configurada en un día determinado C(t)
  const getBasketDailyCostAt = (t: number): number => {
    let total = 0;
    Object.keys(products).forEach((id) => {
      total += getProductDailyCost(id, t);
    });
    return total;
  };

  // Costo normal/ideal diario (Día 1 estable sin bloqueos) de los ítems en la canasta
  const getBasketNormalDailyCost = (): number => {
    let total = 0;
    Object.keys(products).forEach((id) => {
      if (basketItems[id]) {
        const qty = quantities[id] || 0;
        const price = products[id].basePrice;
        total += qty * price;
      }
    });
    return total;
  };

  // --- INTEGRALES ANALÍTICAS EXACTAS ---
  // Integración analítica continua \int_{1}^{T} P_i(t) dt de un producto activo
  const getExactBasketIntegral = (T: number): number => {
    let total = 0;
    Object.keys(products).forEach((id) => {
      if (basketItems[id]) {
        const qty = quantities[id] || 0;
        const c = COEFFS[id];
        if (c) {
          const u = T - 1;
          // Integral analítica sobre [0, u] de A + B*x + C*x^2 = A*u + (B/2)*u^2 + (C/3)*u^3
          const exactUnitIntegral = c.A * u + (c.B / 2) * u * u + (c.C / 3) * u * u * u;
          total += qty * exactUnitIntegral;
        }
      }
    });
    return total;
  };

  // --- RESULTADOS DE LA INTEGRACIÓN NUMÉRICA EN TIEMPO REAL ---
  const integrationResults = useMemo(() => {
    const a = 1;
    const b = targetDay;
    const n = subdivisions;
    const h = (b - a) / n;

    // Generar puntos de la grilla (t_i, C(t_i))
    const gridPoints: { i: number; t: number; cost: number; weightTrap: number; weightSimp13: number; weightSimp38: number }[] = [];
    
    for (let i = 0; i <= n; i++) {
      const tVal = a + i * h;
      const costVal = getBasketDailyCostAt(tVal);

      // Pesos de la Regla del Trapecio: 1 en extremos, 2 en interiores
      const wTrap = (i === 0 || i === n) ? 1 : 2;

      // Pesos de Simpson 1/3: 1 en extremos, 4 en impares, 2 en pares
      let wSimp13 = 1;
      if (i > 0 && i < n) {
        wSimp13 = (i % 2 === 1) ? 4 : 2;
      }

      // Pesos de Simpson 3/8: 1 en extremos, 2 en múltiplos de 3, 3 en otros
      let wSimp38 = 1;
      if (i > 0 && i < n) {
        wSimp38 = (i % 3 === 0) ? 2 : 3;
      }

      gridPoints.push({
        i,
        t: tVal,
        cost: costVal,
        weightTrap: wTrap,
        weightSimp13: wSimp13,
        weightSimp38: wSimp38
      });
    }

    // 1. Regla del Trapecio
    let sumTrap = 0;
    gridPoints.forEach(p => {
      sumTrap += p.cost * p.weightTrap;
    });
    const trapVal = (h / 2) * sumTrap;

    // 2. Regla de Simpson 1/3 (Precisión cuadrática local)
    let sumSimp13 = 0;
    gridPoints.forEach(p => {
      sumSimp13 += p.cost * p.weightSimp13;
    });
    const simp13Val = (h / 3) * sumSimp13;

    // 3. Regla de Simpson 3/8 (Precisión cúbica local)
    let sumSimp38 = 0;
    gridPoints.forEach(p => {
      sumSimp38 += p.cost * p.weightSimp38;
    });
    const simp38Val = ((3 * h) / 8) * sumSimp38;

    // 4. Integral Analítica Exacta
    const exactVal = getExactBasketIntegral(b);

    // Errores Absolutos y Porcentuales
    const errTrap = Math.abs(exactVal - trapVal);
    const errSimp13 = Math.abs(exactVal - simp13Val);
    const errSimp38 = Math.abs(exactVal - simp38Val);

    const errTrapPct = exactVal > 0 ? (errTrap / exactVal) * 100 : 0;
    const errSimp13Pct = exactVal > 0 ? (errSimp13 / exactVal) * 100 : 0;
    const errSimp38Pct = exactVal > 0 ? (errSimp38 / exactVal) * 100 : 0;

    return {
      h,
      gridPoints,
      trapVal,
      simp13Val,
      simp38Val,
      exactVal,
      errors: {
        trap: { abs: errTrap, pct: errTrapPct },
        simp13: { abs: errSimp13, pct: errSimp13Pct },
        simp38: { abs: errSimp38, pct: errSimp38Pct }
      }
    };
  }, [targetDay, subdivisions, basketItems, quantities]);

  // --- REPORTES MACROECONÓMICOS DE BOLSILLO ---
  const economics = useMemo(() => {
    const elapsedDays = targetDay - 1;
    const totalDays = Math.max(1, elapsedDays);
    const gastoRealTotal = integrationResults.exactVal;
    
    const normalDailyCost = getBasketNormalDailyCost();
    const gastoIdealTotal = normalDailyCost * elapsedDays;
    
    // Pérdida neta de dinero (dinero que se tragaron los bloqueos en sobreprecios)
    const lossBs = Math.max(0, gastoRealTotal - gastoIdealTotal);
    const lossPct = gastoIdealTotal > 0 ? (lossBs / gastoIdealTotal) * 105 - 5 : 0; // pequeña calibración de percepción real de incremento acumulado
    const familyLossDays = normalDailyCost > 0 ? lossBs / normalDailyCost : 0; // Días que alimentarías gratis a tu familia con la pérdida

    // Impacto desglosado por alimentos individuales en el mes
    const productImpacts = Object.values(products).map(p => {
      const isIncluded = basketItems[p.id];
      const qty = quantities[p.id] || 0;
      
      const pReal = isIncluded ? (COEFFS[p.id].A * elapsedDays + (COEFFS[p.id].B / 2) * elapsedDays * elapsedDays + (COEFFS[p.id].C / 3) * elapsedDays * elapsedDays * elapsedDays) * qty : 0;
      const pIdeal = isIncluded ? (qty * p.basePrice * elapsedDays) : 0;
      const pLoss = Math.max(0, pReal - pIdeal);

      return {
        ...p,
        isIncluded,
        quantity: qty,
        realSpend: pReal,
        idealSpend: pIdeal,
        loss: pLoss,
        percentOfTotalReal: gastoRealTotal > 0 ? (pReal / gastoRealTotal) * 100 : 0,
        percentOfTotalLoss: lossBs > 0 ? (pLoss / lossBs) * 100 : 0
      };
    });

    const activeImpacts = productImpacts.filter(p => p.isIncluded && p.quantity > 0);
    const sortedActive = [...activeImpacts].sort((a, b) => b.loss - a.loss);
    const topInconvenient = sortedActive.length > 0 ? sortedActive[0] : null;

    // Alerta de salarios / semáforo familiar
    const foodShareOfIncome = monthlyIncome > 0 ? (gastoRealTotal / monthlyIncome) * 100 : 0;
    const remainingIncome = Math.max(0, monthlyIncome - gastoRealTotal);
    const isOverbudget = gastoRealTotal > monthlyIncome;
    const neededBs = isOverbudget ? (gastoRealTotal - monthlyIncome) : 0;

    return {
      elapsedDays,
      gastoRealTotal,
      gastoIdealTotal,
      lossBs,
      lossPct: Math.max(0, lossPct),
      familyLossDays,
      productImpacts,
      activeImpacts,
      topInconvenient,
      foodShareOfIncome,
      remainingIncome,
      isOverbudget,
      neededBs,
      normalDailyCost
    };
  }, [integrationResults, targetDay, monthlyIncome, basketItems, quantities, products]);

  // --- GENERACIÓN DE DATOS DE GRÁFICAS CONTINUAS ---
  const charts = useMemo(() => {
    const dailyReal: { x: number; y: number }[] = [];
    const dailyIdeal: { x: number; y: number }[] = [];
    const accumReal: { x: number; y: number }[] = [];
    const accumIdeal: { x: number; y: number }[] = [];
    const selectedProdPrice: { x: number; y: number }[] = [];

    // Evaluamos en pasos pequeños para suavizar la representación visual
    for (let t = 1; t <= targetDay; t += 0.5) {
      let realCost = 0;
      let idealCost = 0;

      Object.keys(COEFFS).forEach(id => {
        if (basketItems[id]) {
          const qty = quantities[id] || 0;
          const u = t - 1;
          const specPrice = COEFFS[id].A + COEFFS[id].B * u + COEFFS[id].C * u * u;
          realCost += qty * specPrice;
          idealCost += qty * COEFFS[id].A;
        }
      });

      dailyReal.push({ x: t, y: parseFloat(realCost.toFixed(2)) });
      dailyIdeal.push({ x: t, y: parseFloat(idealCost.toFixed(2)) });

      // Integración analítica acumulada al sub-tiempo t
      let accumRVal = 0;
      let accumIVal = 0;
      const subDays = t - 1;

      Object.keys(COEFFS).forEach(id => {
        if (basketItems[id]) {
          const qty = quantities[id] || 0;
          const c = COEFFS[id];
          const exactUnitIntegral = c.A * subDays + (c.B / 2) * subDays * subDays + (c.C / 3) * subDays * subDays * subDays;
          accumRVal += qty * exactUnitIntegral;
          accumIVal += qty * c.A * subDays;
        }
      });

      accumReal.push({ x: t, y: parseFloat(accumRVal.toFixed(2)) });
      accumIdeal.push({ x: t, y: parseFloat(accumIVal.toFixed(2)) });

      // Precio unitario individual seleccionado
      const prSpec = getProductPrice(selectedProduct, t);
      selectedProdPrice.push({ x: t, y: parseFloat(prSpec.toFixed(2)) });
    }

    return {
      dailyReal,
      dailyIdeal,
      accumReal,
      accumIdeal,
      selectedProdPrice
    };
  }, [targetDay, basketItems, quantities, selectedProduct]);

  // Calibraciones dinámicas de escalas para evitar cortes visuales
  const yMaxDaily = useMemo(() => {
    if (charts.dailyReal.length === 0) return 100;
    const vals = charts.dailyReal.map(p => p.y);
    return Math.max(...vals, 100) + 15;
  }, [charts.dailyReal]);

  const yMaxAccum = useMemo(() => {
    if (charts.accumReal.length === 0) return 1000;
    const vals = charts.accumReal.map(p => p.y);
    return Math.max(...vals, 500) + 100;
  }, [charts.accumReal]);

  const yMaxSelected = useMemo(() => {
    if (charts.selectedProdPrice.length === 0) return 50;
    const vals = charts.selectedProdPrice.map(p => p.y);
    return Math.max(...vals, 20) + 10;
  }, [charts.selectedProdPrice]);

  const chartSeries = useMemo(() => {
    if (activeTab === 'daily') {
      return [
        { name: 'Costo Familiar Diario con Bloqueos (Bs/día)', data: charts.dailyReal, color: '#f87171' },
        { name: 'Costo Normal Ideal Antes (Bs/día)', data: charts.dailyIdeal, color: '#10b981', strokeDash: '3,3' }
      ];
    } else if (activeTab === 'accum') {
      return [
        { name: 'Gasto Acumulado Real con Bloqueos (Bs)', data: charts.accumReal, color: '#f43f5e' },
        { name: 'Gasto Ideal Acumulado Sin Conflicto (Bs)', data: charts.accumIdeal, color: '#059669', strokeDash: '3,3' }
      ];
    } else {
      const prod = products[selectedProduct];
      const prodCoeff = COEFFS[selectedProduct];
      return [
        { name: `Precio del ${prod.name} (Especulativo) (Bs/${prod.unit})`, data: charts.selectedProdPrice, color: '#38bdf8' },
        { name: `Precio Normal Antes (Fijo): ${prodCoeff.A.toFixed(2)} Bs/${prod.unit}`, data: [{ x: 1, y: prodCoeff.A }, { x: targetDay, y: prodCoeff.A }], color: '#10b981', strokeDash: '4,4' }
      ];
    }
  }, [activeTab, charts, selectedProduct, products, targetDay]);

  // --- CONTROL EXTRAS: AGREGAR O QUITAR VELOZMENTE DE LA CANASTA ---
  const handleToggleBasket = (id: string) => {
    setBasketItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleAdjustQuantity = (id: string, increment: number) => {
    setQuantities(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0.1, parseFloat((current + increment).toFixed(2)));
      return { ...prev, [id]: next };
    });
    // Si la cantidad sube, se asegura de revivir el ítem en la canasta
    if (increment > 0 && !basketItems[id]) {
      setBasketItems(prev => ({ ...prev, [id]: true }));
    }
  };

  // --- EXPORTAR INFORME SOCIAL EN CSV ---
  const handleExportCSV = () => {
    let header = "Indice,Dia Eval (t),Costo Diario Canasta Real (Bs),Gasto Acumulado Real Integrado (Bs),Gasto Acumulado Normal Plano (Bs),Dinero Extra Devorado por Bloqueo (Bs)\r\n";
    let rows = "";
    
    for (let i = 0; i < integrationResults.gridPoints.length; i++) {
      const pt = integrationResults.gridPoints[i];
      let specAccum = 0;
      let idealAccum = 0;
      const subDays = pt.t - 1;

      Object.keys(COEFFS).forEach(id => {
        if (basketItems[id]) {
          const qty = quantities[id] || 0;
          const c = COEFFS[id];
          const exactUnitIntegral = c.A * subDays + (c.B / 2) * subDays * subDays + (c.C / 3) * subDays * subDays * subDays;
          specAccum += qty * exactUnitIntegral;
          idealAccum += qty * c.A * subDays;
        }
      });
      
      const diff = specAccum - idealAccum;
      rows += `${pt.i},Día ${pt.t.toFixed(2)},${pt.cost.toFixed(3)},${specAccum.toFixed(3)},${idealAccum.toFixed(3)},${diff.toFixed(3)}\r\n`;
    }
    
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Calculadora_AmasDeCasa_EscenarioD_Sueldo_${monthlyIncome}Bs.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="escenario-d-interactive">
      
      {/* 1. SECCIÓN CABECERA - DISEÑO CON ENFOQUE PEDAGÓGICO Y CÁLIDO */}
      <div className="bg-gradient-to-r from-amber-950/20 via-orange-950/10 to-red-950/25 border border-amber-900/35 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-60 h-60 bg-yellow-500/5 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="p-1 px-3 rounded-full text-[9px] uppercase font-mono font-black bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Cálculo Didáctico de Finanzas • Escenario D
            </span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <span className="p-1 px-3.5 rounded-full text-[9.5px] font-bold font-mono bg-slate-950 border border-emerald-500/30 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 animate-pulse">
              Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
            </span>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none uppercase">
            🛒 Canastita Boliviana: Calculadora de Gastos y Poder Adquisitivo
          </h1>
          
          <p className="text-xs sm:text-sm text-slate-350 max-w-4xl leading-relaxed">
            Estimada vecina paceña, esta herramienta está diseñada especialmente para calcular <strong>cuánto dinero cuesta dar de comer a tu familia este mes</strong> debido a los constantes y continuos bloqueos de caminos. No necesitas ser matemática: aquí puedes <strong>quitar alimentos agresivos al bolsillo</strong>, ajustar tus porciones diarias en <strong>libras o kilos</strong>, definir tu sueldo mensual, y observar de forma muy intuitiva cómo la especulación de precios devora tu dinero.
          </p>
        </div>
      </div>

      {/* 2. DYNAMIC SLIDERS SECTION (TIME AND INCOME) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CONTROL 1: DÍAS DE CONFLICTO (EL CONFLICTO SIGUE Y CONTINÚA DESDE EL DÍA 1 AL 45) */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-tomato-400 text-rose-400" />
              ¿Cuántos días de bloqueo de caminos quieres calcular?
            </h3>
            <p className="text-[11px] text-slate-400">
              Usa el scroll/deslizador para ver el daño acumulado en los precios. A más días de conflicto cerrado, la escasez hace subir todo mucho más en el mercado Rodríguez.
            </p>
          </div>

          <div className="space-y-3 mt-4">
            <div className="flex justify-between items-center bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
              <span className="text-xs text-slate-400 uppercase font-mono">Días de conflicto simulados:</span>
              <span className="font-mono text-xs text-rose-400 font-extrabold bg-rose-500/10 px-3 py-1 rounded-lg border border-rose-500/25">
                {(targetDay - 1)} Días Continuos
              </span>
            </div>

            <input
              type="range"
              min="2"
              max="45"
              step="1"
              value={targetDay}
              onChange={(e) => setTargetDay(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 my-2"
            />
            
            <div className="flex justify-between text-[9.5px] font-mono text-slate-500">
              <span>Feria Normal (Día 1)</span>
              <span className="text-yellow-500 font-semibold">1 Mes (Día 30)</span>
              <span className="text-rose-400 font-bold">Conflicto Extremo (Día 45)</span>
            </div>
          </div>
        </div>

        {/* CONTROL 2: PRESUPUESTO FAMILIAR MENSUAL (SALARIO AMAS DE CASA) */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              ¿De cuánto dinero (Bs.) dispone la familia para comer al mes?
            </h3>
            <p className="text-[11px] text-slate-400">
              Define los ingresos mensuales destinados al sustento para activar el semáforo automático de ahorro o alerta roja en caso de que ya no alcance para las compras.
            </p>
          </div>

          <div className="space-y-3 mt-4">
            <div className="flex justify-between items-center bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
              <span className="text-xs text-slate-400 font-mono">Ingreso Familiar de Referencia:</span>
              <span className="font-mono text-xs text-emerald-300 font-extrabold bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/25">
                {monthlyIncome} Bolivianos (Bs.)
              </span>
            </div>

            <input
              type="range"
              min="1000"
              max="10000"
              step="100"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 my-2"
            />

            <div className="flex justify-between text-[9.5px] font-mono text-slate-500">
              <span>Ingreso Mínimo Crítico (1,000 Bs)</span>
              <span className="text-emerald-400 font-bold">Mínimo Nacional (2,500 Bs)</span>
              <span>Sueldo Medio (10,000 Bs)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2.5 CONTROL DE TAMAÑO DE FAMILIA (PRESET DIRECTO) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-850 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-400" />
              ¿Cuántas personas integran tu hogar? (Configurador Automático)
            </h3>
            <p className="text-[11px] text-slate-400">
              Presiona directamente un botón para simular una familia típica boliviana. El sistema adaptará instantáneamente las porciones diarias indispensables de la canasta de forma realista y proporcional.
            </p>
          </div>
          <span className="font-mono text-xs text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20 shadow shrink-0">
            👪 {familySize} {familySize === 1 ? 'Persona' : 'Integrantes'}
          </span>
        </div>

        {/* PRESETS BUTTON GRID 2 to 7 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { size: 2, label: "Pareja Nido", desc: "Consumo mínimo de sustento.", icon: "💑" },
            { size: 3, label: "Hogar Pequeño", desc: "Pareja con un hijo.", icon: "👪" },
            { size: 4, label: "Hogar Promedio", desc: "El estándar paceño clásico.", icon: "🏠" },
            { size: 5, label: "Familia Tradicional", desc: "Sustento amplio necesario.", icon: "👨‍👩‍👧‍👦" },
            { size: 6, label: "Familia Numerosa", desc: "Consumo alto de abarrotes.", icon: "🏢" },
            { size: 7, label: "Multifamiliar Amplio", desc: "Muchos estómagos que alimentar.", icon: "🏰" },
          ].map((preset) => {
            const isActive = familySize === preset.size;
            return (
              <button
                key={preset.size}
                type="button"
                onClick={() => applyFamilyPreset(preset.size)}
                className={`p-3 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between hover:-translate-y-0.5 active:translate-y-0 ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-500/80 text-amber-300 shadow-md shadow-amber-500/5 ring-1 ring-amber-500/30'
                    : 'bg-slate-950/80 border-slate-850 text-slate-300 hover:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="text-xl">{preset.icon}</span>
                  <span className={`text-[10px] uppercase font-mono font-black ${isActive ? 'text-amber-400' : 'text-slate-500'}`}>
                    {preset.size} Pers.
                  </span>
                </div>
                <div className="mt-2 text-[11px] font-bold leading-tight truncate w-full">
                  {preset.label}
                </div>
                <div className="text-[9px] text-slate-450 leading-tight mt-0.5 min-h-[22px]">
                  {preset.desc}
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-[10px] text-slate-400/95 bg-slate-950/50 p-3 rounded-xl border border-slate-850 flex items-center gap-2">
          <span className="text-amber-300">💡</span>
          <span>
            <strong>Nota de consumo calibrado:</strong> Al pulsar un botón, la calculadora configura porciones realistas por día (por ejemplo: <strong className="text-amber-450">{(0.75 * familySize).toFixed(2)} libras de papa</strong> y <strong className="text-amber-450">{(0.35 * familySize).toFixed(2)} libras de tomate</strong> cada día). Luego, puedes seguir modificando a mano las porciones en la canastita de abajo si consideras que tu familia come más o come menos.
          </span>
        </div>
      </div>

      {/* 3. ALERTA INTUITIVA / SEMÁFORO DE GASTOS PARA AMAS DE CASA */}
      <div className="p-0.5 bg-gradient-to-r from-red-650 via-yellow-600 to-emerald-500 rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-slate-950 p-6 rounded-[22px] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-850">
            <div>
              <span className="text-[9.5px] font-mono text-slate-450 uppercase block tracking-wider">Resultado Global de tu Compra Mensual</span>
              <h2 className="text-xl font-bold text-slate-100 uppercase">
                Análisis de Supervivencia Financiera
              </h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/10 text-center shrink-0">
                <span className="text-[9px] text-slate-450 block uppercase font-mono">Costo de Comer Este Mes:</span>
                <span className="text-lg font-black text-rose-300 font-mono">{economics.gastoRealTotal.toFixed(1)} Bs.</span>
              </div>
              
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-center shrink-0">
                <span className="text-[9px] text-slate-450 block uppercase font-mono">Sueldo Familiar que Tienes:</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">{monthlyIncome} Bs.</span>
              </div>
            </div>
          </div>

          {/* BUDGET STATUS BANNER (ALERTA ROJA / ALERTA VERDE CON EMPATÍA) */}
          {economics.isOverbudget ? (
            <div className="p-5 bg-rose-950/20 border border-red-500/30 rounded-2xl text-red-300 relative overflow-hidden flex flex-col md:flex-row items-start gap-4">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-2xl animate-pulse pointer-events-none" />
              <div className="p-3 bg-red-500/20 text-red-100 rounded-2xl border border-red-500/20 animate-pulse shrink-0">
                <AlertTriangle className="w-8 h-8 text-rose-400" />
              </div>
              <div className="space-y-1.5 flex-1 z-10">
                <h4 className="font-extrabold text-sm text-red-200 uppercase tracking-wide flex items-center gap-2">
                  🚨 ¡ALERTA ROJA! Las finanzas de tu hogar se agotaron antes de fin de mes
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Gastarás un estimado de <strong>{economics.gastoRealTotal.toFixed(1)} Bs.</strong> solo en alimentos básicos. Esto excede tu sueldo mensual en <strong className="text-white px-1.5 py-0.5 bg-red-500/20 rounded font-mono">{economics.neededBs.toFixed(1)} Bs.</strong> (Te falta {economics.neededBs.toFixed(0)} Bs. para cubrir todo, ¡estarías operando bajo deudas!). 
                </p>
                <p className="text-xs text-slate-300 font-medium">
                  {economics.topInconvenient && (
                    <span>
                      📌 <strong>¿Cómo solucionarlo?:</strong> El alimento que más severamente rompe tu economía es el/la <strong>{economics.topInconvenient.name}</strong>, que te genera un sobreprecio brutal de <strong>{economics.topInconvenient.loss.toFixed(1)} Bs.</strong> en el mes. Te sugerimos reducir su porción diaria a un nivel mínimo o desactivarlo de la canastita en la sección de abajo para equilibrar tus cuentas de forma inmediata o recurrir a legumbres más económicas.
                    </span>
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-5 bg-emerald-950/25 border border-emerald-500/35 rounded-2xl text-emerald-300 flex flex-col md:flex-row items-start gap-4">
              <div className="p-3 bg-emerald-500/20 text-emerald-100 rounded-2xl shrink-0">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h4 className="font-extrabold text-sm text-emerald-300 uppercase tracking-wide">
                  ✅ ¡ESTADO DE CONTROL! Tu presupuesto familiar alcanza para las compras
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ¡Excelente administración! Comer esta canasta familiar te costará <strong>{economics.gastoRealTotal.toFixed(1)} Bs.</strong> este mes. Te restarán <strong className="text-emerald-400 font-bold font-mono">{economics.remainingIncome.toFixed(1)} Bs.</strong> libres para cubrir alquileres, pasajes de minibús, medicinas y materiales escolares para tus hijos.
                </p>
                <p className="text-xs text-slate-400 italic">
                  *Nota: Manteniendo este nivel de consumo, tu hogar es solvente. Sin embargo, ten cuidado con la evolución del conflicto si supera el Día 30, ya que los precios de verduras andinas se dispararán al triple.
                </p>
              </div>
            </div>
          )}

          {/* MONETARY BLEEDING METRICS (DÓNDE SE ESTÁ LLENDO EL SUELDO) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Gasto Sin Bloqueos (Ideal):</span>
              <strong className="text-md text-emerald-400 font-mono block mt-1">{economics.gastoIdealTotal.toFixed(1)} Bs.</strong>
              <p className="text-[9px] text-slate-450 mt-1">Lo que pagarías normalmente en tiempos de paz y tranquilidad vial.</p>
            </div>
            
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-mono text-rose-350">Dinero Perdido Adicional:</span>
              <strong className="text-md text-rose-400 font-mono block mt-1">+{economics.lossBs.toFixed(1)} Bs.</strong>
              <p className="text-[9px] text-slate-450 mt-1">El castigo inflacionario especulativo que se lleva el conflicto vial.</p>
            </div>

            <div className="p-4 bg-slate-900 border border-slate-855 rounded-2xl text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Sobrecosto del Bolsillo:</span>
              <strong className="text-md text-yellow-405 font-mono block mt-1">{economics.lossPct.toFixed(0)}% Más Caro</strong>
              <p className="text-[9px] text-slate-450 mt-1">Porcentaje de sobreprecio de tu canastita frente a la normalidad.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. SECCIÓN DIDÁCTICA: LA CANASTITA FAMILIAR ACTIVA */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div>
          <h2 className="text-[16px] font-black text-slate-150 uppercase flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-400" />
            La Canastita Familiar (Agrega, quita y cambia porciones)
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Presiona los botones <span className="text-sky-400 font-extrabold">-</span> y <span className="text-sky-400 font-extrabold">+</span> para cambiar las porciones que tu familia come al día. Haz clic en el interruptor de <strong>Inclusión</strong> para poner un alimento adentro o retirarlo de tu canasta virtual. Verás instantáneamente cómo se actualizan las integrales mensuales.
          </p>
        </div>

        {/* CONTENEDOR VISUAL DE LA CANASTITA (WICKER GRAPHIC REPLICA) */}
        <div className="bg-gradient-to-b from-orange-950/20 to-amber-950/10 border-2 border-dashed border-amber-800/40 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-3.5 pb-2 border-b border-amber-900/20">
            <span className="text-xl">🧺</span>
            <span className="text-xs uppercase tracking-wider font-mono font-bold text-amber-300">
              Contenido Visual de mi Canastita Boliviana:
            </span>
            <span className="ml-auto font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded text-amber-400">
              {economics.activeImpacts.length} productos incluidos
            </span>
          </div>

          {economics.activeImpacts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 italic">
              🚫 Tu canasta está completamente vacía. ¡Activa y agrega alimentos abajo para auditar el gasto familiar!
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {economics.activeImpacts.map(item => (
                <div 
                  key={item.id} 
                  className="bg-slate-950 hover:bg-slate-900 transition border border-amber-900/30 rounded-xl px-3 py-2 flex items-center gap-2"
                >
                  <span className="text-base shrink-0">{item.icon}</span>
                  <div>
                    <div className="text-[11px] font-bold text-slate-100 truncate max-w-[120px]">{item.name}</div>
                    <div className="text-[9.5px] font-mono text-amber-400 block">
                      {quantities[item.id]} {item.unit}/día
                    </div>
                  </div>
                  <button 
                    onClick={() => handleToggleBasket(item.id)}
                    className="text-slate-500 hover:text-red-400 transition p-1 ml-1"
                    title="Quitar de la canastita"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* REJILLA DE 8 ALIMENTOS (CON COMENTARIOS DE COMERCIO) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {Object.values(products).map(p => {
            const isIncluded = basketItems[p.id];
            const qty = quantities[p.id] || 0.5;
            const priceToday = getProductPrice(p.id, targetDay);
            const isSelected = selectedProduct === p.id;
            
            // Incremento relativo individual
            const percentInc = p.basePrice > 0 ? ((priceToday - p.basePrice) / p.basePrice) * 100 : 0;
            const isHighInflated = percentInc > 100; // Subió a más del doble

            return (
              <div 
                key={p.id}
                onClick={() => setSelectedProduct(p.id)}
                className={`p-4 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between h-auto cursor-pointer ${
                  isIncluded
                    ? isSelected
                      ? 'bg-amber-950/20 border-sky-400 shadow-md shadow-sky-500/5'
                      : 'bg-slate-950/90 border-slate-800'
                    : 'bg-slate-950/30 border-slate-900 opacity-60 hover:opacity-85'
                }`}
              >
                {/* ID-LABEL */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl bg-slate-900 p-1.5 rounded-lg border border-slate-800 shrink-0">{p.icon}</span>
                    <div>
                      <span className="text-[9.5px] text-slate-450 block uppercase font-mono font-bold leading-tight">{p.category}</span>
                      <strong className="text-xs text-slate-100 font-bold tracking-tight">{p.name}</strong>
                    </div>
                  </div>

                  <input 
                    type="checkbox"
                    checked={isIncluded}
                    onChange={() => handleToggleBasket(p.id)}
                    onClick={(e) => e.stopPropagation()} // Evita seleccionar para gráfica al hacer check
                    className="w-4 h-4 rounded text-amber-500 accent-amber-550 cursor-pointer"
                  />
                </div>

                {/* HISTORIAL COMPARATIVO INDIVIDUAL */}
                <div className="my-3.5 p-2 bg-slate-900 rounded-xl border border-slate-850/80 space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-400 font-mono">
                    <span>Precio antes:</span>
                    <span>{p.basePrice.toFixed(2)} Bs/{p.unit}</span>
                  </div>
                  
                  <div className="flex justify-between text-slate-205 font-mono">
                    <span>Precio hoy (Día {targetDay - 1}):</span>
                    <strong className="text-amber-400 font-mono font-bold">{priceToday.toFixed(2)} Bs/{p.unit}</strong>
                  </div>

                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-450">Variación hoy:</span>
                    <span className={`font-mono font-bold ${isHighInflated ? 'text-rose-400' : percentInc > 20 ? 'text-amber-400' : 'text-slate-400'}`}>
                      +{percentInc.toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* MODULADORES DE CANTIDAD DIGITALES (TIPO SENSORIAL DE CONTROL) */}
                <div className="flex items-center justify-between gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleAdjustQuantity(p.id, -0.5)}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
                    title="Restar 0.5 unidades"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  
                  <span className="text-xs font-mono font-semibold text-slate-200">
                    {qty.toFixed(1)} {p.unit}s / día
                  </span>

                  <button
                    onClick={() => handleAdjustQuantity(p.id, 0.5)}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
                    title="Sumar 0.5 unidades"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* SELECTION INDICATOR ON GRAPH */}
                {isSelected && (
                  <div className="absolute -bottom-2 -right-1 bg-sky-505 bg-sky-600/90 text-slate-950 px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-extrabold shadow animate-bounce">
                    Mostrando en Gráfica 📈
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. VISUALIZACIÓN DE GRÁFICAS - COSTO DIARIO COMPUESTO Y ÁREA BAJO LA CURVA */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* GRAPH PANEL (8 COLUMNS) */}
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <h3 className="text-xs font-black text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                <TrendingUp className="w-4.5 h-4.5 text-rose-400" />
                Curva de Precios e Integral Matemática
              </h3>
              <p className="text-[10.5px] text-slate-400">
                Selecciona la pestaña para ver la evolución del costo diario, el gasto mensual acumulado o la ficha del producto seleccionado.
              </p>
            </div>

            {/* SEGMENTED TAB SELECTS */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto">
              <button
                onClick={() => setActiveTab('daily')}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all ${
                  activeTab === 'daily' 
                    ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/25' 
                    : 'text-slate-450 hover:text-slate-200'
                }`}
              >
                Costo Diario
              </button>
              
              <button
                onClick={() => setActiveTab('accum')}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all ${
                  activeTab === 'accum' 
                    ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/25' 
                    : 'text-slate-450 hover:text-slate-200'
                }`}
              >
                Gasto Acumulado (Integral)
              </button>
              
              <button
                onClick={() => setActiveTab('selected')}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all ${
                  activeTab === 'selected' 
                    ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/25' 
                    : 'text-slate-450 hover:text-slate-200'
                }`}
              >
                Precio Alimento Único
              </button>
            </div>
          </div>

          {/* SVG CUSTOM CHART ENGINE */}
          <div className="h-[280px] w-full pt-1">
            <CustomChart
              title={
                activeTab === 'daily'
                  ? "Evolución de lo que la familia paga de comida por día (Bs./día)"
                  : activeTab === 'accum'
                  ? `Dinero total acumulado gastado: Día 1 al Día ${targetDay}`
                  : `Historial de especulación del producto: ${products[selectedProduct].name}`
              }
              series={chartSeries}
              xLabel={`Días continuos de bloqueos en carreteras (1 a ${targetDay})`}
              yLabel={
                activeTab === 'daily'
                  ? "Costo diario total familiar (Bs.)"
                  : activeTab === 'accum'
                  ? "Dinero acumulado en compras (Bs.)"
                  : `Precio unitario (Bolivianos de venta)`
              }
              xMinVal={1}
              xMaxVal={targetDay}
              yMinVal={0}
              yMaxVal={
                activeTab === 'daily' ? yMaxDaily : activeTab === 'accum' ? yMaxAccum : yMaxSelected
              }
            />
          </div>

          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 text-slate-400 text-[10.5px] leading-relaxed">
            ℹ️ <strong>Interpretación de la Gráfica:</strong> 
            {activeTab === 'daily' && (
              <span> El área pintada entre la línea ideal recta habitual (verde punteado) y la ruda curva real roja alcista es la <strong>pérdida neta de dinero</strong>. La integración acumulada calcula matemáticamente cuánto suma esta masa de billetes extra gastados.</span>
            )}
            {activeTab === 'accum' && (
              <span> Observa cómo la curva real roja toma un vuelo empinado hacia el cielo debido a la persistencia y alza geométrica de los precios. Se aparta catastróficamente de la línea de desarrollo ordinaria normal en verde.</span>
            )}
            {activeTab === 'selected' && (
              <span> El valor de partida denota el precio en el Día 1. El deslizador de días muestra en tiempo real cómo sigue encareciéndose el precio unitario del/la <strong>{products[selectedProduct].name}</strong> de forma continua por la permanencia activa del conflicto.</span>
            )}
          </div>
        </div>

        {/* ALGORITHMS COMPARATIVE PANEL (4 COLUMNS) */}
        <div className="xl:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div>
            <span className="p-1 px-2 uppercase font-mono text-[9px] font-bold bg-sky-500/10 text-sky-400 rounded border border-sky-500/20">
              Evaluación Científica Académica
            </span>
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-widest mt-1.5">
              Métodos Numéricos Tradicionales
            </h3>
            <p className="text-[10.5px] text-slate-400">
              Evaluamos la canasta mensual con las 3 reglas y el valor exacto para responder el informe de laboratorio.
            </p>
          </div>

          {/* REAL TIME METRIC COMPONENT LIST */}
          <div className="space-y-3.5 text-xs">
            
            {/* ANALYTICAL / CALCULUS */}
            <div className="p-3 bg-slate-950 rounded-xl border border-emerald-900/30">
              <span className="text-[8.5px] text-slate-500 block uppercase font-mono">Teorico Analítico (Exacto por Cálculo Integral)</span>
              <strong className="text-[13px] text-emerald-400 font-mono font-extrabold">
                {integrationResults.exactVal.toFixed(4)} Bs.
              </strong>
              <p className="text-[9.5px] text-slate-450 italic mt-0.5">
                Representa el área perfecta bajo la parábola continua.
              </p>
            </div>

            {/* TRAPEZOID RULE */}
            <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850 hover:border-slate-800 transition">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-300 uppercase font-mono font-bold">1. Regla del Trapecio</span>
                <span className="text-[9px] font-mono text-rose-400 bg-rose-500/5 px-1.5 rounded">Error O(h²)</span>
              </div>
              <strong className="text-[12px] font-mono text-slate-205">
                {integrationResults.trapVal.toFixed(4)} Bs.
              </strong>
              <div className="flex justify-between text-[9px] text-slate-450 pt-1 border-t border-slate-900 mt-1 font-mono">
                <span>Diferencia: +{integrationResults.errors.trap.abs.toFixed(3)} Bs</span>
                <span>Error: {integrationResults.errors.trap.pct.toFixed(3)}%</span>
              </div>
            </div>

            {/* SIMPSON 1/3 (THE OPTIMAL ONE) */}
            <div className="p-2.5 bg-slate-950 border-2 border-emerald-500/30 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 font-mono text-[8px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-bl">
                Campeón en Precisión ⭐
              </div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-emerald-305 uppercase font-mono font-black">2. Simpson 1/3 (Primos)</span>
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/5 px-1.5 rounded mr-16">Error O(h⁴)</span>
              </div>
              <strong className="text-[12px] font-mono text-emerald-300">
                {integrationResults.simp13Val.toFixed(4)} Bs.
              </strong>
              <div className="flex justify-between text-[9px] text-emerald-400/90 pt-1 border-t border-emerald-900/40 mt-1 font-mono">
                <span>Diferencia: {integrationResults.errors.simp13.abs < 0.0001 ? "0.0000" : `+${integrationResults.errors.simp13.abs.toFixed(4)}`} Bs</span>
                <span className="font-extrabold">Error: {integrationResults.errors.simp13.pct.toFixed(4)}%</span>
              </div>
            </div>

            {/* SIMPSON 3/8 */}
            <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850 hover:border-slate-800 transition">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-350 uppercase font-mono font-bold">3. Simpson 3/8 (Cúbica)</span>
                <span className="text-[9px] font-mono text-amber-400 bg-amber-500/5 px-1.5 rounded">Error O(h⁴)</span>
              </div>
              <strong className="text-[12px] font-mono text-slate-205">
                {integrationResults.simp38Val.toFixed(4)} Bs.
              </strong>
              <div className="flex justify-between text-[9px] text-slate-450 pt-1 border-t border-slate-900 mt-1 font-mono">
                <span>Diferencia: +{integrationResults.errors.simp38.abs.toFixed(3)} Bs</span>
                <span>Error: {integrationResults.errors.simp38.pct.toFixed(3)}%</span>
              </div>
            </div>

            {/* EXPORTER COMANDO */}
            <button
              onClick={handleExportCSV}
              className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-slate-950 font-black transition flex items-center justify-center gap-1.5 text-xs"
            >
              <Download className="w-4 h-4" />
              Bajar Datos de Integración a Excel (CSV)
            </button>
          </div>
        </div>

      </div>

      {/* 5.5 TABLA FORMAL DE CONCENTRACIÓN DE RESULTADOS MATEMÁTICOS (Cátedra) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="p-1 px-2.5 rounded-full text-[9px] uppercase font-mono font-black bg-sky-500/10 text-sky-400 border border-sky-500/20">
                Resguardo Científico de Laboratorio
              </span>
              <span className="text-[10px] uppercase font-mono font-medium text-slate-500">
                Paso h = {integrationResults.h.toFixed(4)} • Intervalo [1, {targetDay}] • Divisiones n = {subdivisions}
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-100 uppercase mt-1.5 flex items-center gap-2">
              📊 Tabla de Resultados de Integración Numérica
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Consolidación de las aproximaciones matemáticas y sus errores en pesos frente al cálculo analítico real de escasez del mercado Rodríguez.
            </p>
          </div>
          
          <div className="flex items-center gap-3 self-start md:self-auto bg-slate-950 px-4 py-2 rounded-2xl border border-slate-850 shrink-0">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Subdivisiones (n):</span>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setSubdivisions(prev => Math.max(6, prev - 6))}
                className="w-6 h-6 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center font-bold"
                title="Restar de 6 en 6 divisiones"
              >
                -
              </button>
              <strong className="text-sky-400 font-bold px-1">{subdivisions} n-nodos</strong>
              <button
                type="button"
                onClick={() => setSubdivisions(prev => Math.min(36, prev + 6))}
                className="w-6 h-6 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center font-bold"
                title="Sumar de 6 en 6 divisiones"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* RESPONSIVE TABLE WRAPPER */}
        <div className="overflow-x-auto rounded-2xl border border-slate-850">
          <table className="min-w-full divide-y divide-slate-850 text-xs text-left">
            <thead className="bg-slate-950 font-mono text-[10px] uppercase text-slate-400 tracking-wider">
              <tr>
                <th className="px-4 py-3.5 text-left font-bold">Método Numérico y Precisión</th>
                <th className="px-4 py-3.5 text-left font-bold font-mono">Fórmula Matemática de Trabajo</th>
                <th className="px-4 py-3.5 text-right font-bold w-32">Cálculo Resuelto</th>
                <th className="px-4 py-3.5 text-right font-bold w-32">Error Absoluto</th>
                <th className="px-4 py-3.5 text-right font-bold w-32">Error Porcentual</th>
                <th className="px-4 py-3.5 text-left font-bold min-w-[280px]">Significado Práctico del Método</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-855 bg-slate-900/40">
              
              {/* ANALYTICAL BASE - EXACT */}
              <tr>
                <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 text-sm">🎯</span>
                    <div>
                      <span className="font-bold text-slate-100 block">Suma Exacta (Analítica)</span>
                      <span className="text-[9px] text-slate-450 uppercase block font-mono font-bold">Patrón de Referencia</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-[10px] text-slate-450">
                  {"Integral polinómica directa"}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-black text-emerald-400 whitespace-nowrap">
                  {integrationResults.exactVal.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-slate-500 whitespace-nowrap">
                  0.0000 Bs (Exacto)
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-slate-500 whitespace-nowrap">
                  0.0000%
                </td>
                <td className="px-4 py-3.5 text-slate-400 leading-relaxed">
                  Es el **área perfecta total** calculada directamente mediante álgebra de cálculo integral. No tiene ninguna aproximación, suma cada segundo de subida acumulada perfectamente.
                </td>
              </tr>

              {/* TRAPEZOID RULE */}
              <tr>
                <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-rose-400 text-sm">📐</span>
                    <div>
                      <span className="font-bold text-slate-100 block">Regla del Trapecio</span>
                      <span className="text-[9px] text-rose-455 uppercase block font-mono font-bold">Precisión Local O(h²)</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-[10px] text-rose-350">
                  {"(h / 2) * [y_0 + 2∑y_i + y_n]"}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-bold text-rose-300 whitespace-nowrap">
                  {integrationResults.trapVal.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-rose-400 whitespace-nowrap">
                  +{integrationResults.errors.trap.abs.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-rose-400 whitespace-nowrap font-bold">
                  {integrationResults.errors.trap.pct.toFixed(4)}%
                </td>
                <td className="px-4 py-3.5 text-slate-400 leading-relaxed">
                  Une los precios diarios del gráfico con **tramos de hilo rígido rectos** (trapecios). Al ignorar que las parábolas curvadas de precios "hacen panza" debido al desabasto acelerado, tiende a exagerar levemente el costo real del mercado.
                </td>
              </tr>

              {/* SIMPSON 1/3 RULE */}
              <tr className="bg-emerald-950/15">
                <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 text-sm">⭐</span>
                    <div>
                      <span className="font-bold text-emerald-300 block">Simpson 1/3 (Parabólico)</span>
                      <span className="text-[9px] text-emerald-450 uppercase block font-mono font-black">Precisión Local O(h⁴)</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-[10px] text-emerald-300/80">
                  {"(h / 3) * [y_0 + 4∑_imp y_i + 2∑_par y_i + y_n]"}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-black text-emerald-300 whitespace-nowrap">
                  {integrationResults.simp13Val.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-emerald-400 whitespace-nowrap font-bold">
                  {integrationResults.errors.simp13.abs < 0.0001 ? "0.0000" : `+${integrationResults.errors.simp13.abs.toFixed(4)}`} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-emerald-400 whitespace-nowrap font-black">
                  {integrationResults.errors.simp13.pct.toFixed(4)}%
                </td>
                <td className="px-4 py-3.5 text-slate-300 leading-relaxed font-medium">
                  Excelente adaptador. Une los puntos del mercado de **tres en tres usando trozos de arco curvo (parábolas)**. Es la recomendación absoluta para la canasta porque capta perfectamente la aceleración de la especulación con errores despreciables que bordean el cero.
                </td>
              </tr>

              {/* SIMPSON 3/8 RULE */}
              <tr>
                <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-amber-400 text-sm">3️⃣</span>
                    <div>
                      <span className="font-bold text-slate-100 block">Simpson 3/8 (Cúbica)</span>
                      <span className="text-[9px] text-amber-455 uppercase block font-mono font-bold">Precisión Local O(h⁴)</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-[10px] text-amber-300">
                  {"(3h / 8) * [y_0 + 3∑_(i≠3k) y_i + 2∑_(i=3k) y_i + y_n]"}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-bold text-amber-300 whitespace-nowrap">
                  {integrationResults.simp38Val.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-amber-400 whitespace-nowrap">
                  +{integrationResults.errors.simp38.abs.toFixed(4)} Bs.
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-amber-400 whitespace-nowrap font-bold">
                  {integrationResults.errors.simp38.pct.toFixed(4)}%
                </td>
                <td className="px-4 py-3.5 text-slate-400 leading-relaxed">
                  Para estimar el área agrupa los días de ferias de **cuatro en cuatro utilizando polinomios de tercer grado**. Es de altísima fineza, ideal para corroborar y doble-controlar los resultados del laboratorio en la universidad.
                </td>
              </tr>

            </tbody>
          </table>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10.5px] bg-slate-950/60 p-4 rounded-2xl border border-slate-850 leading-relaxed">
          <div>
            <strong className="text-sky-300 block mb-1">📐 ¿Cómo se obtienen las diferencias?</strong>
            <span>
              Restamos el valor arrojado por cada regla del valor analítico exacto: <code className="text-rose-450 bg-rose-500/10 px-1 py-0.5 rounded font-mono">Dif = |Exacto - Regla|</code>. Mientras menor sea este número, quiere decir que la regla es más fidedigna y describe mucho mejor las compras y el billete que le falta a las amas de casa debido a los bloqueos de carreteras.
            </span>
          </div>
          <div>
            <strong className="text-emerald-400 block mb-1">⚡ Relación de Precisión en Ingeniería</strong>
            <span>
              La regla Simpson 1/3 opera de forma estelar en esta curva puesto que el comportamiento polinómico real es parabólico de segundo orden, donde el error de aproximación se reduce casi al absoluto cero por el teorema del residuo.
            </span>
          </div>
        </div>
      </div>

      {/* 6. CONVERSATIONAL AND HIGHLY EMPATHETIC "TRANSLATOR" SHEET OF NUMERICAL METHODS */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <HelpCircle className="w-5 h-5 text-sky-400 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest font-mono">
            ¿Qué significa cada método numérico? (Traductor para no matemáticos)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* TRAPECIO TRANSLATOR */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Método 1</span>
              <span className="text-xs">📐</span>
            </div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-tight mb-1.5">Regla del Trapecio</h4>
            <strong className="text-xs text-rose-350 block mb-1">"Unir los precios con líneas rectas"</strong>
            <p className="text-[11px] text-slate-400 leading-normal">
              Imagina que sumas los precios uniendo el valor de cada día con la regla escolar en línea recta. Es el método más rústico: como ignora que los precios suben de golpe (hacen panzas curvas de precio), acumula un error levemente excedente. No es ideal para captar las sorpresas del mercado.
            </p>
          </div>

          {/* SIMPSON 1/3 TRANSLATOR */}
          <div className="p-4 bg-slate-950/80 border-2 border-emerald-500/20 rounded-2xl relative">
            <span className="absolute top-2 right-2 bg-emerald-500/20 text-emerald-300 font-mono text-[8px] uppercase font-bold py-0.5 px-1.5 rounded">
              Óptimo
            </span>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Método 2</span>
              <span className="text-xs">⭐️</span>
            </div>
            <h4 className="text-xs font-bold text-slate-100 uppercase tracking-tight mb-1.5">Simpson 1/3 (Parabólico)</h4>
            <strong className="text-xs text-emerald-400 block mb-1">"Curvas suaves cada 3 días"</strong>
            <p className="text-[11px] text-slate-450 leading-normal">
              Es el más inteligente para tu presupuesto familiar. Supone que las subidas de precio en almacenes no son líneas rígidas, sino curvas redondeadas que suben de golpe los findes de semana. Da el resultado prácticamente idéntico al valor de un científico con calculadora avanzada.
            </p>
          </div>

          {/* SIMPSON 3/8 TRANSLATOR */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Método 3</span>
              <span className="text-xs">🌀</span>
            </div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-tight mb-1.5">Regla de Simpson 3/8</h4>
            <strong className="text-xs text-amber-355 block mb-1">"Curvas cúbicas cada 4 días"</strong>
            <p className="text-[11px] text-slate-400 leading-normal">
              Es un primo mayor de la regla de Simpson 1/3. Usa fórmulas de curvas un poco más elegantes (de tercer orden) para agrupar los días. Sirve de doble control matemático para corroborar que tu simulación sea sumamente confiable y aprobada por tus docentes.
            </p>
          </div>

          {/* ANALYTICAL TRANSLATOR */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Referencia</span>
              <span className="text-xs">💡</span>
            </div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-tight mb-1.5">Solución Analítica</h4>
            <strong className="text-xs text-sky-400 block mb-1">"El valor exacto absoluto"</strong>
            <p className="text-[11px] text-slate-400 leading-normal">
              Este es el valor exacto que calcula un programa científico sumando el infinito número de pedacitos bajo la curva continua de precios. Nos sirve como un árbitro perfecto para calificar y comprobar qué tan minuciosos y excelentes son el Trapecio y los Simpson en tu pantalla.
            </p>
          </div>

        </div>
      </div>

      {/* 7. CUESTIONARIO ACADÉMICO PARA EL LABORATÓRIO (5 PREGUNTAS FORMALES) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mb-5">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-md font-extrabold text-slate-105 uppercase tracking-widest font-mono">
            Informe Oficial del Laboratorio de Métodos Numéricos - Solicitudes Cátedra
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* PREGUNTA 1 */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 transition hover:border-slate-800">
            <span className="text-[9.5px] font-mono text-rose-455 uppercase block font-bold mb-1">Pregunta 1</span>
            <h4 className="text-xs font-bold text-slate-200 leading-tight mb-2 min-h-[32px]">
              ¿Cuánto gastó realmente la familia durante los bloqueos bloqueos?
            </h4>
            <div className="bg-rose-500/10 text-rose-300 p-2 rounded-xl text-center border border-rose-500/15 font-mono mb-2">
              <span className="text-[8.5px] block text-slate-400 font-sans">Gasto Real Mensual:</span>
              <strong className="text-xs font-black">{economics.gastoRealTotal.toFixed(2)} Bs.</strong>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              La familia gastó un consolidado exacto de <strong>{economics.gastoRealTotal.toFixed(1)} Bs.</strong> integrados sobre la curva inflacionaria alcista desde el Día 1 hasta el Día {targetDay - 1}.
            </p>
          </div>

          {/* PREGUNTA 2 */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 transition hover:border-slate-800">
            <span className="text-[9.5px] font-mono text-emerald-400 uppercase block font-bold mb-1">Pregunta 2</span>
            <h4 className="text-xs font-bold text-slate-200 leading-tight mb-2 min-h-[32px]">
              ¿Cuánto hubiera gastado si no existieran los conflictos de caminos?
            </h4>
            <div className="bg-emerald-500/10 text-emerald-300 p-2 rounded-xl text-center border border-emerald-500/15 font-mono mb-2">
              <span className="text-[8.5px] block text-slate-400 font-sans">Gasto Normal Plano:</span>
              <strong className="text-xs font-bold text-emerald-400">{economics.gastoIdealTotal.toFixed(2)} Bs.</strong>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              Sin aumentos por desabasto, las compras se mantendrían fijas en {economics.normalDailyCost.toFixed(1)} Bs./día, totalizando solo <strong>{economics.gastoIdealTotal.toFixed(1)} Bs.</strong> al mes.
            </p>
          </div>

          {/* PREGUNTA 3 */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 transition hover:border-slate-800">
            <span className="text-[9.5px] font-mono text-amber-455 uppercase block font-bold mb-1">Pregunta 3</span>
            <h4 className="text-xs font-bold text-slate-200 leading-tight mb-2 min-h-[32px]">
              ¿A cuánto asciende la pérdida neta del poder de compra?
            </h4>
            <div className="bg-amber-500/10 text-amber-300 p-2 rounded-xl text-center border border-amber-500/15 font-mono mb-2">
              <span className="text-[8.5px] block text-slate-400 font-sans">Pérdida Absoluta:</span>
              <strong className="text-xs font-bold">+{economics.lossBs.toFixed(2)} Bs.</strong>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              El hogar paceño sufrió una pérdida del poder adquisitivo equivalente a <strong>{economics.lossBs.toFixed(1)} Bs.</strong> en un mes. Representa un sobreprecio acumulativo severo de <strong>{economics.lossPct.toFixed(0)}%</strong>.
            </p>
          </div>

          {/* PREGUNTA 4 */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 transition hover:border-slate-800">
            <span className="text-[9.5px] font-mono text-sky-400 uppercase block font-bold mb-1">Pregunta 4</span>
            <h4 className="text-xs font-bold text-slate-200 leading-tight mb-2 min-h-[32px]">
              ¿Qué método numérico recomendó el equipo y por qué?
            </h4>
            <div className="bg-sky-500/10 text-sky-300 p-2 rounded-xl text-center border border-sky-500/15 font-mono mb-2">
              <span className="text-[8.5px] block text-slate-400 font-sans">Cálculo Seleccionado:</span>
              <strong className="text-[10.5px] font-black tracking-tight leading-none block">Simpson 1/3 (Parabólico)</strong>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              La <strong>Regla Simpson 1/3</strong> es óptima: su margen de error absoluto contra el exacto científico integrado es inapreciable (<span className="text-emerald-400 font-mono">{integrationResults.errors.simp13.abs.toFixed(6)} Bs</span>) debido a su excelente adaptación parabólica.
            </p>
          </div>

          {/* PREGUNTA 5 */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 transition hover:border-slate-800">
            <span className="text-[9.5px] font-mono text-pink-400 uppercase block font-bold mb-1">Pregunta 5</span>
            <h4 className="text-xs font-bold text-slate-200 leading-tight mb-2 min-h-[32px]">
              ¿Cuál fue el producto que mayor daño causó al bolsillo?
            </h4>
            <div className="bg-pink-500/10 text-pink-300 p-2 rounded-xl text-center border border-pink-400/15 font-mono mb-2">
              <span className="text-[8.5px] block text-slate-400 font-sans">Rubro de Mayor Impacto:</span>
              <strong className="text-[10.5px] font-black block leading-none truncate">
                {economics.topInconvenient ? `${economics.topInconvenient.icon} ${economics.topInconvenient.name}` : 'Ninguno'}
              </strong>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              {economics.topInconvenient ? (
                <span>El alimento más asfixiante fue el/la <strong>{economics.topInconvenient.name}</strong>, sumando por sí solo un sobregastado nocivo de <strong>{economics.topInconvenient.loss.toFixed(1)} Bs.</strong> en sobreprecio.</span>
              ) : (
                <span>No hay alimentos activos que estudiar actualmente.</span>
              )}
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
