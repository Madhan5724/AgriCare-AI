
export interface AnalysisResult {
  diagnosis: string;
  severity: string;
  cause: string;
  treatment: {
    organic: string;
    chemical: string;
  };
  recoveryProbability: string;
  preventiveMeasures: string;
  yieldImpact: string;
}

export type Language = 'English' | 'Tamil' | 'Hindi';
