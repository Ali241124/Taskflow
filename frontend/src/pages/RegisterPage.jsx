import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!agreeTerms) {
      toast.error('You must agree to the Terms of Service & Privacy Policy');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/login');
    } catch (err) {
      // Error toast is handled inside register context function
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegister = (provider) => {
    toast.error(`${provider} sign-up is disabled in demo mode. Please use work email.`);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-margin-mobile md:px-margin-desktop py-xl text-on-surface"
      style={{
        background: 'radial-gradient(circle at top right, #dbe1ff 0%, #f7f9fd 60%)',
      }}
    >
      {/* Registration Card */}
      <div className="w-full max-w-[480px] bg-surface-container-lowest rounded-xl border border-outline-variant shadow-lg p-lg md:p-xl animate-in fade-in slide-in-from-bottom-4 duration-700">

        {/* Header & Logo */}
        <div className="flex flex-col items-center mb-lg text-center">
          <div className="flex justify-center mb-md cursor-pointer" onClick={() => navigate('/')}>
            <Logo className="w-12 h-12" />
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface mb-xs">Join TaskFlow Task Manager</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Empower your team with professional collaboration tools.</p>
        </div>

        {/* Form Section */}
        <form className="space-y-md" onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant block" htmlFor="full_name">Full Name</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">person</span>
              <input
                className="w-full pl-xl pr-md py-sm bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md text-body-md outline-none"
                id="full_name"
                placeholder="Enter your full name"
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant block" htmlFor="email">Work Email</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">mail</span>
              <input
                className="w-full pl-xl pr-md py-sm bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md text-body-md outline-none"
                id="email"
                placeholder="name@company.com"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant block" htmlFor="password">Password</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">lock</span>
              <input
                className="w-full pl-xl pr-md py-sm bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md text-body-md outline-none"
                id="password"
                placeholder="••••••••"
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant block" htmlFor="confirm_password">Confirm Password</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">lock_reset</span>
              <input
                className="w-full pl-xl pr-md py-sm bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md text-body-md outline-none"
                id="confirm_password"
                placeholder="••••••••"
                required
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="flex items-start gap-sm py-xs">
            <input
              className="mt-1 h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
              id="terms"
              required
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />
            <label className="font-body-sm text-body-sm text-on-surface-variant" htmlFor="terms">
              I agree to the{' '}
              <a className="text-primary hover:underline font-semibold" href="#" style={{ color: '#004ccd' }} onClick={(e) => e.preventDefault()}>Terms of Service</a>
              {' '}and{' '}
              <a className="text-primary hover:underline font-semibold" href="#" style={{ color: '#004ccd' }} onClick={(e) => e.preventDefault()}>Privacy Policy</a>.
            </label>
          </div>

          {/* Register Button */}
          <button
            className="w-full bg-primary text-on-primary hover:brightness-110 transition-colors py-md rounded-lg font-label-md text-label-md flex justify-center items-center gap-base active:scale-95 duration-150 shadow-sm cursor-pointer disabled:opacity-50"
            type="submit"
            disabled={loading}
            style={{ backgroundColor: '#004ccd' }}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-md items-center">
          <div className="flex-grow border-t border-outline-variant"></div>
          <span className="flex-shrink mx-base font-label-sm text-label-sm text-on-surface-variant">OR REGISTER WITH</span>
          <div className="flex-grow border-t border-outline-variant"></div>
        </div>

        {/* Social Register */}
        <div className="grid grid-cols-2 gap-sm mb-lg">
          <button
            className="flex items-center justify-center gap-xs border border-outline-variant py-sm rounded-lg hover:bg-surface-container-high transition-colors font-label-md text-label-md cursor-pointer"
            onClick={() => handleSocialRegister('Google')}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            Google
          </button>
          <button
            className="flex items-center justify-center gap-xs border border-outline-variant py-sm rounded-lg hover:bg-surface-container-high transition-colors font-label-md text-label-md cursor-pointer"
            onClick={() => handleSocialRegister('Slack')}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" fill="#4A154B"></path>
            </svg>
            Slack
          </button>
        </div>

        {/* Redirect to Login */}
        <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
          Already have an account?{' '}
          <Link className="text-primary font-semibold hover:underline" to="/login" style={{ color: '#004ccd' }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
