import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, ShieldCheck, User } from 'lucide-react';
import { adminApi } from '../services/api';
import type { AdminSession } from '../types/admin';

interface LoginScreenProps {
  onSuccess: (session: AdminSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState<string>(() => adminApi.auth.getRememberedUsername());
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(() =>
    Boolean(adminApi.auth.getRememberedUsername())
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.auth.login({ username, password, rememberMe });
      if (!res.ok || !res.session) {
        setError(res.error || 'Giriş zamanı xəta baş verdi.');
        return;
      }
      onSuccess(res.session);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#060A13] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-[#0B1221] border border-slate-800/90 rounded-xl p-8 shadow-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white tracking-tight">QT Terminal</h1>
              <p className="text-xs text-slate-400">Platforma İdarəetmə Paneli</p>
            </div>
          </div>
          <h2 className="text-xl font-semibold text-white tracking-tight">Administrator girişi</h2>
          <p className="text-sm text-slate-400 mt-1">
            Simulyasiya idarəetmə mühitinə davam etmək üçün hesab məlumatlarınızı daxil edin.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-950/50 border border-rose-500/30 text-rose-200 text-sm"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="admin-username" className="block text-sm font-medium text-slate-300 mb-1.5">
              İstifadəçi adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="İstifadəçi adını daxil edin"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-slate-300 mb-1.5">
              Şifrə
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrənizi daxil edin"
                className="w-full pl-10 pr-11 py-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
              />
              <span>Məni xatırla</span>
            </label>
            <span className="text-xs text-slate-500">Yalnız admin girişi</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Yoxlanılır...</span>
              </>
            ) : (
              <span>Daxil ol</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-xs text-slate-400 leading-relaxed">
          QT simulyatoru · Yalnız səlahiyyətli administratorlar üçün.
        </div>
      </div>
    </div>
  );
};
