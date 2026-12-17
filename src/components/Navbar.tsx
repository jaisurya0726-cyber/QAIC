import React, { useState, useEffect } from 'react';
import { Rocket, Atom, Database, Cpu, BarChart3, Sliders, PlayCircle, ShieldCheck, FileText, Menu, X, Orbit, Globe } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Overview', href: '#intro', icon: Rocket },
    { label: 'Workflow', href: '#workflow', icon: Orbit },
    { label: 'Datasets', href: '#datasets', icon: Database },
    { label: 'Code Workspace', href: '#workspace', icon: Cpu },
    { label: 'Parameters', href: '#parameters', icon: Sliders },
    { label: 'Trajectory', href: '#trajectory', icon: PlayCircle },
    { label: 'Classical', href: '#classical', icon: BarChart3 },
    { label: 'QUBO & Ising', href: '#qubo', icon: Atom },
    { label: 'QAOA Quantum', href: '#qaoa', icon: Atom },
    { label: 'Validation', href: '#validation', icon: ShieldCheck },
    { label: 'Comparison', href: '#comparison', icon: BarChart3 },
    { label: 'Mission Plan', href: '#mission-plan', icon: FileText }
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-indigo-800 to-cyan-600 flex items-center justify-center text-white shadow-md transition-transform duration-100"
              style={{ transform: `rotate(${scrollProgress * 3.6}deg)` }}
            >
              <Atom className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <Globe className="w-4 h-4 text-cyan-600 shrink-0" />
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">Launch Trajectory & Mission Optimisation</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1 overflow-x-auto max-w-xl xl:max-w-3xl scrollbar-none shrink-0 py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-blue-900 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-slate-500" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1 shadow-lg max-h-[80vh] overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:text-blue-900 hover:bg-slate-50 cursor-pointer"
              >
                <Icon className="w-4 h-4 text-blue-800" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      )}

      {/* Scroll Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100">
        <div
          className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 transition-all duration-150 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>
    </header>
  );
};
