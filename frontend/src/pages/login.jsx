import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '../components/Card';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Eye toggle state tracker
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const inputEmail = email.trim().toLowerCase();
    const inputPassword = password;

    // Retrieve registration cluster array
    const existingUsers = JSON.parse(localStorage.getItem('finance_users') || '[]');

    // Scan for matching username/email AND exact password strings
    const matchedUser = existingUsers.find(user => 
      (user.email.trim().toLowerCase() === inputEmail || user.username.trim().toLowerCase() === inputEmail) && 
      user.password === inputPassword
    );

    if (matchedUser) {
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('activeUser', matchedUser.username.toLowerCase().trim());
      navigate('/dashboard');
    } else {
      setError('Authentication Failed: Username handle/email or password mismatch.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md space-y-4">
        
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 font-bold text-xl mb-3 border border-teal-500/20">
            F
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Welcome to FINANCE.AI</h2>
          <p className="text-xs text-slate-400 mt-1">Secure Account Synchronization Gate</p>
        </div>

        <Card className="border border-slate-800/80 bg-slate-900/40 backdrop-blur-md p-6">
          <form onSubmit={handleLogin} className="space-y-4" autoComplete="off" name="financeLoginForm">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email or Username</label>
              <input
                type="text" 
                required
                name="userSessionIdentity"
                autoComplete="none"
                placeholder="Enter email or username handle"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Security Key Token</label>
              {/* Relative input container row to position the eye button natively */}
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"} 
                  required
                  name="userSessionSecretToken"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500/50"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                />
                {/* Dynamic Inline Eye Visibility Switch Engine */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-teal-400 text-sm font-medium transition-colors focus:outline-none select-none"
                >
                  {showPassword ? (
                    <span title="Hide Password">🙈</span>
                  ) : (
                    <span title="Show Password">👁️</span>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-opacity hover:opacity-90 mt-2">
              Authorize Credentials
            </button>
          </form>

          <div className="text-center mt-6 pt-4 border-t border-slate-800/60">
            <p className="text-xs text-slate-400">
              Need a new configuration channel? 
              <Link to="/register" className="text-teal-400 hover:underline font-bold ml-1.5 inline-block">
                Sign Up Now
              </Link>
            </p>
          </div>
        </Card>

      </div>
    </div>
  );
};