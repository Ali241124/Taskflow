import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      // Error toast is handled inside login context function
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    toast.error(`${provider} login is disabled in demo mode. Please use work email credentials.`);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop text-on-surface"
      style={{
        backgroundColor: '#f7f9fd',
        backgroundImage: 'radial-gradient(at 0% 0%, rgba(15, 98, 254, 0.05) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(48, 77, 185, 0.05) 0px, transparent 50%)'
      }}
    >
      <div className="w-full max-w-[480px] animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header / Logo */}
        <div className="text-center mb-xl">
          <div className="flex justify-center mb-md cursor-pointer" onClick={() => navigate('/')}>
            <Logo className="w-12 h-12" />
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mb-xs">Welcome back</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Elevate your team's productivity today.</p>
        </div>

        {/* Login Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg md:p-xl">
          <form onSubmit={handleSubmit} className="space-y-md">
            
            {/* Email Field */}
            <div className="space-y-xs">
              <label className="font-label-md text-label-md text-on-surface" htmlFor="email">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </div>
                <input 
                  type="email"
                  id="email" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="block w-full pl-lg pr-sm py-sm bg-surface-container-low border-transparent border-b-2 border-b-outline-variant focus:border-b-primary focus:ring-0 rounded-t-lg transition-all font-body-md text-body-md text-on-surface placeholder:text-outline outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-xs">
              <div className="flex justify-between items-center">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                <a className="font-label-sm text-label-sm text-primary hover:underline transition-all" href="#forgot" onClick={(e) => { e.preventDefault(); toast.error('Forgot password is disabled in demo mode.'); }}>Forgot password?</a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <input 
                  type={showPassword ? "text" : "password"}
                  id="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="block w-full pl-lg pr-[48px] py-sm bg-surface-container-low border-transparent border-b-2 border-b-outline-variant focus:border-b-primary focus:ring-0 rounded-t-lg transition-all font-body-md text-body-md text-on-surface placeholder:text-outline outline-none"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-sm flex items-center text-outline hover:text-on-surface-variant transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center pt-xs">
              <input className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary-container transition-all cursor-pointer" id="remember-me" name="remember-me" type="checkbox"/>
              <label className="ml-sm font-body-sm text-body-sm text-on-surface-variant cursor-pointer" htmlFor="remember-me">
                Remember me for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-base py-sm px-md bg-primary text-on-primary font-label-md text-label-md rounded-lg hover:brightness-110 active:scale-[0.98] transition-all shadow-md hover:shadow-lg mt-md cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: '#004ccd' }}
            >
              <span>{loading ? 'Signing in...' : 'Sign in to TaskFlow'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>

          {/* Social Logins */}
          <div className="relative my-xl">
            <div aria-hidden="true" class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-outline-variant"></div>
            </div>
            <div class="relative flex justify-center text-label-sm">
              <span class="bg-surface-container-lowest px-sm text-on-surface-variant">Or continue with</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            <button 
              onClick={() => handleSocialLogin('Google')}
              className="flex items-center justify-center gap-xs py-sm px-sm border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              Google
            </button>
            <button 
              onClick={() => handleSocialLogin('GitHub')}
              className="flex items-center justify-center gap-xs py-sm px-sm border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.164 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.92.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.137 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"></path>
              </svg>
              GitHub
            </button>
          </div>

          {/* Registration Link */}
          <div className="mt-lg pt-md border-t border-outline-variant text-center text-body-sm text-on-surface-variant">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline" style={{ color: '#004ccd' }}>
              Create an account
            </Link>
          </div>
        </div>

        {/* Decorative Status Check */}
        <div className="mt-xl flex items-center justify-center gap-base">
          <div className="h-2 w-2 rounded-full bg-[#10b981] animate-pulse"></div>
          <span className="font-label-sm text-label-sm text-on-surface-variant opacity-60">System operational — Global v2.4.1</span>
        </div>
      </div>

      {/* Background Decorative Blobs */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary opacity-[0.03] blur-[120px] rounded-full"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-tertiary opacity-[0.03] blur-[120px] rounded-full"></div>
      </div>
    </div>
  );
};

export default LoginPage;
