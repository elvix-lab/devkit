/**
 * High-Precision Mathematical Curve Fitting Engine
 * Client-side Zero-backend Least Squares & Non-linear Regression
 */

export interface DataPoint {
  x: number;
  y: number;
}

export type FitModelType =
  | 'linear'
  | 'quadratic'
  | 'cubic'
  | 'quartic'
  | 'exponential'
  | 'logarithmic'
  | 'power'
  | 'hyperbolic'
  | 'gaussian'
  | 'logistic4pl';

export interface ModelParameter {
  name: string;
  symbol: string;
  value: number;
  description: string;
}

export interface FitResult {
  modelType: FitModelType;
  modelName: string;
  modelNameEn: string;
  parameters: ModelParameter[];
  equationText: string;
  latexEquation: string;
  jsCode: string;
  pythonCode: string;
  excelFormula: string;
  predict: (x: number) => number;
  points: Array<{
    x: number;
    y: number;
    yHat: number;
    residual: number;
  }>;
  n: number;
  rSquared: number;
  adjRSquared: number;
  rmse: number;
  mae: number;
  sse: number;
  aic: number;
  warnings: string[];
}

export interface ModelDef {
  type: FitModelType;
  name: string;
  nameEn: string;
  formula: string;
  description: string;
  minPoints: number;
  category: '线性与多项式' | '指数与对数' | '非线性与特殊模型';
}

export const AVAILABLE_MODELS: ModelDef[] = [
  {
    type: 'linear',
    name: '一元线性回归 (Linear)',
    nameEn: 'Linear Regression',
    formula: 'y = a · x + b',
    description: '最经典的最小二乘线性拟合，适用于具有恒定变化率的简单趋势',
    minPoints: 2,
    category: '线性与多项式',
  },
  {
    type: 'quadratic',
    name: '二次多项式拟合 (Quadratic)',
    nameEn: 'Quadratic Polynomial',
    formula: 'y = a · x² + b · x + c',
    description: '抛物线特征拟合，适用于具有单一极值点（极大/极小）的加速度或峰谷曲线',
    minPoints: 3,
    category: '线性与多项式',
  },
  {
    type: 'cubic',
    name: '三次多项式拟合 (Cubic)',
    nameEn: 'Cubic Polynomial',
    formula: 'y = a · x³ + b · x² + c · x + d',
    description: '具备拐点的平滑多项式，适用于S型过渡或波动过渡形态',
    minPoints: 4,
    category: '线性与多项式',
  },
  {
    type: 'quartic',
    name: '四次多项式拟合 (Quartic)',
    nameEn: 'Quartic Polynomial',
    formula: 'y = a · x⁴ + b · x³ + c · x² + d · x + e',
    description: '高阶复杂形态拟合，可拟合具有多个峰谷的波形数据',
    minPoints: 5,
    category: '线性与多项式',
  },
  {
    type: 'exponential',
    name: '指数增长/衰减 (Exponential)',
    nameEn: 'Exponential Fit',
    formula: 'y = a · e^(b · x)',
    description: '适用于人口增长、放射性衰变、复利计算及电容充放电等倍增/衰减现象',
    minPoints: 2,
    category: '指数与对数',
  },
  {
    type: 'logarithmic',
    name: '对数函数拟合 (Logarithmic)',
    nameEn: 'Logarithmic Fit',
    formula: 'y = a · ln(x) + b',
    description: '前期快速上升而后逐步放缓趋于饱和，适用于感官知觉强度、学习曲线等',
    minPoints: 2,
    category: '指数与对数',
  },
  {
    type: 'power',
    name: '幂函数回归 (Power Law)',
    nameEn: 'Power Law Fit',
    formula: 'y = a · x^b',
    description: '适用于异速生长、万有引力与柯西物理色散等双对数线性比例关系',
    minPoints: 2,
    category: '指数与对数',
  },
  {
    type: 'hyperbolic',
    name: '双曲/反比例拟合 (Hyperbolic/Inverse)',
    nameEn: 'Hyperbolic / Inverse Fit',
    formula: 'y = a / x + b',
    description: '倒数反比关系，适用于透镜成像、米氏酶动力学倒数变换',
    minPoints: 2,
    category: '非线性与特殊模型',
  },
  {
    type: 'gaussian',
    name: '高斯正态峰值拟合 (Gaussian Peak)',
    nameEn: 'Gaussian Peak Fit',
    formula: 'y = a · exp(-((x - b)/c)²)',
    description: '对称钟形单峰分布，广泛应用于光谱色谱吸收峰、仪器脉冲响应与测绘误差分析',
    minPoints: 4,
    category: '非线性与特殊模型',
  },
  {
    type: 'logistic4pl',
    name: '4参数逻辑斯蒂 (4PL Sigmoidal)',
    nameEn: '4-Parameter Logistic (4PL)',
    formula: 'y = d + (a - d) / (1 + (x / c)^b)',
    description: '生物医药与生化分析的黄金标准模型（ELISA 免疫测定、药物量效关系、S型生长曲线）',
    minPoints: 4,
    category: '非线性与特殊模型',
  },
];

