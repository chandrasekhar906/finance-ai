import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Card } from '../components/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export const Dashboard = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food' });
  const [setupForm, setSetupForm] = useState({ monthly_salary: '', savings_goal: '' });
  const [chatLog, setChatLog] = useState([
    { sender: 'ai', text: "Hello! I am your AI Financial Advisor. Adjust your profile goals or log transactions to update my context." }
  ]);
  const [userQuestion, setUserQuestion] = useState('');

  // Fetch complete custom calculated AI analytics metrics package
  const { data: analytics } = useQuery({
    queryKey: ['aiDiagnostics'],
    queryFn: async () => {
      const activeUser = localStorage.getItem('activeUser') || 'chandrasekhar';
      const res = await apiClient.get('/expenses/ai-diagnostics', {
        headers: { 'x-user-node': activeUser }
      });
      return res.data;
    },
    enabled: !!localStorage.getItem('activeUser')
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses'],
    queryFn: async () => {
      const activeUser = localStorage.getItem('activeUser') || 'chandrasekhar';
      const res = await apiClient.get('/expenses/', {
        headers: { 'x-user-node': activeUser }
      });
      return res.data;
    },
    enabled: !!localStorage.getItem('activeUser')
  });

  // Sync server profile parameters to form state immediately on loading
  useEffect(() => {
    if (analytics) {
      setSetupForm({
        monthly_salary: (analytics.salary ?? 0).toString(),
        savings_goal: (analytics.savings_goal ?? 0).toString()
      });
    }
  }, [analytics]);

  // Mutation: Handle Manual Setup Adjustments with Dynamic Session Headers
  const updateProfileMutation = useMutation({
    mutationFn: async (profile) => {
      const activeUser = localStorage.getItem('activeUser') || 'chandrasekhar';
      return await apiClient.put('/expenses/user-profile', profile, {
        headers: { 'x-user-node': activeUser }
      });
    },
    onSuccess: () => {
      // Force refresh query records immediately upon successful backend reply
      queryClient.invalidateQueries({ queryKey: ['aiDiagnostics'] });
      alert('Configurations applied and synchronized with database cluster successfully!');
    },
    onError: () => {
      alert('Error updating configuration parameters. Please check backend execution log terminal pipelines.');
    }
  });

  const addExpenseMutation = useMutation({
    mutationFn: async (exp) => {
      const activeUser = localStorage.getItem('activeUser') || 'chandrasekhar';
      return await apiClient.post('/expenses/', exp, {
        headers: { 'x-user-node': activeUser }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiDiagnostics'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setForm({ title: '', amount: '', category: 'Food' });
    }
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: async (id) => {
      const activeUser = localStorage.getItem('activeUser') || 'chandrasekhar';
      return await apiClient.delete(`/expenses/${id}`, {
        headers: { 'x-user-node': activeUser }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiDiagnostics'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    }
  });

  const handleSetupSubmit = (e) => {
    e.preventDefault();
    const salaryParsed = parseFloat(setupForm.monthly_salary);
    const goalParsed = parseFloat(setupForm.savings_goal);

    if (isNaN(salaryParsed) || isNaN(goalParsed)) {
      alert('Please fill out both inputs with numeric values.');
      return;
    }

    updateProfileMutation.mutate({
      monthly_salary: salaryParsed,
      savings_goal: goalParsed
    });
  };

  const handleCommit = (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return;
    addExpenseMutation.mutate({
      title: form.title,
      amount: parseFloat(form.amount),
      category: form.category
    });
  };

  const handleAskAi = (e) => {
    e.preventDefault();
    if (!userQuestion.trim() || !analytics) return;

    const q = userQuestion.toLowerCase().trim();
    let responseText = "";

    // 0. NEW: CONVERSATIONAL BLOCK (Professional & Polite)
    if (q.includes("thank") || q.includes("thanks")) {
      responseText = "You're very welcome! I'm here to help you stay on track with your financial goals. Is there anything else you'd like to analyze today?";
    } else if (q.includes("hello") || q.includes("hi") || q === "hey") {
      responseText = "Hello! I am your Financial Advisor. I'm ready to audit your expenses or help you find ways to save. How can I assist you right now?";
    }

    // 1. ROUTE: ANALYSIS (Focus on identifying waste)
    else if (q.includes("waste") || q.includes("analyze") || q.includes("spending")) {
      const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});
      
      const breakdown = Object.entries(categoryTotals)
        .map(([cat, val]) => `${cat} is at ${((val / (analytics.salary || 1)) * 100).toFixed(1)}%`)
        .join(". ");
      responseText = `Analysis: Total spent ₹${(analytics.total_spent || 0).toFixed(2)}. ${breakdown}. Areas over 20% require immediate attention.`;
    }

    // 2. ROUTE: ADVICE/SUGGESTION (Focus on action steps)
    else if (q.includes("suggest") || q.includes("save") || q.includes("advice")) {
      const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});
      
      const highestCat = Object.keys(categoryTotals).reduce((a, b) => categoryTotals[a] > categoryTotals[b] ? a : b, "");
      responseText = `Suggestion: Your ${highestCat} spending is currently the highest. Try the 50/30/20 rule: limit essential bills to 50%, lifestyle to 30%, and force 20% into savings. Cut your ${highestCat} budget by 10% this week to see immediate growth in your savings gap.`;
    }

    // 3. FALLBACK (Professional Catch-all)
    else {
      responseText = "I'm still learning! You can ask me to 'Analyze my waste' or 'Give me savings advice.' How else can I assist with your finances?";
    }

    setChatLog(prev => [...prev, { sender: 'user', text: userQuestion }, { sender: 'ai', text: responseText }]);
    setUserQuestion('');
  };
  const COLORS = ['#34d399', '#60a5fa', '#f472b6', '#fbbf24', '#a78bfa', '#ec4899', '#f97316'];

  if (!analytics) return <div className="p-10 text-white text-center">Parsing Financial Telemetry Matrix...</div>;

  return (
    <DashboardLayout>
      {/* Metrics Row: Simplified 3-Column Real-Time Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <p className="text-slate-400 text-xs font-semibold uppercase">Configured Salary</p>
          <div className="text-3xl font-black text-emerald-400 mt-1">₹{(analytics.salary ?? 0).toFixed(2)}</div>
        </Card>
        <Card>
          <p className="text-slate-400 text-xs font-semibold uppercase">Total Outflows</p>
          <div className="text-3xl font-black text-blue-400 mt-1">₹{(analytics.total_spent ?? 0).toFixed(2)}</div>
        </Card>
        <Card>
          <p className="text-slate-400 text-xs font-semibold uppercase">Savings Gap Deficit</p>
          <div className="text-3xl font-black text-rose-400 mt-1">₹{(analytics.savings_gap ?? 0).toFixed(2)}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Forms Input Column */}
        <div className="space-y-6 lg:col-span-1">
          {/* Manual Financial Setup Block */}
          <Card className="border border-teal-500/20 bg-gradient-to-b from-slate-900 via-slate-900 to-teal-950/10">
            <h3 className="text-base font-bold text-teal-400 mb-4 flex items-center gap-2">
              <span>⚙️</span> Financial Profile Setup
            </h3>
            <form onSubmit={handleSetupSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Monthly Salary (INR)</label>
                <input
                  type="number" placeholder="0" required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50"
                  value={setupForm.monthly_salary} onChange={(e) => setSetupForm({ ...setupForm, monthly_salary: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Savings Goal Target</label>
                <input
                  type="number" placeholder="0" required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50"
                  value={setupForm.savings_goal} onChange={(e) => setSetupForm({ ...setupForm, savings_goal: e.target.value })}
                />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 font-black py-2 rounded-xl text-xs uppercase tracking-wider transition-opacity hover:opacity-90">
                Apply Configurations
              </button>
            </form>
            
            <button 
              onClick={() => { localStorage.clear(); window.location.href = "/login"; }} 
              className="w-full mt-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-400 font-bold py-1.5 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
            >
              De-Authorize Session (Logout)
            </button>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-white mb-4">Log Transaction Node</h3>
            <form onSubmit={handleCommit} className="space-y-3">
              <input
                type="text" placeholder="Description" required
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <input
                type="number" placeholder="Value (INR)" required
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
              <select
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Food">Food & Dining</option>
                <option value="Shopping">Shopping & Retail</option>
                <option value="Entertainment">Entertainment & Leisure</option>
                <option value="Utilities">Utilities & Infrastructure</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
              </select>
              <button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider">
                Commit Transaction
              </button>
            </form>
          </Card>
        </div>

        {/* Health Matrix, Chart & Table Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Health Score Panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
            <div className="md:col-span-1 text-center border-r border-slate-800/60 py-2">
              <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase mb-1">Health Matrix</p>
              <div className="text-4xl font-black text-teal-400">{analytics.health_score ?? 0}<span className="text-xs text-slate-500">/100</span></div>
            </div>
            <div className="md:col-span-2 px-2 py-1 text-xs space-y-1 text-slate-300">
              <p className="font-bold text-slate-400 uppercase tracking-wide text-[10px] mb-1">Diagnostic Audit Log:</p>
              {(analytics.reasons || []).map((r, i) => <div key={i}>{r}</div>)}
            </div>
          </div>

          {/* Allocation Pie */}
          <Card>
            <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-wider text-slate-400">Capital Segment Allocations</h3>
            {(!analytics.chart_data || analytics.chart_data.length === 0) ? (
              <p className="text-slate-500 text-xs py-8 text-center">Awaiting calculation records.</p>
            ) : (
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.chart_data} innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                      {analytics.chart_data.map((_, idx) => <Cell key={`c-${idx}`} fill={COLORS[idx % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff', fontSize: '11px' }} />
                    <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          {/* Chat Window Component */}
          <Card>
            <h3 className="text-sm font-bold text-white mb-3 tracking-wide uppercase text-slate-400">AI Coaching Workspace</h3>
            <div className="h-40 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-y-auto space-y-2 text-xs scrollbar-none">
              {chatLog.map((chat, i) => (
                <div key={i} className={`p-2.5 rounded-xl max-w-[85%] ${chat.sender === 'ai' ? 'bg-slate-800 text-slate-200 border-l-2 border-teal-400' : 'bg-emerald-500/10 text-emerald-300 ml-auto'}`}>
                  {chat.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleAskAi} className="mt-3 flex gap-2">
              <input
                type="text" placeholder="Ask AI: How can I close my savings gap?..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                value={userQuestion} onChange={(e) => setUserQuestion(e.target.value)}
              />
              <button type="submit" className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/20 px-4 rounded-xl text-xs font-semibold">Ask</button>
            </form>
          </Card>

          {/* Ledger Table */}
          <Card>
            <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wider text-slate-400">Operational Outflow Stream</h3>
            <div className="max-h-52 overflow-y-auto text-xs">
              <table className="w-full text-left text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-2 px-1">Log</th>
                    <th className="py-2 px-1">Sector</th>
                    <th className="py-2 px-1 text-right">Value</th>
                    <th className="py-2 px-1 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                  {expenses.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-800/10">
                      <td className="py-2.5 px-1 font-medium text-white">{e.title}</td>
                      <td className="py-2.5 px-1"><span className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded-md text-[11px] text-slate-400">{e.category}</span></td>
                      <td className="py-2.5 px-1 text-right font-semibold text-emerald-400">₹{e.amount.toFixed(2)}</td>
                      <td className="py-2.5 px-1 text-center">
                        <button onClick={() => deleteExpenseMutation.mutate(e.id)} className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/10 hover:bg-rose-500/20">Purge</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};