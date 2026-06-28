// src/components/DailyBudgetWidget.jsx
import React from 'react';

const DailyBudgetWidget = ({ salary }) => {
  // Logic: Calculate daily earnings and a suggested daily spending limit (80% of daily income)
  const dailyIncome = salary ? (salary / 30).toFixed(2) : 0;
  const dailySpendLimit = salary ? ((salary / 30) * 0.8).toFixed(2) : 0;

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">Daily Budget Planner</h3>
      <div className="flex justify-between items-center mb-2">
        <span className="text-slate-400">Daily Income:</span>
        <span className="text-green-400 font-bold">₹{dailyIncome}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-400">Suggested Daily Limit:</span>
        <span className="text-blue-400 font-bold">₹{dailySpendLimit}</span>
      </div>
      <p className="text-xs text-slate-500 mt-4 italic">
        *Based on your monthly salary and an 80% spending threshold.
      </p>
    </div>
  );
};

export default DailyBudgetWidget;