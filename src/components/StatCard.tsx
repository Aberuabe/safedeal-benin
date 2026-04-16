"use client";

import React from "react";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  color: string;
}

export default function StatCard({ icon, label, value, description, color }: StatCardProps) {
  const colors: Record<string, string> = {
    orange: "bg-orange-50",
    green: "bg-green-50",
    indigo: "bg-indigo-50",
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 cursor-default">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color] || "bg-slate-50"}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </div>
    </div>
  );
}
