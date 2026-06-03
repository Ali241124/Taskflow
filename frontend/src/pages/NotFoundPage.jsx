import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  // Parallax mouse-move effect for background shapes
  useEffect(() => {
    const handleMouseMove = (e) => {
      const shapes = document.querySelectorAll('.parallax-shape');
      const x = (window.innerWidth / 2 - e.pageX) / 50;
      const y = (window.innerHeight / 2 - e.pageY) / 50;
      shapes.forEach((shape) => {
        shape.style.transform = `translateX(${x}px) translateY(${y}px)`;
      });
    };
    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      className="bg-surface text-on-surface min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: '#f7f9fd',
        backgroundImage:
          'radial-gradient(at 0% 0%, #dde1ff 0, transparent 50%), radial-gradient(at 50% 0%, #f3f3ff 0, transparent 50%), radial-gradient(at 100% 0%, #dbe1ff 0, transparent 50%)',
      }}
    >
      {/* Main Content */}
      <main className="relative z-10 w-full max-w-4xl px-margin-mobile md:px-margin-desktop flex flex-col items-center text-center">

        {/* Floating 3D Illustration */}
        <div
          className="mb-lg"
          style={{
            animation: 'float 6s ease-in-out infinite',
          }}
        >
          <img
            alt="404 Error 3D Illustration"
            className="w-full max-w-[400px] h-auto drop-shadow-2xl"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD0gG8FXA2H9FLmUvaoZU-wYPJfalVDkpd-RkIhpync17ShB1vjsiA-Otf7pt6WspjCdGXZJy0thw8CLQQAH1HvrcpQ00B04cKS_tHRD-HlmDLeRKr7IGHTPpYTg4-5cOH1P5lvnxU5VSp6fpjSo1HzObV4oOWA7QlHwHv_9jGGQOF0hosPn2ED2fqiDhRmBWs9dIMpmhxGLMTNmP1lhoxcQTYoIjGXaZHkVh7DFhX1mHESvRTGX1QxKZ3aF4q9HJrY5ZP2x9VH7IF5"
          />
        </div>

        {/* Typography Stack */}
        <div className="space-y-base max-w-2xl">
          <h1
            className="font-display text-[80px] font-extrabold tracking-tighter leading-none"
            style={{ color: '#0156fb' }}
          >
            404
          </h1>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Page not found
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mx-auto">
            Oops! It seems the task or workspace page you're looking for has moved or no longer exists. Let's get you back to productivity.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-xl flex flex-col sm:flex-row gap-md items-center justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="group flex items-center gap-xs px-lg py-md rounded-xl font-label-md text-label-md hover:brightness-110 active:scale-95 transition-all shadow-lg cursor-pointer"
            style={{ backgroundColor: '#0156fb', color: '#ffffff' }}
          >
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">arrow_back</span>
            Back to Dashboard
          </button>

          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-xs text-primary font-label-md text-label-md px-lg py-md rounded-xl hover:bg-secondary-container transition-colors cursor-pointer"
            style={{ color: '#004ccd' }}
          >
            <span className="material-symbols-outlined">help_outline</span>
            Contact Support
          </button>
        </div>

        {/* System Branding Anchor */}
        <div className="mt-xl opacity-50 flex items-center gap-sm">
          <div className="h-[1px] w-12 bg-outline-variant"></div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">TaskFlow SaaS Enterprise</span>
          <div className="h-[1px] w-12 bg-outline-variant"></div>
        </div>
      </main>

      {/* Background Decoration */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(0,76,205,0.05)' }}></div>
        <div className="absolute bottom-0 right-0 w-[40vw] h-[40vw] rounded-full" style={{ backgroundColor: 'rgba(48,77,185,0.05)', filter: 'blur(120px)' }}></div>

        {/* Parallax Floating Shapes */}
        <div className="parallax-shape absolute top-[20%] right-[10%] opacity-10 animate-pulse transition-transform duration-75">
          <span className="material-symbols-outlined text-[120px] text-primary" style={{ fontVariationSettings: "'wght' 100" }}>extension</span>
        </div>
        <div className="parallax-shape absolute bottom-[15%] left-[12%] opacity-10 transition-transform duration-75" style={{ animation: 'float 8s ease-in-out infinite' }}>
          <span className="material-symbols-outlined text-[80px] text-primary" style={{ fontVariationSettings: "'wght' 100" }}>search</span>
        </div>
      </div>

      {/* Float keyframe animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
};

export default NotFoundPage;
