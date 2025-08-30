import React from 'react';
import type { AnalysisResult } from '../types';
// FIX: Removed FlaskConicalIcon from import as it is not exported from './icons' and was unused.
import { CheckCircleIcon, AlertTriangleIcon, BarChartIcon, HeartPulseIcon, ShieldCheckIcon, TestTubeIcon } from './icons';

interface AnalysisResultProps {
  result: AnalysisResult;
}

const ResultCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; isHealthy?: boolean }> = ({ icon, title, children, isHealthy = false }) => (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${isHealthy ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                {icon}
            </div>
            <h3 className="font-bold text-gray-800">{title}</h3>
        </div>
        <div className="text-sm text-gray-600 pl-11">{children}</div>
    </div>
);

export const AnalysisResultDisplay: React.FC<AnalysisResultProps> = ({ result }) => {
    const isHealthy = result.diagnosis.toLowerCase().includes('healthy');

    return (
        <div className="space-y-4 animate-fade-in">
            <div className={`p-4 rounded-lg flex items-center ${isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isHealthy ? <CheckCircleIcon className="w-7 h-7 mr-3" /> : <AlertTriangleIcon className="w-7 h-7 mr-3" />}
                <div>
                    <h2 className="text-lg font-bold">📌 Diagnosis: {result.diagnosis}</h2>
                    {!isHealthy && (
                        <p className="text-sm">
                            <span className="font-semibold">📊 Severity:</span> {result.severity} | <span className="font-semibold">🌱 Cause:</span> {result.cause}
                        </p>
                    )}
                </div>
            </div>

            {!isHealthy && (
                 <div className="space-y-3">
                    <ResultCard icon={<TestTubeIcon className="w-5 h-5"/>} title="Treatment Suggestions">
                        <p className="font-semibold text-green-700">Organic:</p>
                        <p>{result.treatment.organic}</p>
                        <p className="mt-2 font-semibold text-orange-700">Chemical:</p>
                        <p>{result.treatment.chemical}</p>
                    </ResultCard>
                    
                    <ResultCard icon={<HeartPulseIcon className="w-5 h-5"/>} title="Recovery Probability">
                        <p className="font-bold text-xl text-blue-600">{result.recoveryProbability}</p>
                    </ResultCard>

                    <ResultCard icon={<BarChartIcon className="w-5 h-5"/>} title="Yield Impact">
                        <p>Potential crop loss of <span className="font-bold text-red-600">{result.yieldImpact}</span> if left untreated.</p>
                    </ResultCard>
                 </div>
            )}

            <ResultCard icon={<ShieldCheckIcon className="w-5 h-5"/>} title="Preventive Measures" isHealthy={isHealthy}>
                <p>{result.preventiveMeasures}</p>
            </ResultCard>
        </div>
    );
};