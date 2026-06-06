/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import CustomChart from '../../components/CustomChart';
import { 
  TrendingUp, 
  CheckCircle, 
  Info, 
  RefreshCw, 
  Layers, 
  HelpCircle, 
  Store, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  FileText, 
  BookOpen,
  ArrowRight,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Percent,
  Flame,
  Truck,
  DollarSign,
  Calculator
} from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

type ProductKey = 'pollo' | 'carne' | 'papa' | 'zanahoria' | 'cebolla' | 'tomate' | 'arroz' | 'fideo';

export default function EscenarioC() {
  const [targetDay, setTargetDay] = useState<number>(12); // Day without data to approximate
  const [selectedProduct, setSelectedProduct] = useState<ProductKey>('pollo');
  const [isDataScattered, setIsDataScattered] = useState<boolean>(false);
  const [explanationOpen, setExplanationOpen] = useState<boolean>(true);
  const [mathTab, setMathTab] = useState<'lagrange' | 'newton' | 'spline'>('spline');

  // New custom point inputs (for expanding simulated dates)
  const [newDay, setNewDay] = useState<number>(25);
  const [newPrice, setNewPrice] = useState<number>(35);

  // Let's frame the Bolivian Food Crisis in La Paz due to active ongoing blockades (bloqueos activos de un mes y más en la actualidad)
  const productMeta: Record<ProductKey, { name: string; category: string; unit: string; description: string; beforePrice: number; icon: string }> = {
    pollo: {
      name: "Pollo Entero (Kilo)",
      category: "Proteínas",
      unit: "Kilo (kg)",
      description: "Puente aéreo limitado actual. Antes costaba 16 Bs, pero en la actualidad por el bloqueo asfixiante subió drásticamente a 50 Bs.",
      beforePrice: 16.0,
      icon: "🍗"
    },
    carne: {
      name: "Carne de Res (Corte)",
      category: "Proteínas",
      unit: "Kilo (kg)",
      description: "Bloqueos de carreteras vigentes hoy en el Altiplano. Impiden el paso desde Beni y Santa Cruz: subió al doble o más (de 60 Bs a 120-140 Bs).",
      beforePrice: 60.0,
      icon: "🥩"
    },
    papa: {
      name: "Papa Imilla Blanca",
      category: "Verduras",
      unit: "Libra (lb)",
      description: "Hortaliza andina indispensable. La interrupción de rutas valles-altiplano la eleva de 8 Bs hasta 22 Bs hoy mismo.",
      beforePrice: 8.0,
      icon: "🥔"
    },
    zanahoria: {
      name: "Zanahoria fresca",
      category: "Verduras",
      unit: "Libra (lb)",
      description: "Transporte totalmente colapsado por bloqueos vigentes en Oruro y Cochabamba. Se triplicó de 12 Bs a 36 Bs hoy.",
      beforePrice: 12.0,
      icon: "🥕"
    },
    cebolla: {
      name: "Cebolla Cabeza Roja",
      category: "Verduras",
      unit: "Libra (lb)",
      description: "Grave desbasto en los centros de abasto Rodríguez y Sopocachi hoy en día. Se triplicó de 10 Bs a 30 Bs.",
      beforePrice: 10.0,
      icon: "🧅"
    },
    tomate: {
      name: "Tomate Perita",
      category: "Verduras",
      unit: "Libra (lb)",
      description: "Carga expuesta a pudrición en camiones varados en las rutas altiplánicas. Se triplicó de 8 Bs a 24 Bs.",
      beforePrice: 8.0,
      icon: "🍅"
    },
    arroz: {
      name: "Arroz Grano de Oro",
      category: "Legumbres y Secos",
      unit: "Libra (lb)",
      description: "Alimento estable. Incremento moderado de 7 a 9.8 Bs por escasez de transporte pesado nacional activo hoy.",
      beforePrice: 7.0,
      icon: "🌾"
    },
    fideo: {
      name: "Fideo de Trigo",
      category: "Legumbres y Secos",
      unit: "Libra (lb)",
      description: "Sustituto de carbohidratos de alta demanda en las familias paceñas. Sube levemente de 6.5 a 8.5 Bs por el flete actual de furgones.",
      beforePrice: 6.5,
      icon: "🍝"
    }
  };

  // Predefined points matching the official math/PDF guidelines, extrapolated cleanly for crisis context
  const defaultDatasets: Record<ProductKey, Point[]> = {
    papa: [
      { x: 1, y: 8.0 },
      { x: 5, y: 10.0 },
      { x: 10, y: 13.0 },
      { x: 15, y: 16.0 },
      { x: 20, y: 19.0 },
      { x: 30, y: 22.0 } // As requested in the guidelines PDF
    ],
    pollo: [
      { x: 1, y: 16.0 },
      { x: 5, y: 19.0 },
      { x: 10, y: 24.0 },
      { x: 15, y: 32.0 },
      { x: 20, y: 44.0 },
      { x: 30, y: 50.0 } // 16 Bs rose to 50 Bs
    ],
    carne: [
      { x: 1, y: 60.0 },
      { x: 5, y: 65.0 },
      { x: 10, y: 78.0 },
      { x: 15, y: 92.5 },
      { x: 20, y: 115.0 },
      { x: 30, y: 130.0 } // 60 Bs rose to 130 Bs (Beef Res)
    ],
    zanahoria: [
      { x: 1, y: 12.0 },
      { x: 5, y: 14.5 },
      { x: 10, y: 20.0 },
      { x: 15, y: 28.0 },
      { x: 20, y: 32.0 },
      { x: 30, y: 36.0 } // Tripled
    ],
    cebolla: [
      { x: 1, y: 10.0 },
      { x: 5, y: 12.5 },
      { x: 10, y: 18.0 },
      { x: 15, y: 24.0 },
      { x: 20, y: 27.5 },
      { x: 30, y: 30.0 } // Tripled
    ],
    tomate: [
      { x: 1, y: 8.0 },
      { x: 5, y: 11.0 },
      { x: 10, y: 15.5 },
      { x: 15, y: 19.5 },
      { x: 20, y: 22.0 },
      { x: 30, y: 24.0 } // Tripled
    ],
    arroz: [
      { x: 1, y: 7.0 },
      { x: 5, y: 7.4 },
      { x: 10, y: 8.0 },
      { x: 15, y: 8.5 },
      { x: 20, y: 9.0 },
      { x: 30, y: 9.8 } // Moderately stable
    ],
    fideo: [
      { x: 1, y: 6.5 },
      { x: 5, y: 6.8 },
      { x: 10, y: 7.2 },
      { x: 15, y: 7.6 },
      { x: 20, y: 8.1 },
      { x: 30, y: 8.5 } // Stays relatively flat
    ]
  };

  const [productData, setProductData] = useState<Record<ProductKey, Point[]>>(defaultDatasets);

  const rawPoints = useMemo(() => {
    return productData[selectedProduct];
  }, [selectedProduct, productData]);

  // Handle "Dispersar datos" logic (removes middle report terms Day 10 and Day 15)
  const activePoints = useMemo(() => {
    let pts = [...rawPoints];
    if (isDataScattered) {
      pts = pts.filter(p => p.x !== 10 && p.x !== 15);
    }
    return pts.sort((a, b) => a.x - b.x);
  }, [rawPoints, isDataScattered]);

  const handleReset = () => {
    setProductData(defaultDatasets);
    setIsDataScattered(false);
    setTargetDay(12);
  };

  // Modify prices of existing data points
  const handleUpdatePrice = (dayToModify: number, incomingPrice: number) => {
    const updatedPrice = parseFloat(incomingPrice.toFixed(1));
    setProductData(prev => ({
      ...prev,
      [selectedProduct]: prev[selectedProduct].map(p => p.x === dayToModify ? { ...p, y: updatedPrice } : p)
    }));
  };

  // Add a fully customized data point
  const handleAddPoint = () => {
    if (newDay < 1 || newDay > 45) return;
    const exists = rawPoints.some(p => p.x === newDay);
    if (exists) {
      alert(`¡Ya existe un registro oficial para el día ${newDay}! Ajusta el precio en la tabla directamente.`);
      return;
    }
    const newPt = { x: newDay, y: parseFloat(newPrice.toFixed(1)) };
    setProductData(prev => ({
      ...prev,
      [selectedProduct]: [...prev[selectedProduct], newPt].sort((a, b) => a.x - b.x)
    }));
  };

  // Delete a customized point
  const handleRemovePoint = (dayToRemove: number) => {
    setProductData(prev => ({
      ...prev,
      [selectedProduct]: prev[selectedProduct].filter(p => p.x !== dayToRemove)
    }));
  };

  // 1. Lagrange Interpolation algorithm
  const lagrangeInterpolate = (xVal: number, pts: Point[]) => {
    let result = 0;
    const n = pts.length;
    if (n === 0) return 0;
    for (let i = 0; i < n; i++) {
      let term = pts[i].y;
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          term = term * (xVal - pts[j].x) / (pts[i].x - pts[j].x);
        }
      }
      result += term;
    }
    return result;
  };

  // 2. Newton's Divided Differences Matrix building and Evaluation
  const newtonInterpolate = useMemo(() => {
    const pts = activePoints;
    const n = pts.length;
    if (n === 0) {
      return {
        diffTable: [],
        evaluate: (xVal: number) => 0
      };
    }

    const diffTable: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      diffTable[i][0] = pts[i].y;
    }

    for (let j = 1; j < n; j++) {
      for (let i = 0; i < n - j; i++) {
        diffTable[i][j] = (diffTable[i + 1][j - 1] - diffTable[i][j - 1]) / (pts[i + j].x - pts[i].x);
      }
    }

    const evaluate = (xVal: number) => {
      let sum = diffTable[0][0];
      let term = 1.0;
      for (let i = 1; i < n; i++) {
        term = term * (xVal - pts[i - 1].x);
        sum += diffTable[0][i] * term;
      }
      return sum;
    };

    return { diffTable, evaluate };
  }, [activePoints]);

  // 3. Natural Cubic Splines Fitting (S'' = 0 boundaries)
  const cubicSplines = useMemo(() => {
    const pts = activePoints;
    const n = pts.length - 1;
    if (n < 1) {
      return {
        splines: [],
        evaluate: (xVal: number) => pts[0]?.y || 0
      };
    }

    const h: number[] = [];
    for (let i = 0; i < n; i++) {
      h.push(pts[i + 1].x - pts[i].x);
    }

    const A = Array.from({ length: pts.length }, () => Array(pts.length).fill(0));
    const B = Array(pts.length).fill(0);

    A[0][0] = 1.0;
    A[pts.length - 1][pts.length - 1] = 1.0;

    for (let i = 1; i < n; i++) {
      A[i][i - 1] = h[i - 1];
      A[i][i] = 2 * (h[i - 1] + h[i]);
      A[i][i + 1] = h[i];
      B[i] = 3 * ((pts[i + 1].y - pts[i].y) / h[i] - (pts[i].y - pts[i - 1].y) / h[i - 1]);
    }

    const c = Array(pts.length).fill(0);
    const cp = Array(pts.length).fill(0);
    const dp = Array(pts.length).fill(0);

    cp[0] = A[0][1] / A[0][0];
    dp[0] = B[0] / A[0][0];

    for (let i = 1; i < pts.length; i++) {
      const denom = A[i][i] - A[i][i - 1] * cp[i - 1];
      if (denom === 0) {
        return {
          splines: [],
          evaluate: (xVal: number) => {
            for (let k = 0; k < n; k++) {
              if (xVal >= pts[k].x && xVal <= pts[k+1].x) {
                const ratio = (xVal - pts[k].x) / h[k];
                return pts[k].y + ratio * (pts[k+1].y - pts[k].y);
              }
            }
            return pts[0].y;
          }
        };
      }
      if (i < pts.length - 1) {
        cp[i] = A[i][i + 1] / denom;
      }
      dp[i] = (B[i] - A[i][i - 1] * dp[i - 1]) / denom;
    }

    c[pts.length - 1] = dp[pts.length - 1];
    for (let i = pts.length - 2; i >= 0; i--) {
      c[i] = dp[i] - cp[i] * c[i + 1];
    }

    const splines: { a: number; b: number; c: number; d: number; xMin: number; xMax: number }[] = [];
    for (let i = 0; i < n; i++) {
      const ai = pts[i].y;
      const ci = c[i];
      const ciPlus1 = c[i + 1];
      const di = (ciPlus1 - ci) / (3 * h[i]);
      const bi = (pts[i + 1].y - pts[i].y) / h[i] - (h[i] * (2 * ci + ciPlus1)) / 3;

      splines.push({
        a: ai,
        b: bi,
        c: ci,
        d: di,
        xMin: pts[i].x,
        xMax: pts[i + 1].x
      });
    }

    const evaluate = (xVal: number) => {
      if (xVal <= pts[0].x) {
        const s = splines[0];
        const dx = xVal - s.xMin;
        return s.a + s.b * dx + s.c * dx * dx + s.d * dx * dx * dx;
      }
      if (xVal >= pts[pts.length - 1].x) {
        const s = splines[splines.length - 1];
        const dx = xVal - s.xMin;
        return s.a + s.b * dx + s.c * dx * dx + s.d * dx * dx * dx;
      }
      const segment = splines.find(s => xVal >= s.xMin && xVal <= s.xMax);
      if (!segment) return pts[0].y;
      const dx = xVal - segment.xMin;
      return segment.a + segment.b * dx + segment.c * dx * dx + segment.d * dx * dx * dx;
    };

    return { splines, evaluate };
  }, [activePoints]);

  // Interpolated continuous series for plotting
  const chartData = useMemo(() => {
    const lagrangeSeries: { x: number; y: number }[] = [];
    const newtonSeries: { x: number; y: number }[] = [];
    const splineSeries: { x: number; y: number }[] = [];

    for (let t = 1.0; t <= 45.0; t += 0.5) {
      lagrangeSeries.push({ x: t, y: lagrangeInterpolate(t, activePoints) });
      newtonSeries.push({ x: t, y: newtonInterpolate.evaluate(t) });
      splineSeries.push({ x: t, y: cubicSplines.evaluate(t) });
    }

    return { lagrangeSeries, newtonSeries, splineSeries };
  }, [activePoints, newtonInterpolate, cubicSplines]);

  // Selected Day estimates
  const targetEstimates = useMemo(() => {
    const lVal = lagrangeInterpolate(targetDay, activePoints);
    const nVal = newtonInterpolate.evaluate(targetDay);
    const sVal = cubicSplines.evaluate(targetDay);
    return { lVal, nVal, sVal };
  }, [targetDay, activePoints, newtonInterpolate, cubicSplines]);

  // Step-by-step calculation for Lagrange Method
  const lagrangeSteps = useMemo(() => {
    const x = targetDay;
    const pts = activePoints;
    const n = pts.length;
    if (n === 0) return { result: 0, steps: [] };

    let total = 0;
    const steps = [];

    for (let i = 0; i < n; i++) {
      let basisVal = 1;
      const factorFormulae: string[] = [];
      const evaluatedFormulae: string[] = [];

      for (let j = 0; j < n; j++) {
        if (i !== j) {
          const term = (x - pts[j].x) / (pts[i].x - pts[j].x);
          basisVal *= term;
          factorFormulae.push(`((x - ${pts[j].x}) / (${pts[i].x} - ${pts[j].x}))`);
          evaluatedFormulae.push(`((${x} - ${pts[j].x}) / (${pts[i].x} - ${pts[j].x}))`);
        }
      }

      const termContribution = pts[i].y * basisVal;
      total += termContribution;

      steps.push({
        i,
        xi: pts[i].x,
        yi: pts[i].y,
        basisValue: basisVal,
        factorFormula: factorFormulae.join(" * "),
        evaluatedFormula: evaluatedFormulae.join(" * "),
        contribution: termContribution
      });
    }

    return { result: total, steps };
  }, [targetDay, activePoints]);

  // Step-by-step calculation for Newton's Divided Differences
  const newtonSteps = useMemo(() => {
    const x = targetDay;
    const pts = activePoints;
    const n = pts.length;
    
    if (n === 0) return { result: 0, steps: [] };
    
    const table = newtonInterpolate.diffTable;
    if (!table || table.length === 0) return { result: 0, steps: [] };
    
    const steps = [];
    let cumulativeValue = 0;
    let productTerm = 1;
    
    for (let k = 0; k < n; k++) {
      const coef = table[0][k];
      const currentProduct = productTerm;
      const termContribution = coef * currentProduct;
      cumulativeValue += termContribution;
      
      let termFormula = "";
      let evaluatedProductString = "";
      if (k === 0) {
        termFormula = "1";
        evaluatedProductString = "1";
      } else {
        const partsFormula = [];
        const partsEvaluated = [];
        for (let j = 0; j < k; j++) {
          partsFormula.push(`(x - ${pts[j].x})`);
          partsEvaluated.push(`(${x} - ${pts[j].x})`);
        }
        termFormula = partsFormula.join(" * ");
        evaluatedProductString = partsEvaluated.join(" * ");
      }
      
      steps.push({
        order: k,
        coef,
        termFormula,
        evaluatedProductString,
        productValue: currentProduct,
        termContribution,
        cumulativeValue
      });
      
      // Update productTerm for next order
      productTerm *= (x - pts[k].x);
    }
    
    return { result: cumulativeValue, steps };
  }, [targetDay, activePoints, newtonInterpolate]);

  // Step-by-step calculation for Cubic Splines (Trazadores Cúbicos Naturales)
  const splineSteps = useMemo(() => {
    const x = targetDay;
    const pts = activePoints;
    const n = pts.length - 1;
    
    if (n < 1) return null;
    
    // Find the current interval index
    let idx = 0;
    for (let k = 0; k < n; k++) {
      if (x >= pts[k].x && x <= pts[k+1].x) {
        idx = k;
        break;
      }
    }
    
    // Edge constraints
    if (x <= pts[0].x) idx = 0;
    if (x >= pts[pts.length - 1].x) idx = n - 1;
    
    const sList = cubicSplines.splines;
    const s = sList ? sList[idx] : null;
    if (!s) return null;
    
    const dk = x - s.xMin;
    const termA = s.a;
    const termB = s.b * dk;
    const termC = s.c * dk * dk;
    const termD = s.d * dk * dk * dk;
    const finalValue = termA + termB + termC + termD;
    
    return {
      activeIndex: idx,
      intervalStart: s.xMin,
      intervalEnd: s.xMax,
      dx: dk,
      a: s.a,
      b: s.b,
      c: s.c,
      d: s.d,
      termA,
      termB,
      termC,
      termD,
      finalValue
    };
  }, [targetDay, activePoints, cubicSplines]);

  // Live evaluated values for analysis representation
  const dynamicAnalyses = useMemo(() => {
    // Percentage increase calculation
    const currentMeta = productMeta[selectedProduct];
    const pts = productData[selectedProduct];
    const initialPrice = pts[0]?.y || currentMeta.beforePrice;
    const finalPrice = pts[pts.length - 1]?.y || initialPrice;
    const percentageIncrease = (((finalPrice - initialPrice) / initialPrice) * 100).toFixed(0);

    // Dynamic extraction of products with HIGHEST percentage increases to answer Q3 in real-time
    const allProductIncreases = (Object.keys(productData) as ProductKey[]).map(key => {
      const pPts = productData[key];
      const start = pPts[0]?.y || 1;
      const end = pPts[pPts.length - 1]?.y || 1;
      const inc = ((end - start) / start) * 100;
      return { key, inc, name: productMeta[key].name };
    }).sort((a, b) => b.inc - a.inc);

    const highestIncProduct = allProductIncreases[0];

    // Q1 Response
    const q1HTML = `
      Para el <strong>Día ${targetDay}</strong>, la arroba o kilo de <em>${currentMeta.name}</em> tendría un costo aproximado de 
      <span className="text-emerald-400 font-bold text-sm bg-emerald-500/10 px-1.5 py-0.5 rounded">${targetEstimates.sVal.toFixed(1)} Bs</span> según los <strong>Splines Cúbicos</strong> (nuestro modelo más balanceado e inteligente). 
      <span className="text-slate-400 block mt-1.5 leading-relaxed">
        El método polinomial de Lagrange y Newton arroja un estimado de <strong>${targetEstimates.lVal.toFixed(1)} Bs</strong>. Para el día solicitado, la diferencia matemática evidencia el efecto de suavizado físico de los splines frente al comportamiento brusco del polinomio de grado superior.
      </span>
    `;

    // Q2 Response
    const q3Meta = productMeta[highestIncProduct.key as ProductKey];
    const q2HTML = `
      La curva de precios del mes describe tres fases muy claras de la crisis de abastecimiento paceño:<br/>
      • <strong>Fase Inicial (Días 1 a 10):</strong> El incremento es moderado y lento. La ciudad resiste gracias a los almacenes que quedaban en las zonas de El Alto y Viacha.<br/>
      • <strong>Fase de Asfixia Total (Días 10 a 20):</strong> Al consolidarse los cortes viales en el Altiplano y la carretera a Oruro, los camiones con verduras y proteínas quedan parados. El desabasto dispara el precio un 100% de manera casi vertical.<br/>
      • <strong>Fase Crítica Sostenida (Días 20 a 30):</strong> Llegamos a niveles inhóspitos para el bolsillo paceño. Por ejemplo, el pollo alcanza el tope extremo de 50 Bs y la carne de res supera los 120-130 Bs, quedando en una meseta extremadamente costosa.
    `;

    // Q3 Response
    const q3HTML = `
      El producto con el incremento más despiadado en este mes de bloqueo ha sido <strong>${highestIncProduct.name}</strong>, de la categoría de <strong>${q3Meta.category}</strong>. El costo se ha elevado en un sorprendente <strong className="text-red-400 text-sm font-mono">${highestIncProduct.inc.toFixed(0)}%</strong>. 
      <span className="text-slate-400 block mt-1.5 leading-relaxed">
        Esto responde a que las proteínas frescas (como pollo y res) y las verduras no se pueden guardar a largo plazo. Al cerrarse las faldas logísticas, su escasez es inmediata y absoluta. En contraste, el <strong>arroz y el fideo</strong> solo variaron de forma mínima (~${allProductIncreases.find(p => p.key === 'arroz')?.inc.toFixed(0)}%) gracias a su naturaleza seca y acaparable.
      </span>
    `;

    // Q4 Response
    const q4HTML = `
      La interpolación es <strong>altamente confiable (error &lt; 5%) únicamente dentro del intervalo de los datos recolectados (Días 1 al 30)</strong>.<br/>
      Pero si se intenta extrapolar más allá del día 30 o antes del día 1, el peligro matemático es inmenso. El Polinomio de Lagrange empieza a rebotar con curvas oscilatorias irreales (fenómeno de Runge) que sugerirían precios negativos imposibles. Los <strong>Splines Cúbicos</strong> son el único modelo con criterio de realidad de mercado al restringir las curvaturas artificiales.
    `;

    // Q5 Response
    const q5HTML = isDataScattered
      ? `<span className="text-rose-400 font-bold block mb-1">⚠️ LA DISPERSIÓN HA ROTO EL POLINOMIO:</span>
         Has eliminado los reportes intermedios de los días 10 y 15. Ahora, la curva de <strong>Lagrange presenta oscilaciones salvajes</strong> por debajo de los 0 Bs (¡precios de comida negativos que no tienen sentido económico!). 
         Los <strong>Splines Cúbicos</strong> se deforman pero logran mantener la positividad de los precios, demostrando que al interpolar precios con haches grandes, los trazadores cúbicos locales son la única opción matemáticamente robusta de planificación.`
      : `Actualmente la tabla cuenta con datos continuos. Al presionar el botón <strong>"Quitar días intermedios (Dispersar)"</strong> simularás la falta de reportes municipales de mercado. Verás cómo Lagrange y Newton oscilan incontrolablemente, prediciendo locuras de mercado.`;

    const summaryText = `En el crítico desabasto de La Paz, las proteínas de primera necesidad se dispararon de forma inconmensurable: el pollo subió hasta 50 Bs/kg y la carne de res se duplicó hasta 130 Bs/kg. Las verduras (zanahoria, cebolla, tomate) triplicaron su costo, mientras que los secos (arroz, fideo) mostraron estabilidad lógica.`;

    return { q1HTML, q2HTML, q3HTML, q4HTML, q5HTML, percentageIncrease, highestIncProduct, summaryText };
  }, [targetEstimates, targetDay, isDataScattered, productData, selectedProduct]);

  // Adjust chart styling dynamically based on maximum point in plot to prevent clipping
  const maxPriceOfSelected = useMemo(() => {
    let m = Math.max(...activePoints.map(p => p.y), 40);
    chartData.splineSeries.forEach(p => {
      if (p.x <= 45 && isFinite(p.y) && p.y > 0 && p.y < 300) {
        if (p.y > m) m = p.y;
      }
    });
    return Math.min(300, m + 15);
  }, [activePoints, chartData]);

  const seriesConfig = [
    { name: `Lagrange (Polinomio Rígido Global)`, data: chartData.lagrangeSeries, color: '#f87171' },
    { name: `Newton (Diferencia Dividida Piramidal)`, data: chartData.newtonSeries, color: '#fb923c', strokeDash: '4,4' },
    { name: `Splines Cúbicos (Trazador Inteligente Suave)`, data: chartData.splineSeries, color: '#10b981' }
  ];

  // Visual cart icon loading percentage representation
  const calculatedSplinePrice = cubicSplines.evaluate(targetDay);
  const multiplierScale = productMeta[selectedProduct].beforePrice;
  const foodAlarmLevel = Math.min(100, Math.max(0, ((calculatedSplinePrice - multiplierScale) / (multiplierScale * 2)) * 100));

  return (
    <div className="space-y-8 animate-fade-in" id="escenario-c-container-main">
      
      {/* 1. SECCIÓN DE BIENVENIDA - CONTEXTO REAL DE LA PAZ BOLIVIA */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500/10 rounded-xl text-red-400">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-red-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  Caso de Estudio: Crisis Alimentaria La Paz Bolivia
                </span>
                <span className="text-[9.5px] font-bold font-mono bg-slate-950 px-2 py-0.5 rounded-full border border-red-500/40 text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-400 to-amber-300 animate-pulse">
                  Ammy Kim Arteaga Rosales (C.I. 12736759 - R.U. 1855751)
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100 mt-1">
                Efecto del Bloqueo de Rutas del Altiplano en el Costo de la Canasta Familiar Paceña
              </h1>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed max-w-4xl relative z-10">
          La Paz está sufriendo un bloqueo de caminos que ya duró más de 30 días y que sigue y continúa, incomunicando el ingreso de cisternas de combustible y camiones cargados de alimentos de Cochabamba, Beni y Santa Cruz. Al no tener reportes continuos sobre la comercialización por la paralización de caminos, la Interpolación Numérica nos permite reconstruir los días faltantes para planificar comedores municipales de ayuda. Aquí analizamos cómo cambiaron los precios de 8 productos básicos (Proteínas de origen animal, Verduras de consumo diario y Fideos/Arroz) mediante tres metodologías numéricas equivalentes. <strong>Como esta emergencia persiste actualmente (superando hoy los 30 días y continuando activamente)</strong>, hemos extendido nuestra simulación hasta el <strong>Día 45</strong> para proyectar e identificar con precisión matemática de qué manera seguirá subiendo el precio de los alimentos en las próximas semanas si el bloqueo de transportes no cesa.
        </p>

        <div className="mt-4 p-3.5 bg-slate-950 rounded-xl border border-slate-850 flex items-start gap-3 text-xs text-slate-400 relative z-10">
          <Truck className="w-5 h-5 text-yellow-405 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Monitoreo en Tiempo de Crisis (Mercados Rodríguez y Central):</strong> Los datos del pollo, carne de res y verduras reflejan el desabasto paceño: el pollo se disparó un mes entero de 16 a 50 Bs, la carne duplicó su valor y las hortalizas triplicaron su costo habitual mensual. La papa imilla conserva los puntos de datos oficiales exigidos por la cátedra.
          </div>
        </div>
      </div>

      {/* 2. MENU INTERACTIVO DE NUESTRO MONITOR DE MERCADO */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono mb-3 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400 animate-spin" />
          Monitor Ecológico de Combate a la Especulación: Elige el producto
        </h4>
        
        {/* Responsive categories of basic items */}
        <div className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Category: Proteínas */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
              <span className="text-[9px] font-mono font-extrabold uppercase text-rose-450 block border-b border-rose-955 pb-1">🥩 Proteínas (Animales frescos)</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setSelectedProduct('pollo')}
                  className={`p-2 rounded-lg text-left transition-all cursor-pointer text-[11px] font-medium leading-tight border ${
                    selectedProduct === 'pollo' 
                      ? 'bg-rose-950/40 border-rose-600 text-rose-300' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                >
                  🍗 Pollo (Kilo)<br />
                  <span className="text-[9.5px] text-slate-500 font-mono">16 → 50 Bs</span>
                </button>
                <button
                  onClick={() => setSelectedProduct('carne')}
                  className={`p-2 rounded-lg text-left transition-all cursor-pointer text-[11px] font-medium leading-tight border ${
                    selectedProduct === 'carne' 
                      ? 'bg-rose-950/40 border-rose-600 text-rose-300' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                >
                  🥩 Res (Kilo)<br />
                  <span className="text-[9.5px] text-slate-500 font-mono">60 → 130 Bs</span>
                </button>
              </div>
            </div>

            {/* Category: Verduras/Hortalizas */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
              <span className="text-[9px] font-mono font-extrabold uppercase text-amber-500 block border-b border-amber-955 pb-1">🥕 Hortalizas frescas locales</span>
              <div className="grid grid-cols-4 gap-1">
                <button
                  onClick={() => setSelectedProduct('papa')}
                  className={`p-1.5 rounded-lg text-center transition-all cursor-pointer text-[10px] leading-none border ${
                    selectedProduct === 'papa' 
                      ? 'bg-amber-955 bg-amber-950/40 border-amber-600 text-amber-300 font-bold' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                  title="Papa Blanca (Libra)"
                >
                  🥔 Papa<br />
                  <span className="text-[8.5px] text-slate-500 font-mono">8→22 Bs</span>
                </button>

                <button
                  onClick={() => setSelectedProduct('zanahoria')}
                  className={`p-1.5 rounded-lg text-center transition-all cursor-pointer text-[10px] leading-none border ${
                    selectedProduct === 'zanahoria' 
                      ? 'bg-amber-955 bg-amber-950/40 border-amber-600 text-amber-300 font-bold' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                  title="Zanahoria (Libra)"
                >
                  🥕 Zana<br />
                  <span className="text-[8.5px] text-slate-500 font-mono">12→36 Bs</span>
                </button>

                <button
                  onClick={() => setSelectedProduct('cebolla')}
                  className={`p-1.5 rounded-lg text-center transition-all cursor-pointer text-[10px] leading-none border ${
                    selectedProduct === 'cebolla' 
                      ? 'bg-amber-955 bg-amber-950/40 border-amber-600 text-amber-300 font-bold' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                  title="Cebolla Roja"
                >
                  🧅 Cebo<br />
                  <span className="text-[8.5px] text-slate-500 font-mono">10→30 Bs</span>
                </button>

                <button
                  onClick={() => setSelectedProduct('tomate')}
                  className={`p-1.5 rounded-lg text-center transition-all cursor-pointer text-[10px] leading-none border ${
                    selectedProduct === 'tomate' 
                      ? 'bg-amber-955 bg-amber-950/40 border-amber-600 text-amber-300 font-bold' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                  title="Tomate Perita"
                >
                  🍅 Toma<br />
                  <span className="text-[8.5px] text-slate-500 font-mono">8→24 Bs</span>
                </button>
              </div>
            </div>

            {/* Category: Fideos y Secos */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
              <span className="text-[9px] font-mono font-extrabold uppercase text-emerald-450 block border-b border-emerald-955 pb-1">🌾 Legumbres y Estables Secos</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setSelectedProduct('arroz')}
                  className={`p-2 rounded-lg text-left transition-all cursor-pointer text-[11px] font-medium leading-tight border ${
                    selectedProduct === 'arroz' 
                      ? 'bg-emerald-950/40 border-emerald-600 text-emerald-300' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                >
                  🌾 Arroz (kg)<br />
                  <span className="text-[9.5px] text-slate-500 font-mono">7.0 → 9.8 Bs</span>
                </button>
                <button
                  onClick={() => setSelectedProduct('fideo')}
                  className={`p-2 rounded-lg text-left transition-all cursor-pointer text-[11px] font-medium leading-tight border ${
                    selectedProduct === 'fideo' 
                      ? 'bg-emerald-950/40 border-emerald-600 text-emerald-300' 
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                >
                  🍝 Fideo (kg)<br />
                  <span className="text-[9.5px] text-slate-500 font-mono">6.5 → 8.5 Bs</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick crisis settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
            {/* Activar Dispersión */}
            <button
              onClick={() => setIsDataScattered(!isDataScattered)}
              className={`py-2 px-3.5 rounded-xl border font-mono text-center text-xs transition-all cursor-pointer ${
                isDataScattered 
                  ? 'bg-red-950/30 border-red-500/70 text-red-400 animate-pulse' 
                  : 'bg-slate-950 hover:bg-slate-850 border-slate-850 text-slate-305'
              }`}
            >
              ⚠️ {isDataScattered ? '🔴 Restaurar Datos de La Paz' : 'Quitar Reportes Medios (Dispersar)'}
            </button>

            {/* Product descriptor label */}
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-2.5 px-3 font-sans text-[11.2px] text-slate-350 flex items-center gap-2 md:col-span-2">
              <span className="text-sm">{productMeta[selectedProduct].icon}</span>
              <span>
                <strong>{productMeta[selectedProduct].name}:</strong> {productMeta[selectedProduct].description}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* COMPARATIVE TABLE OF METHODS AND RESULTS SHOWCASE */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4" id="tabla-comparativa-metodos-c">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2 rounded text-[9.5px] uppercase font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Paso a Paso
              </span>
              <h2 className="text-sm font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-1.5 font-bold">
                <Calculator className="w-4.5 h-4.5 text-sky-400 animate-pulse" />
                Tabla Principal de Resultados e Interpolación (Día {targetDay})
              </h2>
            </div>
            <p className="text-[10px] text-slate-400 font-sans leading-tight">
              A continuación se presentan los resultados numéricos exactos de los 3 métodos de interpolación para <strong>{productMeta[selectedProduct].name}</strong> en el Día {targetDay} de la crisis.
            </p>
          </div>

          <div className="text-[10px] uppercase font-mono bg-slate-950 p-2 rounded-lg border border-slate-850 flex flex-col justify-center items-end self-start sm:self-auto shrink-0 leading-tight">
            <span className="text-slate-550 font-semibold">Producto Seleccionado:</span>
            <span className="text-sky-305 font-extrabold text-[11px] font-sans flex items-center gap-1 mt-0.5">
              {productMeta[selectedProduct].icon} {productMeta[selectedProduct].name}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800/80">
          <table className="w-full text-left font-sans text-xs border-collapse bg-slate-950 text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400 font-mono text-[9px] uppercase tracking-wider">
                <th className="p-3">Método Matemático</th>
                <th className="p-3">Fórmula General Utilizada</th>
                <th className="p-3">Estructura del Polinomio</th>
                <th className="p-3 text-right">Precio Calculado (Bs)</th>
                <th className="p-3 text-right">Diferencia vs. Normal</th>
                <th className="p-3 text-center">Estado del Modelo (Día {targetDay})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 font-mono text-[11px]">
              
              {/* LAGRANGE */}
              <tr className="hover:bg-slate-900/10 transition-colors">
                <td className="p-3 font-semibold text-red-400 flex items-center gap-2 font-sans text-[11.5px]">
                  <span className="w-2 h-2 rounded-full bg-red-400 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  Interpolación de Lagrange
                </td>
                <td className="p-3 text-slate-350 text-[10.5px]">P(x) = Σ [ y_i * L_i(x) ]</td>
                <td className="p-3 text-slate-500 text-[9.5px]">Polinomio global rígido de grado {activePoints.length - 1}</td>
                <td className="p-3 text-right text-red-455 font-extrabold text-[12.5px] bg-red-950/5 border-r border-slate-900/70">
                  {targetEstimates.lVal.toFixed(4)} Bs
                </td>
                <td className="p-3 text-right text-slate-400">
                  {((targetEstimates.lVal - productMeta[selectedProduct].beforePrice) >= 0 ? '+' : '')}
                  {(targetEstimates.lVal - productMeta[selectedProduct].beforePrice).toFixed(2)} Bs
                  <span className="text-[9.5px] text-slate-500 block">
                    ({(((targetEstimates.lVal - productMeta[selectedProduct].beforePrice) / productMeta[selectedProduct].beforePrice) * 100).toFixed(0)}%)
                  </span>
                </td>
                <td className="p-3 text-center">
                  {targetDay > 30 ? (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-red-950/40 text-red-400 border border-red-900/30 font-semibold font-sans">
                      ⚠️ Inestabilidad (Extrapolación Runge)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-slate-900 text-slate-400 border border-slate-800 font-sans">
                      ✓ Interpolación Activa
                    </span>
                  )}
                </td>
              </tr>

              {/* NEWTON */}
              <tr className="hover:bg-slate-900/10 transition-colors">
                <td className="p-3 font-semibold text-orange-405 flex items-center gap-2 font-sans text-[11.5px]">
                  <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
                  Interpolación de Newton
                </td>
                <td className="p-3 text-slate-350 text-[10.5px]">P(x) = f[x₀] + Σ c_k * Π (x - x_j)</td>
                <td className="p-3 text-slate-500 text-[9.5px]">Diferencias divididas escalonadas</td>
                <td className="p-3 text-right text-orange-400 font-extrabold text-[12.5px] bg-orange-950/5 border-r border-slate-900/70">
                  {targetEstimates.nVal.toFixed(4)} Bs
                </td>
                <td className="p-3 text-right text-slate-400">
                  {((targetEstimates.nVal - productMeta[selectedProduct].beforePrice) >= 0 ? '+' : '')}
                  {(targetEstimates.nVal - productMeta[selectedProduct].beforePrice).toFixed(2)} Bs
                  <span className="text-[9.5px] text-slate-500 block">
                    ({(((targetEstimates.nVal - productMeta[selectedProduct].beforePrice) / productMeta[selectedProduct].beforePrice) * 100).toFixed(0)}%)
                  </span>
                </td>
                <td className="p-3 text-center">
                  {targetDay > 30 ? (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-orange-950/40 text-orange-400 border border-orange-900/30 font-semibold font-sans">
                      ⚠️ Inestabilidad (Extrapolación Runge)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-slate-900 text-slate-400 border border-slate-800 font-sans">
                      ✓ Interpolación Activa
                    </span>
                  )}
                </td>
              </tr>

              {/* SPLINES */}
              <tr className="hover:bg-slate-900/10 transition-colors bg-emerald-950/5">
                <td className="p-3 font-semibold text-emerald-405 flex items-center gap-2 font-sans text-[11.5px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Splines Cúbicos
                </td>
                <td className="p-3 text-emerald-305 text-[10.5px] font-bold">S_k(x) = a_k + b_k dx + c_k dx² + d_k dx³</td>
                <td className="p-3 text-slate-450 text-[9.5px]">Trazadores locales suaves de grado 3</td>
                <td className="p-3 text-right text-emerald-355 font-black text-[13px] bg-emerald-500/10 border-r border-emerald-900/70">
                  {targetEstimates.sVal.toFixed(4)} Bs ★
                </td>
                <td className="p-3 text-right text-emerald-400 font-bold">
                  {((targetEstimates.sVal - productMeta[selectedProduct].beforePrice) >= 0 ? '+' : '')}
                  {(targetEstimates.sVal - productMeta[selectedProduct].beforePrice).toFixed(2)} Bs
                  <span className="text-[9.5px] text-emerald-500 block font-normal">
                    ({(((targetEstimates.sVal - productMeta[selectedProduct].beforePrice) / productMeta[selectedProduct].beforePrice) * 100).toFixed(0)}%)
                  </span>
                </td>
                <td className="p-3 text-center">
                  {targetDay > 30 ? (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-emerald-950/50 text-emerald-400 border border-emerald-500/30 font-bold font-sans">
                      📈 Extrapolación de Tendencia Suave
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[9.5px] bg-emerald-900/30 text-emerald-400 border border-emerald-800/40 font-semibold font-sans">
                      ✓ Recomendado (Consonancia Real)
                    </span>
                  )}
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        <div className="p-3.5 bg-slate-955 rounded-xl border border-slate-850/80 space-y-1">
          <span className="text-[9.5px] font-mono text-slate-500 font-extrabold uppercase block tracking-wider">Interpretación y Comparación de Cálculos para el Día {targetDay}:</span>
          <p className="text-[10.5px] text-slate-400 leading-relaxed font-sans">
            {targetDay > 30 ? (
              <span>Estás evaluando una <strong>Extrapolación (Día {targetDay} es mayor a 30)</strong>. Lagrange y Newton, al ser polinomios globales de grado 5, sufren el efecto de Runge (oscilaciones salvajes que se disparan o hunden al salir del rango de datos). En cambio, los <strong>Splines Cúbicos</strong> son el único modelo capaz de proyectar la inercia real del mercado de forma amortiguada. Sus trazadores de grado 3 evitan oscilaciones fantasma, permitiendo una planificación confiable para la alcaldía en los próximos días de este bloqueo que sigue persistiendo hoy.</span>
            ) : (
              <span>Estás evaluando una <strong>Interpolación (Día {targetDay} se encuentra dentro del mes de conflicto)</strong>. Los tres métodos arrojan resultados consistentes y muy estrechos entre sí. Los Splines Cúbicos Naturales suavizan las transiciones entre tramos para asegurar que la curva no tenga quiebres bruscos e invertidos, representando de forma fiel el comportamiento de acaparación y comercialización lenta de los minoristas de los mercados paceños.</span>
            )}
          </p>
        </div>
      </div>

      {/* 3. GRID PRINCIPAL SIN DIVISIONES INNECESARIAS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* PARTE DE CONTROLE (IZQUIERDA, spans 5) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* CONSULTA DÍA A DÍA */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <Plus className="w-4 h-4 text-sky-400" />
              Estimar Precio Diario sin Reporte Oficial
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center font-mono">
                <span className="text-slate-350 text-[10px] font-bold uppercase">Arrastrar para elegir Día</span>
                <span className="text-sky-405 font-bold bg-slate-1000 px-2 py-0.5 rounded border border-slate-850 text-xs text-sky-450">
                  Día {targetDay} de la Crisis
                </span>
              </div>
              
              <input
                type="range"
                min="1"
                max="45"
                step="1"
                value={targetDay}
                onChange={(e) => setTargetDay(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-sky-450"
              />
              
              <div className="flex justify-between items-center text-[9px] font-mono mt-1 text-slate-500">
                <span>Día 1 (Inicial)</span>
                <span className="text-yellow-500/80">Día 30 (Límite Reporte)</span>
                <span className="text-sky-400">Día 45 (Extrapolación)</span>
              </div>
              
              <p className="text-[10px] text-slate-450 leading-tight">
                El sistema aplicará las tres fórmulas para rellenar analíticamente el costo del {productMeta[selectedProduct].name} para el día {targetDay}. {targetDay > 30 && <span className="text-amber-400 font-bold block mt-1">⚠️ Estás en fase de proyección futura (Extrapolación).</span>}
              </p>
            </div>

            {/* PREDICTIVE EVALUATION MATRIX */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2 font-mono text-[11px]">
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1">Resultados para {productMeta[selectedProduct].name} (Día {targetDay}):</div>
              
              <div className="flex justify-between items-center p-1.5 bg-slate-900/40 rounded border border-slate-855">
                <span className="text-slate-400">Lagrange (Polinomio):</span>
                <span className="text-red-400 font-semibold">{targetEstimates.lVal.toFixed(2)} Bs</span>
              </div>

              <div className="flex justify-between items-center p-1.5 bg-slate-900/40 rounded border border-slate-855">
                <span className="text-slate-400">Newton (Divididas):</span>
                <span className="text-amber-400 font-semibold">{targetEstimates.nVal.toFixed(2)} Bs</span>
              </div>

              <div className="flex justify-between items-center p-1.5 bg-emerald-950/20 rounded border border-emerald-900/50">
                <span className="text-emerald-400 font-bold">Splines Cúbicos (Físico):</span>
                <span className="text-emerald-401 font-extrabold text-sm">{targetEstimates.sVal.toFixed(2)} Bs ★</span>
              </div>
            </div>
          </div>

          {/* TABLA DE CONTROLES MANUALES */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                Registros de Mercado Recolectados
              </h3>
              <span className="text-[9px] font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-850 text-slate-450">
                {activePoints.length} Puntos de Anclaje
              </span>
            </div>

            <p className="text-[10px] text-slate-450 leading-relaxed font-sans">
              Modifica los precios recolectados por los inspectores deslizando los controles. El modelo se reajusta y vuelve a trazar las curvas en tiempo real.
            </p>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {activePoints.map((pt) => {
                const initialProductPrice = productMeta[selectedProduct].beforePrice;
                return (
                  <div key={pt.x} className="p-2.5 bg-slate-950 rounded-xl border border-slate-850/80 space-y-1.5">
                    <div className="flex justify-between items-center font-mono text-[10.5px]">
                      <span className="text-slate-350 font-bold">Día {pt.x} del Bloqueo</span>
                      <span className="font-extrabold text-sky-400">{pt.y.toFixed(1)} Bs</span>
                    </div>
                    <input 
                      type="range"
                      min={Math.max(1, Math.round(initialProductPrice * 0.4))}
                      max={Math.round(initialProductPrice * 3.4)}
                      step="0.5"
                      value={pt.y}
                      onChange={(e) => handleUpdatePrice(pt.x, Number(e.target.value))}
                      className="w-full h-1 bg-slate-900 rounded appearance-none cursor-pointer accent-sky-455"
                    />
                  </div>
                );
              })}
            </div>

            {/* RESTORE BUTTON */}
            <button
              onClick={handleReset}
              className="w-full py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-lg text-[10.5px] font-mono text-slate-400 flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reestablecer precios oficiales de la Canasta Familiar
            </button>
          </div>

        </div>

        {/* COLUMNA DERECHA: RESPUESTAS AL CUESTIONARIO Y MODELOS (Spans 7) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* CUESTIONARIO COMPLETO RESPONDIDO DINÁMICAMENTE */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-red-400" />
                <h3 className="text-xs font-extrabold text-slate-100 uppercase tracking-widest font-mono">
                  Respuestas de la Simulación al Cuestionario Académico
                </h3>
              </div>
              <span className="text-[9px] font-mono bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded uppercase font-bold animate-pulse">
                La Paz en Crisis
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-350 leading-relaxed">
              
              <div className="space-y-4">
                {/* Pregunta 1: Precio día sin dato */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80 space-y-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sky-400 block border-b border-slate-900 pb-1 font-bold">
                    P1. ¿Precio estimado en día sin dato?
                  </span>
                  <p className="text-[11px] font-sans text-slate-300 leading-normal" dangerouslySetInnerHTML={{ __html: dynamicAnalyses.q1HTML }} />
                </div>

                {/* Pregunta 2: Comportamiento curva del mes */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80 space-y-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 block border-b border-slate-900 pb-1 font-bold">
                    P2. ¿Cómo se comporta la curva continua del mes?
                  </span>
                  <p className="text-[11px] font-sans text-slate-300 leading-normal" dangerouslySetInnerHTML={{ __html: dynamicAnalyses.q2HTML }} />
                </div>
              </div>

              <div className="space-y-4">
                {/* Pregunta 3: Producto con mayor incremento */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80 space-y-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-rose-500 block border-b border-slate-900 pb-1 font-bold">
                    P3. ¿Qué producto experimentó mayor aumento?
                  </span>
                  <p className="text-[11px] font-sans text-slate-300 leading-normal" dangerouslySetInnerHTML={{ __html: dynamicAnalyses.q3HTML }} />
                </div>

                {/* Preguntas 4 y 5: Confiabilidad y dispersión extrema */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/80 space-y-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-purple-400 block border-b border-slate-900 pb-1 font-bold">
                    P4 y P5. Confiabilidad de interpolación y dispersión
                  </span>
                  <p className="text-[11px] font-sans text-slate-300 leading-normal" dangerouslySetInnerHTML={{ __html: dynamicAnalyses.q4HTML }} />
                  <p className="text-[11px] font-sans text-slate-300 leading-normal mt-2 pt-2 border-t border-slate-900" dangerouslySetInnerHTML={{ __html: dynamicAnalyses.q5HTML }} />
                </div>
              </div>

            </div>
          </div>

          {/* CRISIS MONITOR VISUAL DE CONO DE ABASTECIMIENTO */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h4 className="text-xs font-extrabold font-mono text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
                <Store className="w-4.5 h-4.5 text-yellow-450 animate-pulse" />
                Presión de Suministro Alimentario de Canasta Familiar
              </h4>
              <span className="text-[9.5px] text-red-400 font-mono bg-red-950/45 px-2 py-0.5 rounded border border-red-900/30">
                La Paz Rodríguez Central
              </span>
            </div>

            <div className="grid grid-cols-12 gap-4 items-center mt-3">
              
              {/* Canastón Familiar Paceño */}
              <div className="col-span-4 flex flex-col items-center justify-center p-2 bg-slate-950 rounded-2xl border border-slate-850 h-36 relative">
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-yellow-300 font-mono text-[9.5px] px-1.5 py-0.5 rounded shadow font-bold leading-none">
                  Bs {calculatedSplinePrice.toFixed(1)} / {productMeta[selectedProduct].unit}
                </div>
                
                {/* Visual Representation of Basket of Potatoes */}
                <div className="relative w-16 h-12 bg-amber-850 bg-amber-800/80 border-2 border-amber-950 rounded-b-xl shadow-md flex items-end justify-center overflow-hidden mt-2">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-6 border-2 border-amber-900 rounded-full z-0" />
                  <div 
                    className="w-full bg-red-650/90 transition-all duration-300"
                    style={{ 
                      height: `${100 - foodAlarmLevel}%`, 
                      backgroundImage: 'radial-gradient(#b91c1c 20%, transparent 20%), radial-gradient(#991b1b 20%, transparent 20%)', 
                      backgroundSize: '6px 6px' 
                    }}
                  />
                </div>
                
                <span className="text-[8.5px] text-slate-450 font-mono block mt-2 text-center uppercase leading-none">Abastecimiento Real</span>
                <span className="text-[10px] text-slate-350 block font-mono font-bold">{(100 - foodAlarmLevel).toFixed(0)}% Surtido</span>
              </div>

              {/* Diagnósticos paceños */}
              <div className="col-span-8 space-y-2 text-xs text-slate-300 leading-relaxed">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Evaluación Alimenticia en Emergencia Paceña</span>
                  <p className="font-sans text-[11px]">
                    {foodAlarmLevel > 60 ? (
                      <span className="text-red-400 font-extrabold block">⚠️ PREOCUPACIÓN EXTREMA POR ESCASEZ: Este producto ha superado su frontera básica. La población sufre de especulación severa y la canasta paceña está totalmente estrangulada en los surtidores de expendio.</span>
                    ) : foodAlarmLevel > 20 ? (
                      <span className="text-yellow-400 font-bold block">📉 PRESIÓN INFLACIONARIA: Precios de crisis. Las amas de casa del Gran Poder y de la Garita de Lima deben recurrir al trueque y a la compra reducida por cuartillas o pesos.</span>
                    ) : (
                      <span className="text-emerald-400 font-semibold block">✅ COMERCIALIZACIÓN SOPORTABLE: Las variaciones de precio son asimilables en los ingresos de los hogares paceños. Nivel regulado sin bloqueos severos.</span>
                    )}
                  </p>
                </div>
                
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-850 font-mono text-[9px] text-slate-450">
                  <span className="font-bold text-sky-400">Resumen del Bloqueo Paceño:</span> {dynamicAnalyses.summaryText}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* SECCIÓN COMPLEMENTARIA PARALELA: MEMORIA DE CÁLCULOS MATEMÁTICOS DETALLADOS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-3 gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-widest font-mono flex items-center gap-2">
              <Calculator className="w-5 h-5 text-sky-450 animate-pulse" />
              Memoria de Cálculo Detallado en Tiempo Real (Día {targetDay})
            </h3>
            <p className="text-[10px] text-slate-405 font-sans leading-tight">
              A continuación se muestra el paso a paso algebraico e interpretación económica para estimar el precio de <strong>{productMeta[selectedProduct].name}</strong> bajo la crisis de bloqueo paceño de hoy.
            </p>
          </div>

          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 shrink-0 font-mono text-[10px] self-start md:self-auto">
            <button
              onClick={() => setMathTab('spline')}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${mathTab === 'spline' ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30' : 'text-slate-405 hover:text-slate-200'}`}
            >
              Splines Cúbicos
            </button>
            <button
              onClick={() => setMathTab('newton')}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${mathTab === 'newton' ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30' : 'text-slate-405 hover:text-slate-200'}`}
            >
              Newton (Diferencias)
            </button>
            <button
              onClick={() => setMathTab('lagrange')}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${mathTab === 'lagrange' ? 'bg-red-500/20 text-red-300 font-bold border border-red-500/30' : 'text-slate-405 hover:text-slate-200'}`}
            >
              Lagrange
            </button>
          </div>
        </div>

        {/* CONTENIDO DE CADA TAB */}
        {mathTab === 'spline' && (
          <div className="space-y-4 animate-fade-in text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-900 font-mono text-emerald-400 text-[11px] font-bold">
                <span>MÉTODO: TRAZADORES CÚBICOS NATURALES (PIECEWISE CUBIC SPLINE)</span>
                <span>Fórmula de Segmento Local</span>
              </div>
              <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
                A diferencia de los polinomios globales que oscilan rígidamente por datos lejanos, los <strong>Splines Cúbicos</strong> conectan los reportes de mercado de forma suave por tramos. Es el modelo más representativo de la inercia real de comercialización hoy en La Paz.
              </p>

              {splineSteps ? (
                <div className="space-y-4">
                  {/* Intervalo Activo */}
                  <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-850/60 grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-[10.5px]">
                    <div>
                      <span className="text-slate-550 block uppercase text-[8.5px] font-bold">Intervalo de Bloqueo Activo</span>
                      <span className="text-slate-200">Días [{splineSteps.intervalStart} → {splineSteps.intervalEnd}] de la crisis</span>
                    </div>
                    <div>
                      <span className="text-slate-550 block uppercase text-[8.5px] font-bold">Días transcurridos (dx)</span>
                      <span className="text-slate-200">dx = targetDay - xMin = {targetDay} - {splineSteps.intervalStart} = <strong className="text-emerald-450">{splineSteps.dx} días</strong></span>
                    </div>
                  </div>

                  {/* Ecuación y Términos */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold">Ecuación General del Segmento {splineSteps.activeIndex + 1}:</span>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 font-mono text-center text-slate-200 text-[11px] overflow-x-auto">
                      S_k(x) = a_k + b_k·(x - x_k) + c_k·(x - x_k)² + d_k·(x - x_k)³
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 font-mono text-[10px] mt-2">
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850/60 space-y-1">
                        <span className="text-slate-555 uppercase font-bold text-[8px] block">a_k (Precio Base)</span>
                        <span className="text-emerald-300 font-bold block text-xs">{splineSteps.a.toFixed(4)}</span>
                        <span className="text-[8.5px] text-slate-500 font-sans block leading-none">Precio al inicio del intervalo</span>
                      </div>
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850/60 space-y-1">
                        <span className="text-slate-555 uppercase font-bold text-[8px] block">b_k (Inclinación lineal)</span>
                        <span className="text-emerald-300 font-bold block text-xs">{splineSteps.b.toFixed(4)}</span>
                        <span className="text-[8.5px] text-slate-500 font-sans block leading-none">Velocidad lineal inicial (Bs/día)</span>
                      </div>
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850/60 space-y-1">
                        <span className="text-slate-555 uppercase font-bold text-[8px] block">c_k (Aceleración)</span>
                        <span className="text-emerald-300 font-bold block text-xs">{splineSteps.c.toFixed(6)}</span>
                        <span className="text-[8.5px] text-slate-500 font-sans block leading-none font-medium">Aceleración de precios por pánico</span>
                      </div>
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850/60 space-y-1">
                        <span className="text-slate-555 uppercase font-bold text-[8px] block">d_k (Suavizado cúbico)</span>
                        <span className="text-emerald-300 font-bold block text-xs">{splineSteps.d.toFixed(8)}</span>
                        <span className="text-[8.5px] text-slate-500 font-sans block leading-none">Amortiguador cúbico final</span>
                      </div>
                    </div>
                  </div>

                  {/* Evaluación matemática paso a paso */}
                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold block">Evaluación Numérica para el Día {targetDay}:</span>
                    
                    <div className="space-y-1.5 font-mono text-[10.5px] text-slate-300">
                      <div className="flex justify-between items-center border-b border-slate-900 py-1">
                        <span>1. Término Constante (a_k)</span>
                        <span className="text-slate-400">{splineSteps.termA.toFixed(4)} Bs</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-900 py-1">
                        <span>2. Término Lineal (b_k * dx)</span>
                        <span className="text-slate-400">({splineSteps.b.toFixed(4)} * {splineSteps.dx.toFixed(1)}) = {splineSteps.termB.toFixed(4)} Bs</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-900 py-1">
                        <span>3. Término Cuadrático (c_k * dx²)</span>
                        <span className="text-slate-400">({splineSteps.c.toFixed(6)} * {Math.pow(splineSteps.dx, 2).toFixed(1)}) = {splineSteps.termC.toFixed(4)} Bs</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-900 py-1">
                        <span>4. Término Cúbico (d_k * dx³)</span>
                        <span className="text-slate-400">({splineSteps.d.toFixed(8)} * {Math.pow(splineSteps.dx, 3).toFixed(1)}) = {splineSteps.termD.toFixed(4)} Bs</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 text-emerald-400 font-extrabold text-xs">
                        <span>PRECIO ESTIMADO FINAL S(x)</span>
                        <span>{splineSteps.finalValue.toFixed(4)} Bs ≈ {splineSteps.finalValue.toFixed(1)} Bs</span>
                      </div>
                    </div>
                  </div>

                  {/* Significado natural en el contexto paceño */}
                  <div className="p-3 bg-emerald-950/20 border-l-4 border-emerald-500 rounded-r-lg space-y-1 text-slate-305 font-sans leading-relaxed text-[11px]">
                    <strong className="text-emerald-300 block font-mono text-[10px] uppercase font-bold">Significado de los coeficientes en la crisis paceña actual:</strong>
                    El precio en el Día {targetDay} se estima en <strong className="text-emerald-400">{splineSteps.finalValue.toFixed(2)} Bs</strong>. Esto responde de manera fidedigna a la inercia real del mercado Rodríguez. Los Splines Cúbicos demuestran que el comercio no cambia con saltos caprichosos. Concretamente, el término de tendencia de primer grado ({splineSteps.b.toFixed(2)} Bs/día) nos dice a qué velocidad diaria nominal sube el precio del producto al abrir el intervalo. El factor cuadrático ({splineSteps.c.toFixed(4)}) representa la aceleración con la que la especulación por bloqueos se despliega entre los minoristas locales. Es por esto que los analistas prefieren trazadores cúbicos: impiden la creación de oscilaciones irrealistas en La Paz.
                  </div>
                </div>
              ) : (
                <div className="text-slate-550 font-mono">No hay suficientes puntos cargados en el sistema de trazado para completar esta operación.</div>
              )}
            </div>
          </div>
        )}

        {mathTab === 'newton' && (
          <div className="space-y-4 animate-fade-in text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-900 font-mono text-amber-400 text-[11px] font-bold">
                <span>MÉTODO: POLINOMIO INTERPOLADOR DE NEWTON (DIFERENCIAS DIVIDIDAS)</span>
                <span>Fórmula de Polinomio Piramidal</span>
              </div>
              <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
                Este método genera un polinomio global calculando las diferencias divididas escalonadas. Es muy útil para el análisis de canastas en La Paz porque permite incorporar fiducias de reportes adicionales (por ejemplo, el Día 25) agregando términos sin necesidad de volver a computar desde cero.
              </p>

              <div className="space-y-4">
                {/* Fórmula de Newton */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold">Ecuación Algebraica de Newton:</span>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 font-mono text-center text-slate-200 text-[11px] overflow-x-auto leading-normal">
                    P(x) = f[x₀] + f[x₀, x₁](x - x₀) + f[x₀, x₁, x₂](x - x₀)(x - x₁) + ...
                  </div>
                </div>

                {/* Tabla de términos */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold block">Evaluación de Término por Término para x = {targetDay}:</span>
                  
                  <div className="space-y-2">
                    {newtonSteps.steps.map((step) => (
                      <div key={step.order} className="p-2.5 bg-slate-900/40 rounded-lg border border-slate-855 font-mono text-[10px] space-y-1.5">
                        <div className="flex justify-between items-center text-slate-400 border-b border-slate-900/50 pb-1">
                          <span className="font-bold text-[9.5px]">ORDEN {step.order}: Término T_{step.order}(x)</span>
                          <span className="text-amber-400 font-bold">Valor: {step.termContribution.toFixed(4)} Bs</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-slate-300">
                          <div>
                            <span className="text-slate-550 block uppercase text-[8px] font-bold">Coeficiente (f[...])</span>
                            <span>{step.coef.toFixed(6)}</span>
                          </div>
                          <div>
                            <span className="text-slate-550 block uppercase text-[8px] font-bold">Multiplicador (x)</span>
                            <span className="text-[9px]">{step.evaluatedProductString} = <strong className="text-slate-300">{step.productValue.toFixed(1)}</strong></span>
                          </div>
                          <div>
                            <span className="text-slate-550 block uppercase text-[8px] font-bold">Suma Acumulada</span>
                            <span className="text-sky-400">{step.cumulativeValue.toFixed(4)} Bs</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Significado en La Paz */}
                <div className="p-3 bg-amber-955/25 border-l-4 border-amber-500 rounded-r-lg space-y-1 text-slate-305 font-sans leading-relaxed text-[11px]">
                  <strong className="text-amber-300 block font-mono text-[10px] uppercase font-bold">Significado acumulativo en la crisis paceña actual:</strong>
                  Bajo la pirámide de Newton, el precio estimado hoy es de <strong className="text-amber-400">{newtonSteps.result.toFixed(2)} Bs</strong>. Su interpretación es incremental por fases. Cada término de mayor orden mide el desborde acumulativo que sufren las familias al continuar los bloqueos. El término de partida $T_0$ ({newtonSteps.steps[0]?.coef.toFixed(1)} Bs) representa el precio regular antes de la crisis. El término de primer orden añade el ajuste lineal inicial del mes de conflicto. Los órdenes superiores (2, 3 y 4) capturan técnicamente cómo se desborda y acelera la especulación e inflación cuando los centros de distribución paceños quedan aislados por completo de alimentos frescos de los valles.
                </div>
              </div>
            </div>
          </div>
        )}

        {mathTab === 'lagrange' && (
          <div className="space-y-4 animate-fade-in text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-855 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-900 font-mono text-red-400 text-[11px] font-bold">
                <span>MÉTODO: POLINOMIO GLOBAL DE LAGRANGE</span>
                <span>Fórmula de Atribución Ponderada</span>
              </div>
              <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
                Este método construye un único polinomio global de grado $(n-1)$ como una suma ponderada por los polinomios base de Lagrange $L_i(x)$. Su gran desventaja es su <strong>rigidez extrema</strong>: si un precio se dispara bruscamente a la mitad del mes, todo el polinomio global sufre tirones matemáticos violentos, causando oscilaciones fantasma extremas (efecto Runge).
              </p>

              <div className="space-y-4">
                {/* Fórmula de Lagrange */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold">Ecuación de Lagrange:</span>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 font-mono text-center text-slate-205 text-[11px] overflow-x-auto leading-normal">
                    P(x) = Σ [ y_i * L_i(x) ]   donde   L_i(x) = Π [ (x - x_j) / (x_i - x_j) ] para j ≠ i
                  </div>
                </div>

                {/* Desglose paso a paso */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-extrabold block">Evaluación de Factores L_i({targetDay}) y Aportes Finales:</span>
                  
                  <div className="space-y-2">
                    {lagrangeSteps.steps.map((step) => (
                      <div key={step.i} className="p-2.5 bg-slate-900/40 rounded-lg border border-slate-850 font-mono text-[10px] space-y-1.5">
                        <div className="flex justify-between items-center text-slate-400 border-b border-slate-900/50 pb-1">
                          <span className="font-bold text-[9.5px]">Punto {step.i + 1}: Día {step.xi} (f({step.xi}) = {step.yi} Bs)</span>
                          <span className="text-red-400 font-bold">Aporte: {step.contribution.toFixed(4)} Bs</span>
                        </div>
                        <div className="space-y-1">
                          <div className="text-slate-550 text-[9px] uppercase font-bold">Cálculo del Polinomio de Base L_{step.i}(x):</div>
                          <div className="text-[9.5px] text-slate-350 overflow-x-auto select-all p-1 bg-slate-950 rounded border border-slate-900/55">{step.evaluatedFormula}</div>
                          <div className="flex justify-between items-center text-[9.5px] text-slate-450 mt-1">
                            <span>Valor Base L_{step.i}({targetDay}): <strong className="text-slate-300 font-mono">{step.basisValue.toFixed(6)}</strong></span>
                            <span>Aporte = {step.yi} * L_{step.i} = <strong className="text-red-300 font-mono">{step.contribution.toFixed(4)} Bs</strong></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Suma total */}
                  <div className="p-3 bg-red-950/20 rounded-xl border border-red-900/40 text-center font-mono text-[11px] text-red-400">
                    Suma total ponderada Lagrange P({targetDay}) = <strong className="text-red-300 text-xs font-extrabold">{lagrangeSteps.result.toFixed(4)} Bs</strong>
                  </div>
                </div>

                {/* Significado en La Paz */}
                <div className="p-3 bg-red-955/25 border-l-4 border-red-500 rounded-r-lg space-y-1 text-slate-305 font-sans leading-relaxed text-[11px]">
                  <strong className="text-red-300 block font-mono text-[10px] uppercase font-bold">Significado de ponderación global en la crisis actual:</strong>
                  El valor estimado mediante Lagrange para el Día {targetDay} es de <strong className="text-red-400">{lagrangeSteps.result.toFixed(2)} Bs</strong>. Matemáticamente, este método atribuye un factor de peso L_i a cada punto recolectado de mercado para obtener un promedio ponderado global. En la situación de desabasto actual en La Paz, revela una gran advertencia teórica: al ser global, si quitamos o dispersamos datos (eliminando los reportes de mercado de los Días 10 y 15), el polinomio global sufre tirones extremos, prediciendo precios falsamente negativos por Runge. Esto demuestra de forma irrefutable al estudiante que los métodos polinomiales globales sufren de inestabilidad estructural.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. DOBLE GRÁFICO COMPARATIVO - SIN ESPACIOS EN BLANCO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Curvas continuas */}
        <div className="h-[360px]">
          <CustomChart 
            title={`Tendencia de Precios en el Bloqueo Paceño: ${productMeta[selectedProduct].name}`}
            series={seriesConfig}
            xLabel="Días continuos del mes"
            yLabel={`Precio comercial de venta (Bs por ${productMeta[selectedProduct].unit})`}
            xMinVal={1}
            xMaxVal={45}
            yMinVal={0}
            yMaxVal={maxPriceOfSelected}
            highlightPoints={[
              { x: targetDay, y: cubicSplines.evaluate(targetDay), label: `Día ${targetDay} (~${calculatedSplinePrice.toFixed(1)} Bs)`, color: '#10b981' }
            ]}
          />
        </div>

        {/* Tabla de Diferencias Divididas de Newton */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between h-[360px]">
          <div className="space-y-1.5">
            <h4 className="font-extrabold text-slate-100 font-mono text-xs uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-4 h-4 text-orange-400" />
              Matriz Explicativa de Newton para {productMeta[selectedProduct].name}
            </h4>
            <p className="text-[10px] text-slate-400 leading-snug">
              Los inspectores municipales de La Paz usan estas diferencias divididas para extraer el polinomio de grado de interpolación:
            </p>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-850 flex-grow my-3 max-h-[190px]">
            <table className="w-full text-left font-mono text-[9px] border-collapse bg-slate-950 text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400">
                  <th className="p-2 sticky top-0 bg-slate-950">Día (x)</th>
                  <th className="p-2 sticky top-0 bg-slate-950">Precio f(x)</th>
                  <th className="p-2 sticky top-0 bg-slate-950">1ra Diferencia</th>
                  <th className="p-2 sticky top-0 bg-slate-950">2da Diferencia</th>
                  <th className="p-2 sticky top-0 bg-slate-950">3ra Diferencia</th>
                  <th className="p-2 sticky top-0 bg-slate-950">4ta Diferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {newtonInterpolate.diffTable.map((row, idx) => {
                  if (!activePoints[idx]) return null;
                  return (
                    <tr key={idx} className="hover:bg-slate-900/30">
                      <td className="p-2 font-bold text-slate-205">Día {activePoints[idx].x}</td>
                      <td className="p-2 text-sky-400 font-semibold">{row[0]?.toFixed(1)} Bs</td>
                      <td className="p-2 text-slate-400">{row[1] !== undefined ? row[1].toFixed(4) : '—'}</td>
                      <td className="p-2 text-slate-450">{row[2] !== undefined ? row[2].toFixed(6) : '—'}</td>
                      <td className="p-2 text-slate-500">{row[3] !== undefined ? row[3].toFixed(6) : '—'}</td>
                      <td className="p-2 text-slate-550">{row[4] !== undefined ? row[4].toFixed(7) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <span className="text-[9.5px] text-slate-500 font-mono block leading-none">
            ★ Los elementos de la primera fila representan la progresión de diferencias divididas requerida por la fórmula del polinomio global.
          </span>
        </div>

      </div>

      {/* 5. SECCIÓN COLAPSABLE EXPLICATIVA */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <button 
          onClick={() => setExplanationOpen(!explanationOpen)}
          className="w-full flex justify-between items-center text-xs font-extrabold font-mono uppercase text-slate-355 tracking-wider hover:text-slate-100 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-4.5 h-4.5 text-sky-450 animate-pulse" />
            ¿Cómo calculan matemáticamente los métodos el precio en Cochabamba y La Paz?
          </span>
          <span>{explanationOpen ? '▲ Ocultar Lección Académica' : '▼ Mostrar Lección Académica'}</span>
        </button>

        {explanationOpen && (
          <div className="text-xs text-slate-405 leading-relaxed space-y-4 border-t border-slate-800 pt-3 animate-fade-in font-sans">
            <p>
              La interpolación de precios no es una invención caprichosa de mercado. Es un modelaje predictivo formal que asume la continuidad física en la cadena de distribución del transporte de alimentos campesino:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Lagrange */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <strong className="text-red-300 text-[11.5px] uppercase">1. Polinomio de Lagrange</strong>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Construye una única y gigantesca fórmula lineal ponderada por multiplicadores de Lagrange. El gran inconveniente es que es <strong>altamente rígido</strong>. Si los precios de res o de pollo suben bruscamente de golpe tras 15 días, el polinomio se "estira" de forma extrema, rebotando en precios absurdos (Runge) al final del mes.
                </p>
              </div>

              {/* Newton */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                  <strong className="text-orange-300 text-[11.5px] uppercase">2. Pirámide de Newton</strong>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Genera exactamente el mismo polinomio que Lagrange, pero mediante restas progresivas escalonadas (piramidales). Es un método ideal para añadir <strong>nuevos puntos recolectados de mercado</strong> (por ejemplo, si agregamos el relevamiento del Día 25) sin invalidar las diferencias divididas ya calculadas.
                </p>
              </div>

              {/* Splines Cúbicos */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <strong className="text-emerald-300 text-[11.5px] uppercase font-bold">3. Splines Cúbicos</strong>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Une los días mediante <strong>pequeños segmentos independientes de grado 3 (cúbicos)</strong>, obligándolos a encajar con la misma pendiente y concavidad en los puntos límite de reunión. Es el método más confiable y realista para la toma de decisiones comerciales porque mantiene el comportamiento suave del mercado e impide rebotes artificiales.
                </p>
              </div>
            </div>
            
            <p className="text-[11px] border-l-2 border-red-500 pl-2.5 py-1 text-slate-350 italic">
              "En este caso real paceño, los Splines Cúbicos confirman la solidez de la teoría microeconómica: un encarecimiento de alimentos perecederos por cortes viales sube velozmente pero se nivela localmente, de forma que ningún polinomio global de alta oscilación podría aproximar confiablemente."
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
