"use client";

import React from 'react';

interface ChartData {
    date: string;
    amount: number;
}

export default function AdminGrowthChart({ data }: { data: ChartData[] }) {
    if (data.length === 0) return null;

    const maxAmount = Math.max(...data.map(d => d.amount), 1000);
    const height = 200;
    const width = 800;
    const padding = 40;

    // Calcul des points pour le SVG
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
        const y = height - ((d.amount / maxAmount) * (height - padding * 2) + padding);
        return { x, y };
    });

    // Génération du chemin de la courbe (smooth curve)
    const linePath = points.reduce((acc, p, i) => {
        return i === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`;
    }, "");

    // Chemin pour l'aire remplie
    const areaPath = `${linePath} L ${points[points.length - 1].x},${height} L ${points[0].x},${height} Z`;

    return (
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-black text-slate-900">Croissance des Ventes</h3>
                    <p className="text-xs text-slate-400 font-medium">Volume des transactions sur les 7 derniers jours</p>
                </div>
                <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                    +12% cette semaine
                </div>
            </div>

            <div className="relative w-full h-[200px] mt-4">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    {/* Grille horizontale */}
                    {[0, 0.5, 1].map((tick) => (
                        <line 
                            key={tick}
                            x1={padding} 
                            y1={height - (tick * (height - padding * 2) + padding)} 
                            x2={width - padding} 
                            y2={height - (tick * (height - padding * 2) + padding)} 
                            stroke="#f1f5f9" 
                            strokeWidth="1" 
                        />
                    ))}

                    {/* Gradient de remplissage */}
                    <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {/* L'aire sous la courbe */}
                    <path d={areaPath} fill="url(#chartGradient)" />

                    {/* La courbe principale */}
                    <path 
                        d={linePath} 
                        fill="none" 
                        stroke="#10b981" 
                        strokeWidth="4" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                    />

                    {/* Points de données */}
                    {points.map((p, i) => (
                        <g key={i} className="group">
                            <circle 
                                cx={p.x} 
                                cy={p.y} 
                                r="6" 
                                fill="white" 
                                stroke="#10b981" 
                                strokeWidth="3" 
                                className="transition-all hover:r-8 cursor-pointer"
                            />
                            {/* Tooltip simple au survol */}
                            <text 
                                x={p.x} 
                                y={p.y - 15} 
                                textAnchor="middle" 
                                className="text-[10px] font-black fill-slate-900 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                {data[i].amount.toLocaleString()} F
                            </text>
                        </g>
                    ))}
                </svg>
            </div>

            {/* Labels des jours */}
            <div className="flex justify-between px-[40px]">
                {data.map((d, i) => (
                    <span key={i} className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                        {d.date}
                    </span>
                ))}
            </div>
        </div>
    );
}
