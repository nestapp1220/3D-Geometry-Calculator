
import { Fraction, ShapeType, CalculationResult } from '../types';

// Greatest Common Divisor
export const gcd = (a: number, b: number): number => {
  return b === 0 ? a : gcd(b, a % b);
};

// Convert a decimal number to a fraction object
export const toFraction = (num: number): Fraction => {
  if (Number.isInteger(num)) {
    return { numerator: num, denominator: 1 };
  }

  const tolerance = 1.0e-6;
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = num;
  do {
    const a = Math.floor(b);
    let aux = h1;
    h1 = a * h1 + h2;
    h2 = aux;
    aux = k1;
    k1 = a * k1 + k2;
    k2 = aux;
    b = 1 / (b - a);
  } while (Math.abs(num - h1 / k1) > num * tolerance);

  return { numerator: h1, denominator: k1 };
};

// Format a fraction object into a string with π
export const formatPiFraction = (num: number, den: number): string => {
  if (den === 0) return "Undefined";
  
  // Simplify
  const common = gcd(Math.abs(num), Math.abs(den));
  let n = num / common;
  let d = den / common;

  if (d < 0) {
    n = -n;
    d = -d;
  }

  if (n === 0) return "0";

  const piPart = "π";
  
  const prefix = Math.abs(n) === 1 && d === 1 ? "" : n;

  if (d === 1) {
    return Math.abs(n) === 1 ? piPart : `${n}${piPart}`;
  } else {
    return `${n}/${d}${piPart}`;
  }
};

