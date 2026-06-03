import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import TaskModal from './TaskModal';
import Logo from './Logo';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchVal, setSearchVal] = useState('');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/tasks?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Teams', path: '/teams', icon: 'group' },
    { name: 'Tasks', path: '/tasks', icon: 'assignment' },
    { name: 'Profile', path: '/profile', icon: 'person' },
  ];

  return (
    <div class="min-h-screen bg-background text-on-surface flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header class="md:hidden flex items-center justify-between bg-surface-container-lowest px-margin-mobile py-sm border-b border-outline-variant w-full sticky top-0 z-50">
        <div class="flex items-center gap-sm">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center text-on-primary font-bold">
            <Logo />
          </div>
          <span class="font-headline-sm text-headline-sm font-extrabold text-primary">TaskFlow</span>
        </div>
        <div class="flex items-center gap-sm">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            class="text-on-surface p-xs rounded-lg hover:bg-surface-container transition-colors"
          >
            <span class="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </header>

      {/* Sidebar for Desktop / Mobile Drawer */}
      <aside class={`
        fixed inset-y-0 left-0 z-40 w-[280px] bg-surface-container-low dark:bg-surface-container flex flex-col py-lg px-md gap-base border-r border-outline-variant shadow-sm transition-transform duration-300 md:translate-x-0 md:sticky md:h-screen
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Logo & Info */}
        <div class="flex items-center gap-sm mb-lg px-xs">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center text-on-primary">
            <Logo className="w-10 h-10" />
          </div>
          <div>
            <h2 class="font-headline-md text-headline-md font-extrabold text-primary">TaskFlow</h2>
            <p class="font-label-sm text-label-sm text-on-surface-variant">Enterprise Plan</p>
          </div>
        </div>

        {/* Create Task Action */}
        <button 
          onClick={() => {
            setIsTaskModalOpen(true);
            setIsMobileMenuOpen(false);
          }}
          class="mb-md w-full bg-primary text-on-primary py-base px-md rounded-lg font-label-md text-label-md flex items-center justify-center gap-xs hover:brightness-110 shadow-md active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <span class="material-symbols-outlined">add</span>
          <span>Create Task</span>
        </button>

        {/* Nav Links */}
        <nav class="flex-1 flex flex-col gap-xs">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                class={`flex items-center gap-sm px-md py-sm rounded-lg transition-all cursor-pointer ${
                  isActive 
                    ? 'text-primary bg-secondary-container rounded-lg font-semibold' 
                    : 'text-on-surface-variant hover:bg-surface-container-highest'
                }`}
              >
                <span class="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>{item.icon}</span>
                <span class="font-label-md text-label-md">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom User / Logout Section */}
        <div class="mt-auto pt-md border-t border-outline-variant flex flex-col gap-sm">
          {user && (
            <div class="flex items-center gap-sm px-md py-xs mb-xs">
              <div class="w-8 h-8 rounded-full bg-primary-container text-primary font-bold flex items-center justify-center text-label-md">
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-label-md text-label-md text-on-surface truncate">{user.name}</p>
                <p class="text-[11px] text-on-surface-variant truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button 
            onClick={() => {
              logout();
              navigate('/login');
            }}
            class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-highest transition-all rounded-lg cursor-pointer w-full text-left"
          >
            <span class="material-symbols-outlined">logout</span>
            <span class="font-label-md text-label-md">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <div class="flex-1 flex flex-col min-w-0">
        {/* Desktop Topbar */}
        <header class="hidden md:flex h-16 bg-surface-container-lowest justify-between items-center px-margin-desktop border-b border-outline-variant sticky top-0 z-30">
          <div class="flex items-center gap-md">
            <span class="font-headline-sm text-headline-sm font-bold text-primary">TaskFlow Workspace</span>
          </div>
          <div class="flex items-center gap-md">
            <form onSubmit={handleSearchSubmit} class="flex items-center gap-xs px-sm py-xs bg-surface-container rounded-full border border-transparent focus-within:border-outline-variant transition-all">
              <span class="material-symbols-outlined text-on-surface-variant text-[20px]">search</span>
              <input 
                type="text" 
                placeholder="Quick search..." 
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                class="bg-transparent border-none focus:outline-none text-[13px] w-48"
              />
            </form>
            <button onClick={() => navigate('/notifications')} class="material-symbols-outlined text-on-surface-variant cursor-pointer p-xs rounded-full hover:bg-surface-container transition-colors">notifications</button>
            <button onClick={() => navigate('/settings')} class="material-symbols-outlined text-on-surface-variant cursor-pointer p-xs rounded-full hover:bg-surface-container transition-colors">settings</button>
            
            {user && (
              <div 
                onClick={() => navigate('/profile')}
                class="w-8 h-8 rounded-full bg-primary-container text-primary font-bold flex items-center justify-center text-label-sm border border-outline-variant cursor-pointer hover:brightness-95 transition-all"
              >
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main class="flex-1 p-margin-mobile md:p-margin-desktop min-h-screen">
          {children}
        </main>
      </div>

      {/* Global Task Creation Modal */}
      {isTaskModalOpen && (
        <TaskModal 
          isOpen={isTaskModalOpen} 
          onClose={() => setIsTaskModalOpen(false)} 
          onTaskCreated={() => {
            // Trigger refresh events where needed
            window.dispatchEvent(new CustomEvent('task-created'));
          }}
        />
      )}
    </div>
  );
};

export default Layout;
