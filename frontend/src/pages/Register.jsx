import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '../components/Card';

export const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Tokens mismatch: Security passwords do not match.');
      return;
    }

    const emailKey = formData.email.toLowerCase().trim();
    const usernameKey = formData.username.toLowerCase().trim();

    // 1. Retrieve existing users array or initialize an empty list
    const existingUsers = JSON.parse(localStorage.getItem('finance_users') || '[]');

    // 2. Check if the email node or username handle is already taken
    const isEmailTaken = existingUsers.some(user => user.email === emailKey);
    const isUsernameTaken = existingUsers.some(user => user.username === usernameKey);

    if (isEmailTaken) {
      setError('Registration Error: This email address is already registered.');
      return;
    }
    if (isUsernameTaken) {
      setError('Registration Error: This username handle is already taken.');
      return;
    }

    // 3. Create the new user payload configuration
    const newUser = {
      username: usernameKey,
      email: emailKey,
      password: formData.password
    };

    // 4. Push and commit back to database array cluster
    existingUsers.push(newUser);
    localStorage.setItem('finance_users', JSON.stringify(existingUsers));

    alert(`Registration Complete! Welcome configuration node built for ${formData.username}.`);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 font-bold text-xl mb-3 border border-teal-500/20">
            F
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Create Account Node</h2>
          <p className="text-xs text-slate-400 mt-1">Register dynamic accounts into the database cluster</p>
        </div>

        <Card className="border border-slate-800/80 bg-slate-900/40 backdrop-blur-md p-6">
          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Username Handle</label>
              <input
                type="text" required
                placeholder="e.g. rahul, srinivas, chandrasekhar"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Node Address</label>
              <input
                type="email" required
                placeholder="Enter your email address"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Security Key Password</label>
              <input
                type="password" required
                placeholder="Create password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Confirm Password Verification</label>
              <input
                type="password" required
                placeholder="Repeat password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-opacity hover:opacity-90 mt-2">
              Register Credentials
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-[11px] text-slate-500">
              Already have a credential node?{' '}
              <Link to="/login" className="text-teal-400 hover:underline font-bold">
                Log In
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};