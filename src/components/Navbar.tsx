import React, { useState, useEffect } from 'react';
import { Rocket, Atom, Database, Cpu, BarChart3, Sliders, PlayCircle, ShieldCheck, FileText, Menu, X, Orbit, Globe } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [rotate3D, setRotate3D] = useState({ rotX: 0, rotY: 0, rotZ: 0 });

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLogoModalOpen(false);
      }
    };
    if (logoModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [logoModalOpen]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Full 360-degree mapping based on cursor position relative to logo bounds
    const rotY = (x / rect.width) * 360 - 180;
    const rotX = -((y / rect.height) * 360 - 180);
    const rotZ = ((x - rect.width / 2) * (y - rect.height / 2) / (rect.width * rect.height)) * 360;

    setRotate3D({ rotX, rotY, rotZ });
  };

  const handleMouseLeave = () => {
    setRotate3D({ rotX: 0, rotY: 0, rotZ: 0 });
  };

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
          <div 
            onClick={() => setLogoModalOpen(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.touches[0].clientX - rect.left;
                const y = e.touches[0].clientY - rect.top;
                const rotY = (x / rect.width) * 360 - 180;
                const rotX = -((y / rect.height) * 360 - 180);
                setRotate3D({ rotX, rotY, rotZ: 0 });
              }
            }}
            onTouchEnd={() => setRotate3D({ rotX: 0, rotY: 0, rotZ: 0 })}
            className="flex items-center space-x-3 cursor-pointer group select-none"
            style={{ perspective: '800px' }}
            title="Click to enlarge logo"
          >
            <div 
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-indigo-800 to-cyan-600 flex items-center justify-center text-white shadow-xl transition-transform duration-75 ease-out"
              style={{
                transform: `perspective(600px) rotateX(${rotate3D.rotX}deg) rotateY(${rotate3D.rotY}deg) rotateZ(${rotate3D.rotZ}deg) rotate(${scrollProgress * 3.6}deg)`,
                transformStyle: 'preserve-3d',
                boxShadow: '0 15px 30px -5px rgba(30, 58, 138, 0.5), 0 10px 15px -6px rgba(6, 182, 212, 0.4)'
              }}
            >
              <Atom className="w-6 h-6 filter drop-shadow-lg" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <Globe className="w-4 h-4 text-cyan-600 shrink-0" />
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight group-hover:text-blue-900 transition-colors">Launch Trajectory & Mission Optimisation</span>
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

      {/* Logo Enlargement Lightbox Modal */}
      {logoModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center min-h-screen p-4 overflow-y-auto transition-all duration-300 animate-fadeIn"
          onClick={() => setLogoModalOpen(false)}
        >
          <div 
            className="relative mx-auto my-auto bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full flex flex-col items-center space-y-6 transform transition-all duration-300 scale-100 border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLogoModalOpen(false)}
              className="absolute top-4 right-4 p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shadow-sm"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-blue-900 via-indigo-800 to-cyan-600 flex items-center justify-center text-white shadow-xl animate-[spin_12s_linear_infinite]">
              <Atom className="w-16 h-16" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Mission Logo</h3>
              <p className="text-xs text-slate-500 font-mono">Launch Trajectory & Mission Optimisation System</p>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center leading-relaxed">
              Quantum-classical hybrid optimization engine combining QUBO formulations and QAOA algorithms for aerospace mission planning.
            </div>

            <button
              onClick={() => setLogoModalOpen(false)}
              className="w-full py-3 rounded-xl bg-blue-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-blue-800 transition-colors cursor-pointer shadow-md"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