export const calculateShape = (r: number, h: number, shape: ShapeType = 'sphere'): CalculationResult => {
  // Convert input radius to fraction
  const rFrac = toFraction(r);
  const rNum = rFrac.numerator;
  const rDen = rFrac.denominator;

  // Convert input height to fraction (used for Cylinder/Cone)
  const hFrac = toFraction(h);
  const hNum = hFrac.numerator;
  const hDen = hFrac.denominator;

  // Common powers
  const r2Num = rNum * rNum;
  const r2Den = rDen * rDen;
  const r3Num = rNum * rNum * rNum;
  const r3Den = rDen * rDen * rDen;

  let volNum, volDen, areaNum, areaDen;
  let volDecimal, areaDecimal;
  let volSteps: string[] = [];
  let areaSteps: string[] = [];

  switch (shape) {
    case 'sphere': {
      // V = 4/3 π r^3
      volNum = 4 * r3Num;
      volDen = 3 * r3Den;
      volDecimal = (4 / 3) * Math.PI * Math.pow(r, 3);
      
      // S = 4 π r^2
      areaNum = 4 * r2Num;
      areaDen = r2Den;
      areaDecimal = 4 * Math.PI * r * r;

      const volFormatted = formatPiFraction(volNum, volDen);
      const areaFormatted = formatPiFraction(areaNum, areaDen);

      volSteps = [
        `V = \\frac{4}{3} \\pi r^3`,
        `V = \\frac{4}{3} \\pi (${r})^3`,
        `V = ${volFormatted}`
      ];
      areaSteps = [
        `S = 4 \\pi r^2`,
        `S = 4 \\pi (${r})^2`,
        `S = ${areaFormatted}`
      ];

      return {
        radius: r,
        shape,
        volume: { fraction: volFormatted, decimal: volDecimal, steps: volSteps },
        surfaceArea: { fraction: areaFormatted, decimal: areaDecimal, steps: areaSteps }
      };
    }

    case 'hemisphere': {
      // V = 2/3 π r^3
      volNum = 2 * r3Num;
      volDen = 3 * r3Den;
      volDecimal = (2 / 3) * Math.PI * Math.pow(r, 3);

      // S = 3 π r^2
      areaNum = 3 * r2Num;
      areaDen = r2Den;
      areaDecimal = 3 * Math.PI * r * r;

      const volFormatted = formatPiFraction(volNum, volDen);
      const areaFormatted = formatPiFraction(areaNum, areaDen);

      volSteps = [
        `V = \\frac{2}{3} \\pi r^3`,
        `V = \\frac{2}{3} \\pi (${r})^3`,
        `V = ${volFormatted}`
      ];
      areaSteps = [
        `S = 3 \\pi r^2`,
        `S = 3 \\pi (${r})^2`,
        `S = ${areaFormatted}`
      ];

      return {
        radius: r,
        shape,
        volume: { fraction: volFormatted, decimal: volDecimal, steps: volSteps },
        surfaceArea: { fraction: areaFormatted, decimal: areaDecimal, steps: areaSteps }
      };
    }

    case 'cylinder': {
      // V = π r^2 h
      volNum = r2Num * hNum;
      volDen = r2Den * hDen;
      volDecimal = Math.PI * r * r * h;

      // S = 2πr(r+h) = 2πr^2 + 2πrh
      // 2πr^2 part
      const p1Num = 2 * r2Num;
      const p1Den = r2Den;
      // 2πrh part
      const p2Num = 2 * rNum * hNum;
      const p2Den = rDen * hDen;
      
      // Add fractions: p1 + p2
      // common den = p1Den * p2Den
      // num = p1Num * p2Den + p2Num * p1Den
      areaNum = p1Num * p2Den + p2Num * p1Den;
      areaDen = p1Den * p2Den;

      areaDecimal = 2 * Math.PI * r * (r + h);

      const volFormatted = formatPiFraction(volNum, volDen);
      const areaFormatted = formatPiFraction(areaNum, areaDen);

      volSteps = [
        `V = \\pi r^2 h`,
        `V = \\pi (${r})^2 (${h})`,
        `V = ${volFormatted}`
      ];
      areaSteps = [
        `S = 2 \\pi r (r + h)`,
        `S = 2 \\pi (${r}) (${r} + ${h})`,
        `S = ${areaFormatted}`
      ];

      return {
        radius: r,
        height: h,
        shape,
        volume: { fraction: volFormatted, decimal: volDecimal, steps: volSteps },
        surfaceArea: { fraction: areaFormatted, decimal: areaDecimal, steps: areaSteps }
      };
    }

    case 'cone': {
      // V = 1/3 π r^2 h
      volNum = r2Num * hNum;
      volDen = 3 * r2Den * hDen;
      volDecimal = (1/3) * Math.PI * r * r * h;

      // S = πr^2 + πrl where l = sqrt(r^2+h^2)
      // If l is rational, we return fraction. If not, we try to approximate fraction of total coefficient.
      const slantHeight = Math.sqrt(r*r + h*h);
      
      // Coefficient C for S = C * π
      // C = r^2 + r*l
      const coeff = r*r + r*slantHeight;
      areaDecimal = Math.PI * coeff;
      
      const coeffFrac = toFraction(coeff);
      const areaFormatted = formatPiFraction(coeffFrac.numerator, coeffFrac.denominator);

      const volFormatted = formatPiFraction(volNum, volDen);

      volSteps = [
        `V = \\frac{1}{3} \\pi r^2 h`,
        `V = \\frac{1}{3} \\pi (${r})^2 (${h})`,
        `V = ${volFormatted}`
      ];
      
      // Format slant height for display if it's an integer
      const lDisplay = Number.isInteger(slantHeight) ? slantHeight.toString() : `\\sqrt{${r*r + h*h}}`;

      areaSteps = [
        `S = \\pi r^2 + \\pi r l`,
        `l = \\sqrt{r^2 + h^2} \\approx ${slantHeight.toFixed(2)}`,
        `S = \\pi (${r})^2 + \\pi (${r}) (${lDisplay})`,
        `S \\approx ${areaFormatted}`
      ];

      return {
        radius: r,
        height: h,
        shape,
        volume: { fraction: volFormatted, decimal: volDecimal, steps: volSteps },
        surfaceArea: { fraction: areaFormatted, decimal: areaDecimal, steps: areaSteps }
      };
    }

    default:
       return calculateShape(r, h, 'sphere'); // fallback
  }
};