// Number formatting helper
export function formatNum(num: number, digits: number = 4): string {
  if (isNaN(num)) return 'NaN';
  if (!isFinite(num)) return num > 0 ? '+∞' : '-∞';
  if (Math.abs(num) < 1e-9 && num !== 0) {
    return num.toExponential(digits);
  }
  if (Math.abs(num) >= 1e6 || (Math.abs(num) < 0.001 && num !== 0)) {
    return num.toExponential(digits);
  }
  // Trim trailing zeros after decimal point
  const fixed = num.toFixed(digits);
  return fixed.replace(/\.?0+$/, '');
}

/**
 * Solve linear system Ax = B using Gaussian Elimination with partial pivoting
 */
export function solveLinearSystem(A: number[][], B: number[]): number[] | null {
  const n = B.length;
  // Deep clone matrix
  const a = A.map(row => [...row]);
  const b = [...B];

  for (let i = 0; i < n; i++) {
    // Search for maximum pivot in column i
    let maxEl = Math.abs(a[i][i]);
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(a[k][i]) > maxEl) {
        maxEl = Math.abs(a[k][i]);
        maxRow = k;
      }
    }

    if (maxEl < 1e-12) {
      return null; // Singular matrix
    }

    // Swap maximum row with current row
    for (let k = i; k < n; k++) {
      const tmp = a[maxRow][k];
      a[maxRow][k] = a[i][k];
      a[i][k] = tmp;
    }
    const tmpB = b[maxRow];
    b[maxRow] = b[i];
    b[i] = tmpB;

    // Eliminate rows below
    for (let k = i + 1; k < n; k++) {
      const c = a[k][i] / a[i][i];
      for (let j = i; j < n; j++) {
        if (i === j) {
          a[k][j] = 0;
        } else {
          a[k][j] -= c * a[i][j];
        }
      }
      b[k] -= c * b[i];
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) {
      sum -= a[i][j] * x[j];
    }
    x[i] = sum / a[i][i];
  }

  return x;
}

/**
 * Polynomial Least Squares fitting of degree d:
 * y = c0 + c1*x + c2*x^2 + ... + cd*x^d
 */
function fitPolynomial(points: DataPoint[], degree: number): {
  coeffs: number[]; // [c0, c1, ..., cd]
  predict: (x: number) => number;
} | null {
  const m = degree + 1;
  const n = points.length;
  if (n < m) return null;

  // Build normal equations (X^T * X) * c = X^T * Y
  // Sums of powers of x from 0 to 2*degree
  const powers = new Array(2 * degree + 1).fill(0);
  for (const pt of points) {
    let p = 1;
    for (let i = 0; i <= 2 * degree; i++) {
      powers[i] += p;
      p *= pt.x;
    }
  }

  const A: number[][] = [];
  for (let r = 0; r < m; r++) {
    const row: number[] = [];
    for (let c = 0; c < m; c++) {
      row.push(powers[r + c]);
    }
    A.push(row);
  }

  const B: number[] = new Array(m).fill(0);
  for (const pt of points) {
    let p = 1;
    for (let r = 0; r < m; r++) {
      B[r] += pt.y * p;
      p *= pt.x;
    }
  }

  const coeffs = solveLinearSystem(A, B);
  if (!coeffs) return null;

  const predict = (x: number) => {
    let val = 0;
    let p = 1;
    for (let i = 0; i < coeffs.length; i++) {
      val += coeffs[i] * p;
      p *= x;
    }
    return val;
  };

  return { coeffs, predict };
}

/**
 * Calculate statistical evaluation metrics for goodness of fit
 */
function computeStats(
  points: DataPoint[],
  predict: (x: number) => number,
  paramCount: number
) {
  const n = points.length;
  const calculatedPoints = points.map(pt => {
    const yHat = predict(pt.x);
    const residual = pt.y - yHat;
    return {
      x: pt.x,
      y: pt.y,
      yHat,
      residual,
    };
  });

  const meanY = points.reduce((sum, pt) => sum + pt.y, 0) / n;
  let sse = 0;
  let sst = 0;
  let sae = 0;

  for (const cp of calculatedPoints) {
    sse += cp.residual * cp.residual;
    sst += Math.pow(cp.y - meanY, 2);
    sae += Math.abs(cp.residual);
  }

  let rSquared = sst > 1e-12 ? 1 - sse / sst : 1;
  // Bounded at 1
  if (rSquared > 1) rSquared = 1;
  // If rSquared is negative (model fits worse than mean line), keep as is or clamp
  let adjRSquared = rSquared;
  if (n > paramCount + 1 && sst > 1e-12) {
    adjRSquared = 1 - ((1 - rSquared) * (n - 1)) / (n - paramCount - 1);
  }

  const rmse = Math.sqrt(sse / n);
  const mae = sae / n;

  // Akaike Information Criterion: AIC = n * ln(SSE / n) + 2k
  const aic = n * Math.log(Math.max(sse / n, 1e-15)) + 2 * paramCount;

  return {
    calculatedPoints,
    rSquared,
    adjRSquared,
    rmse,
    mae,
    sse,
    aic,
  };
}

