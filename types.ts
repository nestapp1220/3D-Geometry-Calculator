
export type ShapeType = 'sphere' | 'hemisphere' | 'cylinder' | 'cone';
export type Language = 'ja' | 'en';

export interface CalculationResult {
  radius: number;
  height?: number;
  shape: ShapeType;
  volume: {
    fraction: string; // e.g., "500/3 π"
    decimal: number;  // e.g., 523.59...
    steps: string[];
  };
  surfaceArea: {
    fraction: string; // e.g., "100 π"
    decimal: number;  // e.g., 314.15...
    steps: string[];
  };
}

export interface Fraction {
  numerator: number;
  denominator: number;
}
