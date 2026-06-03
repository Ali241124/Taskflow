import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/Logo';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    navigate(user ? '/dashboard' : '/register');
  };

  const scrollToSection = (id) => (e) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#f7f9fd] text-[#191c1f] font-sans min-h-screen overflow-x-hidden">
      {/* TopNavBar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#c3c6d8] h-16 flex items-center px-4 md:px-8 justify-between">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="text-xl font-bold" style={{ color: '#004ccd' }}>TaskFlow</span>
        </div>

        <nav className="hidden md:flex ml-16 gap-10">
          <a className="text-sm font-bold border-b-2 py-2 cursor-pointer" style={{ color: '#004ccd', borderColor: '#004ccd' }} onClick={scrollToSection('platform')}>Platform</a>
          <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors py-2 cursor-pointer" onClick={scrollToSection('features')}>Features</a>
          <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors py-2 cursor-pointer" onClick={scrollToSection('pricing')}>Pricing</a>
          <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors py-2 cursor-pointer" onClick={scrollToSection('enterprise')}>Enterprise</a>
        </nav>

        <div className="ml-auto flex items-center gap-6">
          <div className="hidden lg:flex items-center bg-[#eceef2] px-3 py-1 rounded-lg gap-1 group border border-transparent focus-within:border-[#004ccd] transition-all">
            <span className="material-symbols-outlined text-[#737687]">search</span>
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-48 focus:outline-none"
              placeholder="Search workflow..."
              type="text"
            />
          </div>
          {user ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all active:scale-95 cursor-pointer"
              style={{ backgroundColor: '#004ccd' }}
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="hidden md:block text-sm font-medium px-4 py-2 hover:bg-[#eceef2] rounded-lg transition-colors cursor-pointer"
                style={{ color: '#004ccd' }}
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all active:scale-95 cursor-pointer"
                style={{ backgroundColor: '#004ccd' }}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section id="platform" className="relative min-h-[90vh] flex items-center overflow-hidden hero-gradient py-12 md:py-0">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center w-full">
            <div className="z-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-1 bg-[#dbe1ff] text-[#00174c] px-3 py-1 rounded-full mb-6">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                <span className="text-xs font-medium uppercase tracking-wider">Trusted by 800+ Teams</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-[#191c1f]">
                Collaborate and track <br />
                <span className="italic font-bold" style={{ color: '#004ccd' }}>tasks with ease.</span>
              </h1>
              <p className="text-lg text-[#424656] mb-16 mx-auto lg:mx-0" style={{ maxWidth: '36rem' }}>
                The unified workspace for modern teams to plan projects, automate workflows, and hit milestones without the friction.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start w-full sm:w-auto">
                <button
                  onClick={handleCTA}
                  className="w-full sm:w-auto text-white px-12 py-4 rounded-xl text-sm font-bold shadow-lg hover:-translate-y-1 transition-all active:scale-95 cursor-pointer"
                  style={{ backgroundColor: '#004ccd' }}
                >
                  Get Started Free
                </button>
                <a
                  href="#features"
                  onClick={scrollToSection('features')}
                  className="w-full sm:w-auto flex items-center justify-center gap-1 bg-white border border-[#c3c6d8] px-12 py-4 rounded-xl text-sm font-semibold hover:bg-[#eceef2] transition-all active:scale-95 cursor-pointer"
                  style={{ color: '#004ccd' }}
                >
                  <span className="material-symbols-outlined">play_circle</span>
                  Learn More
                </a>
              </div>

              <div className="mt-16 flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start">
                <div className="flex -space-x-3">
                  <img alt="User 1" className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvTwYRZ6JLML0krp7oE-ce2UdJcmv5FdU_j9w1i_vPJIX6P9_0sRyZlwydzaMLA2RvFgW7jHkH54M-Did5ueQ8fyPq9LjW6aWzJD-d9SzzwvE6VrZFyQpZZ-dMUD4ViuklyI-FK-fBNJoH2MqG3Ot4twp0c1LaMauZ5ZWMRg48FPy18UX4RzgOkdr6ZSS3107qR9FbaFSAKBt_2QuXD7CHZteBDJVYe9d8dYUfY6V3BbflKgW0m-NY_GWHpIlZpXo3xfgcu6BqPkgK" />
                  <img alt="User 2" className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDC_gulrPy8_csd4TuKaM0s2xbgJDICff71xVJ7wA96n9vcqfFS2F4XnzFzcc88M_S8CSzoegK-OYgIV62Mf2cAdARjxor_KI9IqsVx9-ZJGH1303tj_eZmciHIcopCWY_An8fWeV7QUwj_7e51bJW_t2wWgH45JtGK0Q31orzINeOgnPnzWM65SYjqog7UbBHA1Q4EzHf9iRg35HMZHeDxlhbk6OAJiTJAZ8v1I0LlHWLYUz_KViTp5EWGb6TfAdosLQ932GvHRXfr" />
                  <img alt="User 3" className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjsyLQvVNoLfEyfcfdQh4GcxuVOxlht3CaSbydCbfAicItmjnZq3K3j2Toqz3jLuSOIsdSfpGi0dw9WNCLtYxXhqBC8ZGpfTaMRSEd336bsfGeYOEhycu_oDct0MUMbQQXnbGWwT-_gGUSdY5UUXpU52zYYpflAlgm8csxyx8ycWMarpLNhGkE8ArtFYPvgjsod2fAeKYz2iuWWwsaF6oHc_Gpby-5D3Oyxo860wrkBMQnz-tgEhhlYVvIMfkdiHBI9iFGBwrMlyX0" />
                </div>
                <span className="text-sm text-[#424656] font-medium">Join 92,000+ productive professionals</span>
              </div>
            </div>

            <div className="relative group w-full max-w-lg lg:max-w-none mx-auto mt-12 lg:mt-0 px-4 sm:px-0">
              <div className="absolute inset-0 bg-[#004ccd]/10 blur-[100px] rounded-full scale-125 -z-10 group-hover:bg-[#004ccd]/20 transition-all duration-700"></div>
              <div className="glass-card rounded-2xl shadow-2xl overflow-hidden border border-white/50 transform hover:rotate-1 transition-transform duration-500 max-w-full">
                <img
                  alt="Dashboard Preview"
                  className="w-full object-cover object-top max-w-full"
                  style={{ maxHeight: '380px', height: 'auto', display: 'block' }}
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDWTotJG_Sy5sTBJ0gxmJBd4LFLFlfQbHrfulhN2t1H1_bi6iiQW0U8xXXv2ze9s3Mf94Nzngv3R68ebtcdWfSWE88cXYrqg7fJn_nfwFG4nwwGQm5aXkHijGz0pjDjNvjIHkJB0gY4thExknfpSds1GCj2o1pMkqId5DC7-dXQZ36_rXmemyxGINAWlFqldZU6AtBtZLlCmoUsj6ojYLdhD6AiO9Zo9t64Z7H3shgNiw4wV6UXOL6qXKJOWBU7Oa58fJboxx_Bl6Dz"
                />
              </div>

              {/* Floating Micro-UI elements */}
              <div className="absolute -top-6 -right-6 glass-card p-4 rounded-xl shadow-xl hidden md:block border border-[#c3c6d8]/30">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-semibold text-[#191c1f]">Task Completed</span>
                </div>
              </div>
              <div className="absolute -bottom-8 -left-8 glass-card p-4 rounded-xl shadow-xl hidden md:block border border-[#c3c6d8]/30">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#004ccd]" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
                  <span className="text-xs font-semibold text-[#191c1f]">+12 Team Members</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="py-16 bg-[#f7f9fd] px-4 md:px-8">
          <div className="max-w-[1440px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-[#191c1f] mb-3">Precision engineered for efficiency</h2>
              <p className="text-[#424656] mx-auto text-base" style={{ maxWidth: '42rem' }}>Everything you need to manage complex projects without the steep learning curve.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Feature 1: Team Collaboration */}
              <div className="md:col-span-8 bg-white p-10 rounded-3xl border border-[#c3c6d8] hover:shadow-md transition-all group overflow-hidden relative">
                <div className="relative z-10 flex flex-col h-full">
                  <div className="bg-[#004ccd]/10 text-[#004ccd] p-3 rounded-xl w-fit mb-6">
                    <span className="material-symbols-outlined text-[32px]">group</span>
                  </div>
                  <h3 className="text-2xl font-semibold text-[#191c1f] mb-2">Team Collaboration</h3>
                  <p className="text-[#424656] text-base" style={{ maxWidth: '28rem' }}>Synchronize your department with real-time comments, shared file drives, and role-based permissions that ensure everyone stays in the loop.</p>

                  <div className="mt-10 flex flex-col sm:flex-row gap-6">
                    <div className="w-full sm:w-1/2 h-32 bg-[#eceef2] rounded-xl p-3">
                      <div className="w-full h-2 bg-[#c3c6d8] rounded mb-1"></div>
                      <div className="w-3/4 h-2 bg-[#c3c6d8] rounded"></div>
                    </div>
                    <div className="w-full sm:w-1/2 h-32 bg-[#004ccd]/5 rounded-xl border-dashed border border-[#004ccd]/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[#004ccd]/40">add_circle</span>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#004ccd]/5 rounded-full blur-3xl -mr-20 -mb-20"></div>
              </div>

              {/* Feature 2: Real-time Tracking */}
              <div className="md:col-span-4 p-10 rounded-3xl hover:shadow-lg transition-all flex flex-col" style={{ backgroundColor: '#304db9' }}>
                <div className="bg-white/20 p-3 rounded-xl w-fit mb-6">
                  <span className="material-symbols-outlined text-[32px] text-white">insights</span>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Real-time Tracking</h3>
                <p className="text-white/80 text-base mb-auto">Live updates on every project. See who's working on what, in real-time, with millisecond-precision tracking.</p>

                <div className="mt-16 flex items-end gap-1 h-16 w-full">
                  <div className="w-full bg-white/20 rounded-t h-[30%]"></div>
                  <div className="w-full bg-white/40 rounded-t h-[60%]"></div>
                  <div className="w-full bg-white/20 rounded-t h-[40%]"></div>
                  <div className="w-full bg-white rounded-t h-[90%]"></div>
                  <div className="w-full bg-white/60 rounded-t h-[50%]"></div>
                </div>
              </div>

              {/* Feature 3: Simplified Workflow */}
              <div className="md:col-span-4 bg-[#f2f4f8] p-10 rounded-3xl border border-[#c3c6d8] hover:shadow-md transition-all flex flex-col">
                <div className="bg-[#585f66]/10 p-3 rounded-xl w-fit mb-6">
                  <span className="material-symbols-outlined text-[32px]" style={{ color: '#585f66' }}>reorder</span>
                </div>
                <h3 className="text-2xl font-semibold text-[#191c1f] mb-2">Simplified Workflow</h3>
                <p className="text-[#424656] text-base">Drag, drop, and automate. Our intuitive Kanban and list views take the friction out of task delegation.</p>
              </div>

              {/* Feature 4: Enterprise Scalability */}
              <div className="md:col-span-8 p-10 rounded-3xl hover:shadow-xl transition-all relative overflow-hidden flex flex-col md:flex-row items-center gap-6" style={{ backgroundColor: '#0f62fe', color: '#ffffff' }}>
                <div className="w-full md:w-1/2 pr-0 md:pr-6">
                  <h3 className="text-2xl font-semibold text-white mb-2">Enterprise Scalability</h3>
                  <p className="text-white/90 text-base">Built for scale. Whether you're a team of 2 or 5,000, TaskFlow handles thousands of concurrent tasks with zero latency.</p>
                </div>
                <div className="w-full md:w-1/2 flex justify-center mt-6 md:mt-0">
                  <img
                    alt="Analytics View"
                    className="rounded-xl shadow-lg border border-white/20 rotate-3 transform hover:rotate-0 transition-transform duration-500 object-cover object-top w-full max-w-[260px] md:max-w-none"
                    style={{ maxHeight: '200px', height: 'auto', display: 'block' }}
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7wc9omOmji0JBIPaRaTeN8LMWGNXzR3wPl03uxZChruRMiDKvytDgWlbNZ-P_AcLS3hgQ4QCO_OUsNpEivM2YFUQ1fJk1pAuvXAXfOD7VWi_Z49p0-0YSS0ACpb2rvtt50O8Ccx0bZkkCRbVfYyhfSSHGfDJ2h0zr3-jua-feVcRDZ6ghRTQW7QXOKFc-fYxPt32gKyuqiwCz-xy9Mot8C0fQ_Mq-ol6OtOkw-64v87kVZkGxGw-f5AHNDBsymEuWxDYxBDtiUyoA"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Section */}
        <section className="py-16 border-y border-[#c3c6d8] bg-white overflow-hidden px-4 md:px-8">
          <div className="max-w-[1440px] mx-auto">
            <p className="text-center text-xs font-medium text-[#737687] uppercase tracking-[0.2em] mb-16">Powering Innovation at</p>
            <div className="flex flex-wrap justify-center items-center gap-12 grayscale opacity-50">
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">STELLAR</span>
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">AETHER</span>
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">NEXUS</span>
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">QUANTUM</span>
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">ORBIT</span>
              <span className="text-xl font-bold text-[#191c1f]/60 hover:text-[#004ccd] transition-colors cursor-default">VORTEX</span>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="pricing" className="py-16 px-4 md:px-8">
          <div className="max-w-[1440px] mx-auto">
            <div className="rounded-[40px] p-16 relative overflow-hidden text-center" style={{ backgroundColor: '#004ccd' }}>
              {/* Background shapes */}
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute -top-20 -left-20 w-80 h-80 bg-white rounded-full blur-[100px]"></div>
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white rounded-full blur-[100px]"></div>
              </div>
              <div className="relative z-10 text-white">
                <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">Ready to TaskFlow your workflow?</h2>
                <p className="text-white/80 text-lg mb-16 mx-auto" style={{ maxWidth: '42rem' }}>
                  Join thousands of teams who have unlocked their peak productivity. Get started for free, no credit card required.
                </p>
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <button
                    onClick={handleCTA}
                    className="bg-white px-12 py-4 rounded-xl text-sm font-semibold hover:bg-[#eceef2] transition-all active:scale-95 shadow-xl cursor-pointer"
                    style={{ color: '#004ccd' }}
                  >
                    Create Your Workspace
                  </button>
                  <button
                    onClick={() => navigate('/login')}
                    className="bg-transparent text-white border border-white/30 px-12 py-4 rounded-xl text-sm font-medium hover:bg-white/10 transition-all active:scale-95 cursor-pointer"
                  >
                    Talk to Sales
                  </button>
                </div>
                <p className="mt-6 text-white/60 text-sm">New standard features of the existing system. Free plan is free forever.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="enterprise" className="bg-white border-t border-[#c3c6d8] pt-16 pb-6 px-4 md:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          <div className="col-span-1 sm:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Logo />
              <span className="text-xl font-bold" style={{ color: '#004ccd' }}>TaskFlow</span>
            </div>
            <p className="text-sm text-[#424656] mb-6 leading-relaxed">
              Empowering teams to reach their full potential through thoughtful, collaborative task management.
            </p>
            <div className="flex gap-6">
              <a className="text-[#424656] hover:text-[#004ccd] transition-colors" href="#"><span className="material-symbols-outlined">globe</span></a>
              <a className="text-[#424656] hover:text-[#004ccd] transition-colors" href="#"><span className="material-symbols-outlined">share</span></a>
              <a className="text-[#424656] hover:text-[#004ccd] transition-colors" href="#"><span className="material-symbols-outlined">mail</span></a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#191c1f] mb-6">Product</h4>
            <div className="flex flex-col gap-3">
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors cursor-pointer" onClick={scrollToSection('platform')}>Platform</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Integrations</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Enterprise</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors cursor-pointer" onClick={scrollToSection('pricing')}>Pricing</a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#191c1f] mb-6">Resources</h4>
            <div className="flex flex-col gap-3">
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Documentation</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">API Reference</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Guides</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Blog</a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#191c1f] mb-6">Company</h4>
            <div className="flex flex-col gap-3">
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">About Us</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Careers</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Security</a>
              <a className="text-sm text-[#424656] hover:text-[#004ccd] transition-colors" href="#">Terms</a>
            </div>
          </div>

          <div className="col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-1">
            <h4 className="text-sm font-bold text-[#191c1f] mb-6">Subscribe</h4>
            <div className="flex gap-1">
              <input
                className="bg-[#eceef2] border border-[#c3c6d8] rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:border-[#004ccd]"
                placeholder="Email address"
                type="email"
              />
              <button className="text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all cursor-pointer" style={{ backgroundColor: '#004ccd' }}>
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto mt-16 pt-6 border-t border-[#c3c6d8] flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm text-[#737687]">© 2026 TaskFlow Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <a className="text-sm text-[#737687] hover:text-[#004ccd] transition-colors" href="#">Privacy Policy</a>
            <a className="text-sm text-[#737687] hover:text-[#004ccd] transition-colors" href="#">Cookies</a>
            <a className="text-sm text-[#737687] hover:text-[#004ccd] transition-colors" href="#">Trust Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
