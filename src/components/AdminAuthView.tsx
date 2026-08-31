import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  sendResetEmail,
  logOut,
  isAuthorizedAdminEmail,
  verifyMasterPasscode,
} from '../lib/firebase';

interface AdminAuthViewProps {
  onAuthenticated: (adminEmail?: string) => void;
}

type AuthTab = 'google' | 'password' | 'passcode';

export const AdminAuthView: React.FC<AdminAuthViewProps> = ({ onAuthenticated }) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Brute-force protection state
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  const checkLockout = (): boolean => {
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remainingSec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setErrorMsg(`Too many failed attempts. Please wait ${remainingSec} seconds before trying again.`);
      return true;
    }
    return false;
  };

  const registerFailedAttempt = () => {
    const newCount = failedAttempts + 1;
    setFailedAttempts(newCount);
    if (newCount >= 5) {
      const lockTime = Date.now() + 60 * 1000;
      setLockoutUntil(lockTime);
      setErrorMsg('Too many failed attempts. Account entry temporarily locked for 60 seconds.');
    }
  };

  // 1. Google (Gmail) Sign-In with Strict Admin Whitelist Verification
  const handleGoogleSignIn = async () => {
    if (checkLockout()) return;
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const user = await signInWithGoogle();
      const userEmail = user.email?.trim().toLowerCase() || '';

      // Check if this Google account is in the authorized admin list
      const isAuthorized = await isAuthorizedAdminEmail(userEmail);

      if (!isAuthorized) {
        // Sign out immediately to prevent unauthorized access
        await logOut();
        registerFailedAttempt();
        setErrorMsg(
          `Access Denied: The Google account "${user.email}" is not an authorized SP Decor administrator.`
        );
        return;
      }

      // Successful authorized login
      setFailedAttempts(0);
      setSuccessMsg(`Access Granted. Welcome, ${user.displayName || user.email}!`);
      setTimeout(() => {
        onAuthenticated(user.email || undefined);
      }, 500);
    } catch (err: any) {
      console.error('Google sign in error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in popup was closed. Please try again.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setErrorMsg('Domain not authorized in Firebase. Please use Master PIN authentication below.');
      } else {
        setErrorMsg(err.message || 'Google authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Email & Password Sign-In / Sign-Up
  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkLockout()) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both your admin email and password.');
      return;
    }

    // Verify email is authorized for admin access
    const isAuthorized = await isAuthorizedAdminEmail(cleanEmail);
    if (!isAuthorized) {
      registerFailedAttempt();
      setErrorMsg('Access Denied: This email address is not authorized for administrator access.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (isRegisterMode) {
        const user = await signUpWithEmail(cleanEmail, password);
        setFailedAttempts(0);
        setSuccessMsg(`Admin account created for ${user.email}!`);
        setTimeout(() => {
          onAuthenticated(user.email || undefined);
        }, 500);
      } else {
        try {
          const user = await signInWithEmail(cleanEmail, password);
          setFailedAttempts(0);
          setSuccessMsg(`Welcome back, ${user.email}!`);
          setTimeout(() => {
            onAuthenticated(user.email || undefined);
          }, 500);
        } catch (fbErr: any) {
          // If Firebase email provider is not enabled in Firebase Console,
          // verify password against secure master admin passcode
          const isMasterMatch = await verifyMasterPasscode(password);
          if (isMasterMatch) {
            sessionStorage.setItem('spdecor_admin_passcode_auth', 'true');
            sessionStorage.setItem('spdecor_admin_email', cleanEmail);
            setFailedAttempts(0);
            setSuccessMsg(`Administrator credentials verified!`);
            setTimeout(() => {
              onAuthenticated(cleanEmail);
            }, 500);
            return;
          }
          throw fbErr;
        }
      }
    } catch (err: any) {
      console.error('Email auth error:', err);
      registerFailedAttempt();
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please verify your credentials.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This admin email is already registered. Please sign in.');
        setIsRegisterMode(false);
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password should be at least 6 characters.');
      } else {
        setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 3. Password Reset
  const handleForgotPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter your authorized admin email first.');
      return;
    }
    const isAuthorized = await isAuthorizedAdminEmail(cleanEmail);
    if (!isAuthorized) {
      setErrorMsg('Access Denied: This email is not on the authorized admin whitelist.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      await sendResetEmail(cleanEmail);
      setSuccessMsg(`Password reset email sent to ${cleanEmail}. Check your inbox!`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  // 4. Secure Master Passcode Sign-In (Direct Admin PIN)
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkLockout()) return;

    if (!passcode.trim()) {
      setErrorMsg('Please enter the administrator passcode.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const isValid = await verifyMasterPasscode(passcode.trim());

      if (isValid) {
        setFailedAttempts(0);
        setSuccessMsg('Passcode verified! Opening Admin Dashboard...');
        sessionStorage.setItem('spdecor_admin_passcode_auth', 'true');
        setTimeout(() => {
          onAuthenticated('Administrator (Secure PIN)');
        }, 500);
      } else {
        registerFailedAttempt();
        setErrorMsg('Incorrect passcode. Access denied.');
        setPasscode('');
      }
    } catch (err: any) {
      setErrorMsg('Verification error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-zinc-200/90 rounded-2xl shadow-xl shadow-zinc-950/5 overflow-hidden">
        {/* Top Header */}
        <div className="bg-zinc-950 px-6 py-8 text-white text-center relative">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800/80 border border-zinc-700/60 mb-3 shadow-inner">
            <Lock className="w-5 h-5 text-amber-400" />
          </div>
          <h2 className="text-[20px] font-bold tracking-tight">SP Decor Admin Portal</h2>
          <p className="text-[13px] text-zinc-400 mt-1 max-w-xs mx-auto">
            Authorized Personnel Only. Secure management console.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50/70 text-[13px] font-medium text-zinc-600">
          <button
            type="button"
            onClick={() => {
              setActiveTab('google');
              setErrorMsg(null);
            }}
            className={`py-3 text-center transition-colors cursor-pointer border-r border-zinc-200 ${
              activeTab === 'google'
                ? 'bg-white text-zinc-950 font-semibold border-b-2 border-b-zinc-950'
                : 'hover:text-zinc-950'
            }`}
          >
            Google Sign-In
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('passcode');
              setErrorMsg(null);
            }}
            className={`py-3 text-center transition-colors cursor-pointer border-r border-zinc-200 ${
              activeTab === 'passcode'
                ? 'bg-white text-zinc-950 font-semibold border-b-2 border-b-zinc-950'
                : 'hover:text-zinc-950'
            }`}
          >
            Master PIN
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('password');
              setErrorMsg(null);
            }}
            className={`py-3 text-center transition-colors cursor-pointer ${
              activeTab === 'password'
                ? 'bg-white text-zinc-950 font-semibold border-b-2 border-b-zinc-950'
                : 'hover:text-zinc-950'
            }`}
          >
            Email Login
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Notifications */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px] flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
              <span className="leading-snug">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: GMAIL / GOOGLE SIGN-IN (Whitelisted Admins Only) */}
          {activeTab === 'google' && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <p className="text-[14px] font-medium text-zinc-900">
                  Authorized Google Administrator Login
                </p>
                <p className="text-[12px] text-zinc-500">
                  Only registered SP Decor owner accounts have dashboard permission.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-[14px] border border-zinc-300 rounded-xl shadow-xs hover:border-zinc-400 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-zinc-600" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.94 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                )}
                <span>Sign In with Authorized Google Account</span>
              </button>

              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[12px] text-zinc-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Whitelist Protected
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('passcode')}
                  className="text-zinc-600 hover:text-zinc-900 font-medium hover:underline cursor-pointer"
                >
                  Use PIN instead
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: MASTER PASSCODE (Clean, masked, no hints or defaults exposed) */}
          {activeTab === 'passcode' && (
            <form onSubmit={handlePasscodeSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Administrator PIN / Passcode
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="w-full pl-9 pr-10 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-[14px] rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Verify &amp; Unlock Admin Panel</span>
              </button>
            </form>
          )}

          {/* TAB 3: EMAIL & PASSWORD (Strict Admin Whitelist Only) */}
          {activeTab === 'password' && (
            <form onSubmit={handleEmailPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    autoComplete="username"
                    required
                    disabled={loading}
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[13px] font-medium text-zinc-700">
                    Password
                  </label>
                  {!isRegisterMode && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[12px] text-zinc-500 hover:text-zinc-900 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Key className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="w-full pl-9 pr-10 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-[14px] rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                <span>{isRegisterMode ? 'Register Authorized Admin' : 'Sign In'}</span>
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  className="text-[12px] text-zinc-600 hover:text-zinc-950 font-medium cursor-pointer"
                >
                  {isRegisterMode
                    ? 'Already have an account? Sign In'
                    : 'Register an authorized account? Create Account'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer info */}
        <div className="bg-zinc-50 px-6 py-3.5 border-t border-zinc-200 text-center text-[11px] text-zinc-400">
          SP Decor Event Management System • Barnala, Punjab
        </div>
      </div>
    </div>
  );
};