/**
 * Main fitting function that executes fitting according to the requested model
 */
export function fitCurve(points: DataPoint[], modelType: FitModelType): FitResult | null {
  if (!points || points.length < 2) return null;

  const n = points.length;
  const warnings: string[] = [];

  switch (modelType) {
    case 'linear': {
      const res = fitPolynomial(points, 1);
      if (!res) return null;
      const b = res.coeffs[0]; // intercept
      const a = res.coeffs[1]; // slope
      const stats = computeStats(points, res.predict, 2);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const eq = `y = ${formatNum(a)} · x ${signB}`;
      const latex = `y = ${formatNum(a)} x ${signB}`;

      return {
        modelType: 'linear',
        modelName: '一元线性回归 (Linear)',
        modelNameEn: 'Linear Regression',
        parameters: [
          { name: '斜率 (Slope)', symbol: 'a', value: a, description: '自变量每增加1单位时因变量的变化量' },
          { name: '截距 (Intercept)', symbol: 'b', value: b, description: '自变量 x=0 时因变量的基准取值' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * x + ${b};`,
        pythonCode: `def predict_y(x):\n    return ${a} * x + ${b}`,
        excelFormula: `=${a}*A2 + ${b}`,
        predict: res.predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'quadratic': {
      const res = fitPolynomial(points, 2);
      if (!res) return null;
      const [c, b, a] = res.coeffs;
      const stats = computeStats(points, res.predict, 3);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const signC = c >= 0 ? `+ ${formatNum(c)}` : `- ${formatNum(Math.abs(c))}`;
      const eq = `y = ${formatNum(a)} · x² ${signB} · x ${signC}`;
      const latex = `y = ${formatNum(a)} x^2 ${signB} x ${signC}`;

      return {
        modelType: 'quadratic',
        modelName: '二次多项式拟合 (Quadratic)',
        modelNameEn: 'Quadratic Polynomial',
        parameters: [
          { name: '二次项系数', symbol: 'a', value: a, description: '决定抛物线开口方向与弯曲曲率' },
          { name: '一次项系数', symbol: 'b', value: b, description: '影响曲线对称轴位置与初始切线斜率' },
          { name: '常数截距', symbol: 'c', value: c, description: 'x=0 时的纵轴交点' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.pow(x, 2) + ${b} * x + ${c};`,
        pythonCode: `def predict_y(x):\n    return ${a} * (x**2) + ${b} * x + ${c}`,
        excelFormula: `=${a}*(A2^2) + ${b}*A2 + ${c}`,
        predict: res.predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'cubic': {
      const res = fitPolynomial(points, 3);
      if (!res) return null;
      const [d, c, b, a] = res.coeffs;
      const stats = computeStats(points, res.predict, 4);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const signC = c >= 0 ? `+ ${formatNum(c)}` : `- ${formatNum(Math.abs(c))}`;
      const signD = d >= 0 ? `+ ${formatNum(d)}` : `- ${formatNum(Math.abs(d))}`;
      const eq = `y = ${formatNum(a)} · x³ ${signB} · x² ${signC} · x ${signD}`;
      const latex = `y = ${formatNum(a)} x^3 ${signB} x^2 ${signC} x ${signD}`;

      return {
        modelType: 'cubic',
        modelName: '三次多项式拟合 (Cubic)',
        modelNameEn: 'Cubic Polynomial',
        parameters: [
          { name: '三次项系数', symbol: 'a', value: a, description: '决定曲线拐点两侧的渐近走势' },
          { name: '二次项系数', symbol: 'b', value: b, description: '影响拐点曲率偏移' },
          { name: '一次项系数', symbol: 'c', value: c, description: '原点处切线斜率' },
          { name: '常数项', symbol: 'd', value: d, description: '截距' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.pow(x, 3) + ${b} * Math.pow(x, 2) + ${c} * x + ${d};`,
        pythonCode: `def predict_y(x):\n    return ${a} * (x**3) + ${b} * (x**2) + ${c} * x + ${d}`,
        excelFormula: `=${a}*(A2^3) + ${b}*(A2^2) + ${c}*A2 + ${d}`,
        predict: res.predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'quartic': {
      const res = fitPolynomial(points, 4);
      if (!res) return null;
      const [e, d, c, b, a] = res.coeffs;
      const stats = computeStats(points, res.predict, 5);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const signC = c >= 0 ? `+ ${formatNum(c)}` : `- ${formatNum(Math.abs(c))}`;
      const signD = d >= 0 ? `+ ${formatNum(d)}` : `- ${formatNum(Math.abs(d))}`;
      const signE = e >= 0 ? `+ ${formatNum(e)}` : `- ${formatNum(Math.abs(e))}`;
      const eq = `y = ${formatNum(a)}·x⁴ ${signB}·x³ ${signC}·x² ${signD}·x ${signE}`;
      const latex = `y = ${formatNum(a)} x^4 ${signB} x^3 ${signC} x^2 ${signD} x ${signE}`;

      return {
        modelType: 'quartic',
        modelName: '四次多项式拟合 (Quartic)',
        modelNameEn: 'Quartic Polynomial',
        parameters: [
          { name: '四次项系数', symbol: 'a', value: a, description: '四次项最高阶系数' },
          { name: '三次项系数', symbol: 'b', value: b, description: '三次项系数' },
          { name: '二次项系数', symbol: 'c', value: c, description: '二次项系数' },
          { name: '一次项系数', symbol: 'd', value: d, description: '一次项系数' },
          { name: '常数截距', symbol: 'e', value: e, description: '常数项' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.pow(x, 4) + ${b} * Math.pow(x, 3) + ${c} * Math.pow(x, 2) + ${d} * x + ${e};`,
        pythonCode: `def predict_y(x):\n    return ${a}*(x**4) + ${b}*(x**3) + ${c}*(x**2) + ${d}*x + ${e}`,
        excelFormula: `=${a}*(A2^4) + ${b}*(A2^3) + ${c}*(A2^2) + ${d}*A2 + ${e}`,
        predict: res.predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'exponential': {
      // y = a * exp(b * x) => ln(y) = ln(a) + b * x
      // Requires all y > 0
      const validPoints = points.filter(p => p.y > 0);
      if (validPoints.length < points.length) {
        warnings.push(`指数拟合要求因变量 y > 0，已忽略 ${points.length - validPoints.length} 个非正数点`);
      }
      if (validPoints.length < 2) return null;

      const transformedPoints: DataPoint[] = validPoints.map(p => ({
        x: p.x,
        y: Math.log(p.y),
      }));

      const res = fitPolynomial(transformedPoints, 1);
      if (!res) return null;

      const lnA = res.coeffs[0];
      const b = res.coeffs[1];
      const a = Math.exp(lnA);

      const predict = (x: number) => a * Math.exp(b * x);
      const stats = computeStats(points, predict, 2);

      const eq = `y = ${formatNum(a)} · e^(${formatNum(b)} · x)`;
      const latex = `y = ${formatNum(a)} e^{${formatNum(b)} x}`;

      return {
        modelType: 'exponential',
        modelName: '指数函数拟合 (Exponential)',
        modelNameEn: 'Exponential Fit',
        parameters: [
          { name: '初始振幅 (Amplitude)', symbol: 'a', value: a, description: 'x=0 时的基准初始量' },
          { name: '增长率指数 (Growth Rate)', symbol: 'b', value: b, description: 'b>0 表示指数暴增，b<0 表示指数衰减' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.exp(${b} * x);`,
        pythonCode: `import math\ndef predict_y(x):\n    return ${a} * math.exp(${b} * x)`,
        excelFormula: `=${a}*EXP(${b}*A2)`,
        predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'logarithmic': {
      // y = a * ln(x) + b
      // Requires all x > 0
      const validPoints = points.filter(p => p.x > 0);
      if (validPoints.length < points.length) {
        warnings.push(`对数拟合要求自变量 x > 0，已忽略 ${points.length - validPoints.length} 个非正数点`);
      }
      if (validPoints.length < 2) return null;

      const transformedPoints: DataPoint[] = validPoints.map(p => ({
        x: Math.log(p.x),
        y: p.y,
      }));

      const res = fitPolynomial(transformedPoints, 1);
      if (!res) return null;

      const b = res.coeffs[0];
      const a = res.coeffs[1];

      const predict = (x: number) => (x > 0 ? a * Math.log(x) + b : NaN);
      const stats = computeStats(validPoints, predict, 2);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const eq = `y = ${formatNum(a)} · ln(x) ${signB}`;
      const latex = `y = ${formatNum(a)} \\ln(x) ${signB}`;

      return {
        modelType: 'logarithmic',
        modelName: '对数函数拟合 (Logarithmic)',
        modelNameEn: 'Logarithmic Fit',
        parameters: [
          { name: '对数缩放因子', symbol: 'a', value: a, description: '决定饱和上升曲线的陡峭程度' },
          { name: '平移截距', symbol: 'b', value: b, description: 'x=1 时的因变量基准值' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.log(x) + ${b};`,
        pythonCode: `import math\ndef predict_y(x):\n    return ${a} * math.log(x) + ${b}`,
        excelFormula: `=${a}*LN(A2) + ${b}`,
        predict,
        points: stats.calculatedPoints,
        n: validPoints.length,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'power': {
      // y = a * x^b => ln(y) = ln(a) + b * ln(x)
      // Requires all x > 0 and y > 0
      const validPoints = points.filter(p => p.x > 0 && p.y > 0);
      if (validPoints.length < points.length) {
        warnings.push(`幂函数拟合要求 x > 0 且 y > 0，已自动过滤非正数点`);
      }
      if (validPoints.length < 2) return null;

      const transformedPoints: DataPoint[] = validPoints.map(p => ({
        x: Math.log(p.x),
        y: Math.log(p.y),
      }));

      const res = fitPolynomial(transformedPoints, 1);
      if (!res) return null;

      const lnA = res.coeffs[0];
      const b = res.coeffs[1];
      const a = Math.exp(lnA);

      const predict = (x: number) => (x > 0 ? a * Math.pow(x, b) : NaN);
      const stats = computeStats(validPoints, predict, 2);

      const eq = `y = ${formatNum(a)} · x^(${formatNum(b)})`;
      const latex = `y = ${formatNum(a)} x^{${formatNum(b)}}`;

      return {
        modelType: 'power',
        modelName: '幂函数回归 (Power Law)',
        modelNameEn: 'Power Law Fit',
        parameters: [
          { name: '比例因子 (Scale)', symbol: 'a', value: a, description: 'x=1 时的基准缩放尺度' },
          { name: '幂指数 (Exponent)', symbol: 'b', value: b, description: '幂律指数，决定曲线是超线性还是次线性增长' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.pow(x, ${b});`,
        pythonCode: `def predict_y(x):\n    return ${a} * (x ** ${b})`,
        excelFormula: `=${a}*(A2^${b})`,
        predict,
        points: stats.calculatedPoints,
        n: validPoints.length,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'hyperbolic': {
      // y = a / x + b => y = a * (1/x) + b
      const validPoints = points.filter(p => Math.abs(p.x) > 1e-12);
      if (validPoints.length < points.length) {
        warnings.push(`双曲反比拟合过滤了自变量接近 0 的奇异点`);
      }
      if (validPoints.length < 2) return null;

      const transformedPoints: DataPoint[] = validPoints.map(p => ({
        x: 1 / p.x,
        y: p.y,
      }));

      const res = fitPolynomial(transformedPoints, 1);
      if (!res) return null;

      const b = res.coeffs[0];
      const a = res.coeffs[1];

      const predict = (x: number) => (Math.abs(x) > 1e-12 ? a / x + b : NaN);
      const stats = computeStats(validPoints, predict, 2);

      const signB = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
      const eq = `y = ${formatNum(a)} / x ${signB}`;
      const latex = `y = \\frac{${formatNum(a)}}{x} ${signB}`;

      return {
        modelType: 'hyperbolic',
        modelName: '双曲/反比例拟合 (Hyperbolic)',
        modelNameEn: 'Hyperbolic / Inverse Fit',
        parameters: [
          { name: '反比系数', symbol: 'a', value: a, description: '反比例乘积因子' },
          { name: '水平渐近线截距', symbol: 'b', value: b, description: 'x 趋于无穷大时的渐近线常数' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} / x + ${b};`,
        pythonCode: `def predict_y(x):\n    return ${a} / x + ${b}`,
        excelFormula: `=${a}/A2 + ${b}`,
        predict,
        points: stats.calculatedPoints,
        n: validPoints.length,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'gaussian': {
      // y = a * exp(-((x - b)/c)^2)
      // Analytical linearization using log & quadratic polynomial on positive y points!
      // ln(y) = ln(a) - (x - b)^2 / c^2 = [ln(a) - b^2/c^2] + [2b/c^2] * x - [1/c^2] * x^2
      // Let P2 * x^2 + P1 * x + P0 be quadratic fit of ln(y).
      // Then -1/c^2 = P2 => c = sqrt(-1/P2) (requires P2 < 0 for convex peak)
      // 2b/c^2 = P1 => b = (P1 * c^2) / 2 = -P1 / (2 * P2)
      // ln(a) - b^2/c^2 = P0 => ln(a) = P0 + b^2/c^2 => a = exp(P0 + b^2/c^2)
      const validPoints = points.filter(p => p.y > 0);
      let a = 1, b = 0, c = 1;

      let solved = false;
      if (validPoints.length >= 3) {
        const lnPoints: DataPoint[] = validPoints.map(p => ({
          x: p.x,
          y: Math.log(p.y),
        }));
        const quadRes = fitPolynomial(lnPoints, 2);
        if (quadRes && quadRes.coeffs[2] < 0) {
          const P0 = quadRes.coeffs[0];
          const P1 = quadRes.coeffs[1];
          const P2 = quadRes.coeffs[2];

          c = Math.sqrt(-1 / P2);
          b = -P1 / (2 * P2);
          const lnA = P0 + (b * b) / (c * c);
          a = Math.exp(lnA);
          if (isFinite(a) && isFinite(b) && isFinite(c) && c > 0) {
            solved = true;
          }
        }
      }

      if (!solved) {
        // Fallback: heuristic estimation from data points
        const sorted = [...points].sort((p1, p2) => p2.y - p1.y);
        a = sorted[0].y;
        b = sorted[0].x;
        const minX = Math.min(...points.map(p => p.x));
        const maxX = Math.max(...points.map(p => p.x));
        c = Math.max((maxX - minX) / 4, 1);
        warnings.push('采用启发式估算高斯峰参数');
      }

      // 10-step Levenberg-Marquardt fine tuning for non-linear optimization
      let curA = a;
      let curB = b;
      let curC = Math.max(c, 0.01);

      for (let iter = 0; iter < 12; iter++) {
        let JtJ = [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ];
        let JtR = [0, 0, 0];

        for (const pt of points) {
          const u = (pt.x - curB) / curC;
          const expTerm = Math.exp(-u * u);
          const yHat = curA * expTerm;
          const r = pt.y - yHat;

          // Partial derivatives
          const d_a = expTerm;
          const d_b = curA * expTerm * ((2 * (pt.x - curB)) / (curC * curC));
          const d_c = curA * expTerm * ((2 * Math.pow(pt.x - curB, 2)) / Math.pow(curC, 3));

          const grad = [d_a, d_b, d_c];
          for (let row = 0; row < 3; row++) {
            JtR[row] += grad[row] * r;
            for (let col = 0; col < 3; col++) {
              JtJ[row][col] += grad[row] * grad[col];
            }
          }
        }

        // Add damping
        for (let k = 0; k < 3; k++) {
          JtJ[k][k] += 1e-4 * (JtJ[k][k] + 1);
        }

        const delta = solveLinearSystem(JtJ, JtR);
        if (!delta) break;

        const nextA = curA + delta[0] * 0.5;
        const nextB = curB + delta[1] * 0.5;
        const nextC = Math.max(0.001, curC + delta[2] * 0.5);

        if (!isFinite(nextA) || !isFinite(nextB) || !isFinite(nextC)) break;
        curA = nextA;
        curB = nextB;
        curC = nextC;
      }

      a = curA;
      b = curB;
      c = curC;

      const predict = (x: number) => {
        const u = (x - b) / c;
        return a * Math.exp(-u * u);
      };

      const stats = computeStats(points, predict, 3);
      const eq = `y = ${formatNum(a)} · exp(-((x - ${formatNum(b)}) / ${formatNum(c)})²)`;
      const latex = `y = ${formatNum(a)} \\exp\\left(-\\left(\\frac{x - ${formatNum(b)}}{${formatNum(c)}}\\right)^2\\right)`;

      return {
        modelType: 'gaussian',
        modelName: '高斯正态峰拟合 (Gaussian)',
        modelNameEn: 'Gaussian Peak Fit',
        parameters: [
          { name: '峰高振幅 (Peak Height)', symbol: 'a', value: a, description: '高斯钟形曲线最高峰值中心高度' },
          { name: '峰值中心位置 (Peak Center)', symbol: 'b', value: b, description: '最高峰值对应的自变量 x 坐标位置' },
          { name: '峰宽半高因子 (Peak Width)', symbol: 'c', value: c, description: '决定曲线展宽与色散程度' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${a} * Math.exp(-Math.pow((x - ${b}) / ${c}, 2));`,
        pythonCode: `import math\ndef predict_y(x):\n    return ${a} * math.exp(-((x - ${b}) / ${c})**2)`,
        excelFormula: `=${a}*EXP(-((A2 - ${b})/${c})^2)`,
        predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    case 'logistic4pl': {
      // 4-Parameter Logistic (4PL):
      // y = d + (a - d) / (1 + (x / c)^b)
      // a = bottom plateau (min), d = top plateau (max)
      // c = EC50 / IC50 (inflection point), b = Hill slope
      const sortedByX = [...points].sort((p1, p2) => p1.x - p2.x);
      let a = sortedByX[0].y;
      let d = sortedByX[sortedByX.length - 1].y;
      if (Math.abs(d - a) < 1e-6) {
        d = a + 1;
      }
      const midIdx = Math.floor(sortedByX.length / 2);
      let c = Math.max(sortedByX[midIdx].x, 0.1);
      let b = 1.0;

      // Iterative non-linear optimization
      const predict4PL = (x: number, pA: number, pB: number, pC: number, pD: number) => {
        if (x <= 0 && pB < 0) return pD;
        const ratio = Math.max(x / Math.max(pC, 1e-6), 1e-9);
        const denom = 1 + Math.pow(ratio, pB);
        return pD + (pA - pD) / Math.max(denom, 1e-9);
      };

      for (let iter = 0; iter < 15; iter++) {
        let JtJ = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ];
        let JtR = [0, 0, 0, 0];

        for (const pt of points) {
          const xVal = Math.max(pt.x, 1e-6);
          const ratio = xVal / Math.max(c, 1e-6);
          const denom = 1 + Math.pow(ratio, b);
          const yHat = d + (a - d) / denom;
          const r = pt.y - yHat;

          const d_a = 1 / denom;
          const d_d = 1 - 1 / denom;
          const powTerm = Math.pow(ratio, b);
          const d_b = -((a - d) * powTerm * Math.log(ratio)) / (denom * denom);
          const d_c = ((a - d) * b * powTerm) / (c * denom * denom);

          const grad = [d_a, d_d, d_c, d_b];
          for (let row = 0; row < 4; row++) {
            JtR[row] += grad[row] * r;
            for (let col = 0; col < 4; col++) {
              JtJ[row][col] += grad[row] * grad[col];
            }
          }
        }

        for (let k = 0; k < 4; k++) {
          JtJ[k][k] += 1e-3 * (JtJ[k][k] + 1);
        }

        const delta = solveLinearSystem(JtJ, JtR);
        if (!delta) break;

        const nextA = a + delta[0] * 0.3;
        const nextD = d + delta[1] * 0.3;
        const nextC = Math.max(0.01, c + delta[2] * 0.3);
        const nextB = b + delta[3] * 0.3;

        if (!isFinite(nextA) || !isFinite(nextD) || !isFinite(nextC) || !isFinite(nextB)) break;
        a = nextA;
        d = nextD;
        c = nextC;
        b = nextB;
      }

      const predict = (x: number) => predict4PL(x, a, b, c, d);
      const stats = computeStats(points, predict, 4);

      const eq = `y = ${formatNum(d)} + (${formatNum(a)} - ${formatNum(d)}) / (1 + (x / ${formatNum(c)})^${formatNum(b)})`;
      const latex = `y = ${formatNum(d)} + \\frac{${formatNum(a)} - ${formatNum(d)}}{1 + \\left(\\frac{x}{${formatNum(c)}}\\right)^{${formatNum(b)}}}`;

      return {
        modelType: 'logistic4pl',
        modelName: '4参数逻辑斯蒂 (4PL Sigmoidal)',
        modelNameEn: '4-Parameter Logistic (4PL)',
        parameters: [
          { name: '下渐近线基线 (Bottom)', symbol: 'a', value: a, description: '曲线低浓度反应基线理论极限' },
          { name: '上渐近线顶板 (Top)', symbol: 'd', value: d, description: '曲线高浓度饱和最大响应平台' },
          { name: '半抑制/拐点浓度 (EC50/IC50)', symbol: 'c', value: c, description: '达到50%响应幅度时的自变量 x 拐点' },
          { name: '希尔斜率 (Hill Slope)', symbol: 'b', value: b, description: '反映剂量-反应过渡段的陡度与协同效应' },
        ],
        equationText: eq,
        latexEquation: latex,
        jsCode: `const predictY = (x) => ${d} + (${a} - ${d}) / (1 + Math.pow(x / ${c}, ${b}));`,
        pythonCode: `def predict_y(x):\n    return ${d} + (${a} - ${d}) / (1.0 + (x / ${c})**${b})`,
        excelFormula: `=${d} + (${a} - ${d}) / (1 + (A2 / ${c})^${b})`,
        predict,
        points: stats.calculatedPoints,
        n,
        rSquared: stats.rSquared,
        adjRSquared: stats.adjRSquared,
        rmse: stats.rmse,
        mae: stats.mae,
        sse: stats.sse,
        aic: stats.aic,
        warnings,
      };
    }

    default:
      return null;
  }
}

/**
 * Evaluate all models and return the ranked list sorted by goodness of fit (highest R^2 & lowest AIC)
 */
export function findBestFit(points: DataPoint[]): {
  rankedResults: FitResult[];
  bestResult: FitResult | null;
} {
  const models: FitModelType[] = [
    'linear',
    'quadratic',
    'cubic',
    'quartic',
    'exponential',
    'logarithmic',
    'power',
    'hyperbolic',
    'gaussian',
    'logistic4pl',
  ];

  const results: FitResult[] = [];

  for (const m of models) {
    try {
      const res = fitCurve(points, m);
      if (res && isFinite(res.rSquared) && !isNaN(res.rSquared)) {
        results.push(res);
      }
    } catch {
      // Ignore models that fail numerical convergence on incompatible data
    }
  }

  // Sort primarily by adjusted R^2 descending, secondarily by AIC ascending
  results.sort((m1, m2) => {
    // If one has invalid R2 (<0), rank lower
    if (m1.rSquared < 0 && m2.rSquared >= 0) return 1;
    if (m2.rSquared < 0 && m1.rSquared >= 0) return -1;
    if (Math.abs(m1.rSquared - m2.rSquared) > 0.005) {
      return m2.rSquared - m1.rSquared;
    }
    return m1.aic - m2.aic;
  });

  return {
    rankedResults: results,
    bestResult: results.length > 0 ? results[0] : null,
  };
}

/**
 * Sample test datasets for instant 1-click loading and testing
 */
export interface SampleDataset {
  id: string;
  name: string;
  nameEn: string;
  recommendedModel: FitModelType;
  description: string;
  data: DataPoint[];
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'frozen-glacier',
    name: '❄️ 艾莎冰雪结晶凝固曲线',
    nameEn: 'Frozen Crystal Solidification',
    recommendedModel: 'logistic4pl',
    description: '阿伦黛尔冰川结晶随过冷度加深的 S 型凝固相变曲线 (4PL Sigmoidal)',
    data: [
      { x: 1.0, y: 5.2 },
      { x: 2.0, y: 7.8 },
      { x: 3.0, y: 14.1 },
      { x: 4.0, y: 28.5 },
      { x: 5.0, y: 51.2 },
      { x: 6.0, y: 72.8 },
      { x: 7.0, y: 86.4 },
      { x: 8.0, y: 93.6 },
      { x: 9.0, y: 97.2 },
      { x: 10.0, y: 98.9 },
    ],
  },
  {
    id: 'linear-sensor',
    name: '📈 工业压力传感器标定',
    nameEn: 'Pressure Sensor Calibration',
    recommendedModel: 'linear',
    description: '传感器输出电压与测试气压的标准线性关系',
    data: [
      { x: 10, y: 1.05 },
      { x: 20, y: 2.12 },
      { x: 30, y: 3.19 },
      { x: 40, y: 4.25 },
      { x: 50, y: 5.31 },
      { x: 60, y: 6.38 },
      { x: 70, y: 7.46 },
      { x: 80, y: 8.52 },
      { x: 90, y: 9.59 },
      { x: 100, y: 10.66 },
    ],
  },
  {
    id: 'quadratic-parabola',
    name: '🎢 抛体轨迹与重力加速度',
    nameEn: 'Projectile Trajectory',
    recommendedModel: 'quadratic',
    description: '重力加速度作用下的抛物线高度轨迹数据 (y ≈ -0.5x² + 6x + 2)',
    data: [
      { x: 0, y: 2.1 },
      { x: 1, y: 7.4 },
      { x: 2, y: 11.9 },
      { x: 3, y: 15.6 },
      { x: 4, y: 18.2 },
      { x: 5, y: 19.5 },
      { x: 6, y: 19.8 },
      { x: 7, y: 18.9 },
      { x: 8, y: 16.7 },
      { x: 9, y: 13.5 },
      { x: 10, y: 9.2 },
      { x: 11, y: 3.8 },
    ],
  },
  {
    id: 'exponential-growth',
    name: '⚡ 细胞菌落指数倍增',
    nameEn: 'Bacterial Exponential Growth',
    recommendedModel: 'exponential',
    description: '生物发酵罐中细胞对数期指数分裂增殖数据',
    data: [
      { x: 0, y: 12.0 },
      { x: 1, y: 18.4 },
      { x: 2, y: 28.1 },
      { x: 3, y: 43.0 },
      { x: 4, y: 65.8 },
      { x: 5, y: 100.5 },
      { x: 6, y: 154.2 },
      { x: 7, y: 235.8 },
    ],
  },
  {
    id: 'gaussian-peak',
    name: '🏔️ 色谱光谱高斯吸收峰',
    nameEn: 'Spectroscopy Gaussian Peak',
    recommendedModel: 'gaussian',
    description: '液相色谱在特定波长下的正态吸收峰',
    data: [
      { x: 1.0, y: 1.2 },
      { x: 2.0, y: 3.5 },
      { x: 3.0, y: 9.8 },
      { x: 4.0, y: 28.4 },
      { x: 4.5, y: 55.6 },
      { x: 5.0, y: 92.4 },
      { x: 5.5, y: 60.1 },
      { x: 6.0, y: 32.0 },
      { x: 7.0, y: 11.2 },
      { x: 8.0, y: 3.1 },
      { x: 9.0, y: 0.9 },
    ],
  },
  {
    id: 'power-physics',
    name: '🌌 天体引力与柯西衰减',
    nameEn: 'Planetary Inverse Power Law',
    recommendedModel: 'power',
    description: '距离增加导致的场强与势能幂律衰减 (y ≈ 250 · x^-1.4)',
    data: [
      { x: 1.0, y: 248.5 },
      { x: 1.5, y: 140.2 },
      { x: 2.0, y: 94.6 },
      { x: 3.0, y: 53.2 },
      { x: 4.0, y: 35.8 },
      { x: 5.0, y: 26.1 },
      { x: 6.0, y: 20.3 },
      { x: 8.0, y: 13.5 },
      { x: 10.0, y: 9.9 },
    ],
  },
];

/**
 * Robust parser for various input formats:
 * - Separate X and Y arrays (space, comma, tab, newline separated)
 * - Single combined two-column text (CSV, TSV, space-separated lines)
 */
export function parseSeparatedData(xText: string, yText: string): {
  points: DataPoint[];
  error?: string;
} {
  const parseNumbers = (text: string): number[] => {
    return text
      .trim()
      .split(/[\s,;\n\r\t]+/)
      .filter(item => item.length > 0)
      .map(item => Number(item))
      .filter(num => !isNaN(num) && isFinite(num));
  };

  const xList = parseNumbers(xText);
  const yList = parseNumbers(yText);

  if (xList.length === 0 || yList.length === 0) {
    return { points: [], error: '请输入有效的数值序列' };
  }

  if (xList.length !== yList.length) {
    return {
      points: [],
      error: `数据数量不匹配：X 轴包含 ${xList.length} 个点，Y 轴包含 ${yList.length} 个点。`,
    };
  }

  const points: DataPoint[] = xList.map((x, i) => ({ x, y: yList[i] }));
  return { points };
}

export function parseCombinedData(text: string): {
  points: DataPoint[];
  error?: string;
} {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) {
    return { points: [], error: '数据为空' };
  }

  const points: DataPoint[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Split by comma, tab, semicolon or space
    const parts = line.split(/[,\t; ]+/).filter(p => p.length > 0);
    if (parts.length >= 2) {
      const x = Number(parts[0]);
      const y = Number(parts[1]);
      if (!isNaN(x) && !isNaN(y) && isFinite(x) && isFinite(y)) {
        points.push({ x, y });
      }
    }
  }

  if (points.length < 2) {
    return { points: [], error: '至少需要提供 2 组有效的 (X, Y) 数据对' };
  }

  return { points };
}
