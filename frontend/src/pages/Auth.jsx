import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Card } from '../components/Card';

export const Auth = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');

  // Setup network payload mutation to hit our fresh FastAPI signup endpoint
  const authMutation = useMutation({
    mutationFn: async (payload) => {
      const endpoint = isSignUp ? '/auth/signup' : '/auth/login'; // we'll bridge login next!
      const response = await apiClient.post(endpoint, payload);
      return response.data;
    },
    onSuccess: (data) => {
      // Securely lock the bearer session token into storage
      localStorage.setItem('token', data.access_token);
      setErrorMessage('');
      if (onAuthSuccess) onAuthSuccess();
    },
    onError: (error) => {
      const msg = error.response?.data?.detail || 'An unexpected operational collision occurred.';
      setErrorMessage(msg);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || (isSignUp && !formData.name)) {
      setErrorMessage('Please populate all structural security parameters.');
      return;
    }
    authMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0D0E12] px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,241,149,0.04),transparent_45%)] pointer-events-none" />
      
      <Card className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <div className="h-12 w-12 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-2xl mx-auto mb-4 shadow-lg shadow-emerald-500/10 flex items-center justify-center">
            <span className="text-xl font-black text-[#0D0E12]">AI</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {isSignUp ? 'Create Gateway Account' : 'Initialize Session'}
          </h2>
          <p className="text-slate-400 text-xs mt-1.5">Personalized Ledger Intelligence Pipeline.</p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Account Name</label>
              <input
                type="text"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                placeholder="Alex Mercer"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Security Email</label>
            <input
              type="email"
              className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
              placeholder="alex@engine.io"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password Matrix</label>
            <input
              type="password"
              className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={authMutation.isPending}
            className="w-full mt-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-[#0D0E12] font-bold rounded-xl py-3 text-sm hover:opacity-95 transition-opacity shadow-lg shadow-emerald-500/10 disabled:opacity-50"
          >
            {authMutation.isPending ? 'Verifying Payload...' : isSignUp ? 'Register Core Profile' : 'Open Session'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMessage('');
            }}
            className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
          >
            {isSignUp ? 'Already have an initialized layout? Log in here' : 'New node connection required? Sign up here'}
          </button>
        </div>
      </Card>
    </div>
  );
};