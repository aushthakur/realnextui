import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import {
  Home,
  Users,
  MessageSquare,
  Building2,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  BarChart3,
  UserPlus,
  CreditCard,
  ShoppingBag,
  Zap,
  LayoutGrid,
  Megaphone,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  Bell,
  HelpCircle,
  Settings2,
  Terminal,
  User,
  ExternalLink,
  Sparkles
} from 'lucide-react';

import { USER_NAVIGATION, ADMIN_NAVIGATION } from '../utils/navigationConfig';
import { normalizeEnabledFeatures, isFeatureEnabled, getRequiredFeatureForNavItem, getRequiredFeatureForPath, getMenuIdForPath } from '../utils/entitlements';
import AdvancedFiltersBar from './wa-marketing/AdvancedFiltersBar';
import ClientSelector from './admin/ClientSelector';
import AdminTabs from './admin/AdminTabs';


export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({});
  const { user, loading, router } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [waCredCheckStatus, setWaCredCheckStatus] = useState('idle');
  const [waCredMessage, setWaCredMessage] = useState('');
  const isSuperAdmin = !!(user?.is_super_admin || user?.role === 'super_admin');
  const isWaMarketingRoute = !!router?.pathname?.startsWith('/wa-marketing');
  const isWaSettingsRoute = router?.pathname === '/wa-marketing/settings';
  const shouldBlockWaContent = isWaMarketingRoute && !isSuperAdmin && waCredCheckStatus === 'missing' && !isWaSettingsRoute;

  // Authentication Guard
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user || !router?.pathname) return;

    if (!isWaMarketingRoute || isSuperAdmin) {
      setWaCredCheckStatus('ready');
      setWaCredMessage('');
      return;
    }

    let cancelled = false;
    const checkWaCredentials = async () => {
      setWaCredCheckStatus('loading');
      try {
        const response = await api.get('/api/wfb-settings/whatsapp');
        const settings = response?.data?.data || {};
        const hasWaCredentials = !!(settings.wa_email && settings.wa_password);

        if (cancelled) return;
        if (hasWaCredentials) {
          setWaCredCheckStatus('ready');
          setWaCredMessage('');
          return;
        }

        setWaCredCheckStatus('missing');
        setWaCredMessage('Configure WhatsApp email and password in WA Marketing Settings to use this module.');

        if (!isWaSettingsRoute) {
          router.replace(
            {
              pathname: '/wa-marketing/settings',
              query: {
                setup: 'wa',
                returnTo: router.asPath || '/wa-marketing/settings'
              }
            },
            undefined,
            { shallow: true }
          );
        }
      } catch (error) {
        if (cancelled) return;
        setWaCredCheckStatus('error');
        setWaCredMessage('Could not verify WhatsApp credentials. Please refresh or open WA Settings.');
      }
    };

    checkWaCredentials();
    return () => {
      cancelled = true;
    };
  }, [loading, user, router, router?.pathname, router?.asPath, isWaMarketingRoute, isWaSettingsRoute, isSuperAdmin]);

  const userRole = user?.client_role || user?.context?.clientRole || 'user';
  const clientSettings = user?.context?.client?.settings || user?.client?.settings || {};
  const userSettings = user?.context?.settings || {};
  const menuAccess = {
    ...(clientSettings.menu_access || {}),
    ...(userSettings.menu_access || {})
  };
  const enabledFeatures = normalizeEnabledFeatures(
    user?.context?.subscription?.features || user?.subscription?.features || [],
    clientSettings.features || {}
  );

  let navigation = [];
  if (user?.is_super_admin) {
    navigation = ADMIN_NAVIGATION;
  } else if (user?.context?.partner) {
    navigation = [];
  } else {
    const processNavigation = (items) => (
      items.reduce((acc, item) => {
        if (item.id === 'team' && (userRole !== 'admin' && userRole !== 'manager')) return acc;

        const requiredFeature = getRequiredFeatureForNavItem(item.id);
        const featureLocked = requiredFeature ? !isFeatureEnabled(requiredFeature, enabledFeatures) : false;
        const menuLocked = menuAccess[item.id] === false;
        if (featureLocked || menuLocked) return acc;

        const newItem = { ...item };

        if (item.children?.length) {
          newItem.children = processNavigation(item.children);
          if (!newItem.href && (!newItem.children || newItem.children.length === 0)) {
            return acc;
          }
        }

        acc.push(newItem);
        return acc;
      }, [])
    );

    navigation = processNavigation(USER_NAVIGATION);
  }

  const routeFeature = getRequiredFeatureForPath(router?.pathname || '');
  const routeMenuId = getMenuIdForPath(router?.pathname || '');
  const routeFeatureLocked = !isSuperAdmin && !!routeFeature && !isFeatureEnabled(routeFeature, enabledFeatures);
  const routeMenuLocked = !isSuperAdmin && !!routeMenuId && menuAccess[routeMenuId] === false;
  const routeLocked = routeFeatureLocked || routeMenuLocked;
  const routeLockReason = routeMenuLocked
    ? 'This module is disabled by super admin for your client.'
    : routeFeatureLocked
      ? 'Your current subscription plan does not include this module.'
      : '';
  const shouldBlockFeatureContent = routeLocked && !router?.pathname?.startsWith('/billing') && !router?.pathname?.startsWith('/payments');

  // Optimize: Defer avatar rendering to allow primary UI to mount first
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     setShowAvatar(true);
  //   }, 2000); // 2 second delay
  //   return () => clearTimeout(timer);
  // }, []);

  // Auto-expand menus that have an active child
  useEffect(() => {
    if (!router || !router.pathname) return;

    const newExpanded = { ...expandedMenus };
    let changed = false;
    navigation.forEach(item => {
      if (item.children?.some(child => router.pathname === child.href)) {
        if (!newExpanded[item.id]) {
          newExpanded[item.id] = true;
          changed = true;
        }
      }
    });
    if (changed) {
      setExpandedMenus(newExpanded);
    }
  }, [router?.pathname]);

  // Handle screen resize to auto-collapse on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(false); // Mobile handles visibility via sidebarOpen
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const toggleMenu = (id) => {
    setExpandedMenus(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const NavItem = ({ item, isCollapsed, isSubItem = false }) => {
    const isActive = router?.pathname === item.href;
    const isChildActive = item.children?.some(child => router?.pathname === child.href);
    const isExpanded = expandedMenus[item.id];

    if (item.children && !isCollapsed) {
      return (
        <div className="space-y-0.5">
          <button
            onClick={() => toggleMenu(item.id)}
            className={`
              w-full group flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-none transition-all duration-150 ease-in-out
              ${isChildActive
                ? 'bg-slate-200/50 text-primary border-l-2 border-primary'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-l-2 border-transparent'
              }
            `}
          >
            <div className="flex items-center">
              <item.icon
                className={`
                  h-4 w-4 flex-shrink-0 mr-3
                  ${isChildActive ? 'text-primary' : 'text-slate-500 group-hover:text-slate-700'}
                `}
              />
              <span className="truncate">{item.label}</span>
            </div>
            {isExpanded ? (
              <ChevronUp className="h-3 w-3 text-slate-400" />
            ) : (
              <ChevronDown className="h-3 w-3 text-slate-400" />
            )}
          </button>

          {isExpanded && (
            <div className="pl-9 space-y-0.5">
              {item.children.map((child) => (
                <NavItem key={child.id} item={child} isCollapsed={false} isSubItem={true} />
              ))}
            </div>
          )}
        </div>
      );
    }

    const effectiveHref = item.href || (item.children && item.children.length > 0 ? item.children[0].href : null);

    if (!effectiveHref) {
      return (
        <div
          className={`
            group flex items-center px-3 py-2 text-xs font-semibold rounded-none transition-all duration-150 ease-in-out
            ${isActive || isChildActive
              ? 'bg-slate-200/50 text-primary border-l-2 border-primary'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-l-2 border-transparent'
            }
            ${isCollapsed ? 'justify-center border-l-0' : ''}
            ${isSubItem ? 'font-medium pl-10' : ''}
          `}
          title={isCollapsed ? item.label : ''}
        >
          <item.icon
            className={`
              h-4 w-4 flex-shrink-0
              ${isActive || isChildActive ? 'text-primary' : 'text-slate-500 group-hover:text-slate-700'}
              ${isCollapsed ? '' : 'mr-3'}
            `}
          />
          {!isCollapsed && (
            <span className="truncate flex items-center">{item.label}</span>
          )}
        </div>
      );
    }

    return (
      <Link
        href={effectiveHref}
        className={`
          group flex items-center px-3 py-2 text-xs font-semibold rounded-none transition-all duration-150 ease-in-out
          ${isActive || isChildActive
            ? 'bg-slate-200/50 text-primary border-l-2 border-primary'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-l-2 border-transparent'
          }
          ${isCollapsed ? 'justify-center border-l-0' : ''}
          ${isSubItem ? 'font-medium pl-10' : ''}
        `}
        title={isCollapsed ? item.label : ''}
      >
        <item.icon
          className={`
            h-4 w-4 flex-shrink-0
            ${isActive || isChildActive ? 'text-primary' : 'text-slate-500 group-hover:text-slate-700'}
            ${isCollapsed ? '' : 'mr-3'}
          `}
        />
        {!isCollapsed && (
          <span className="truncate">{item.label}</span>
        )}
      </Link>
    );
  };

  // Prevent UI flashing while auth check is in progress
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
          <p className="text-primary font-medium tracking-normal text-[10px] animate-pulse">Authenticating...</p>
        </div>
      </div>
    );
  }

  // If unauthenticated, let route guard redirect without infinite loader
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary-foreground">
      {/* Mobile Sidebar Overlay */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div
          className="fixed inset-0 bg-black/40 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-white">
            <Link href="/" className="flex items-center">
              <img src="/navbar-logo.png" alt="RealNext" className="h-12 w-auto object-contain invert brightness-0" />
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-sm focus:outline-none hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5 text-slate-600" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-4 pb-4 overflow-y-auto">
            <nav className="px-0 space-y-0.5">
              {navigation.map((item) => (
                <NavItem key={item.id} item={item} isCollapsed={false} />
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div
        className={`
          hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col border-r border-slate-200 bg-slate-50 transition-all duration-300 ease-in-out z-30 pt-14
          ${isCollapsed ? 'w-16' : 'w-60'}
        `}
      >
        {/* Navigation List */}
        <div className="flex-1 flex flex-col overflow-y-auto pt-4 pb-2">
          <nav className="flex-1 px-0 space-y-0.5">
            {navigation.map((item) => (
              <NavItem key={item.id} item={item} isCollapsed={isCollapsed} />
            ))}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="flex-shrink-0 p-2 border-t border-slate-200 bg-slate-50">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center justify-center p-2 rounded-sm text-slate-600 hover:bg-slate-200 transition-colors mb-1"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <div className="flex items-center justify-start w-full px-2">
                <ChevronLeft className="h-4 w-4 mr-2" />
                <span className="text-xs font-semibold">Collapse</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex flex-col flex-1 bg-white transition-all duration-300 ease-in-out ${isCollapsed ? 'lg:pl-16' : 'lg:pl-60'}`}>
        {/* Topbar */}
        <div className="fixed top-0 left-0 right-0 z-[60] flex h-14 bg-[#0078d4] text-white">
          <div
            className={`flex-shrink-0 flex items-center h-full px-4 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-60'}`}
          >
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden mr-4 p-1 hover:bg-blue-600 rounded-sm transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center group ml-1">
              <img src="/navbar-logo.png" alt="RealNext" className="h-12 w-auto object-contain transition-transform group-hover:scale-105" />
            </Link>
          </div>

          <div className="flex-1 flex justify-between items-center px-4">
            <div className="flex-1 flex justify-center max-w-2xl px-4">
              <div className="w-full relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/70" />
                <input
                  type="text"
                  placeholder="Search resources, services, and docs (G+/)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/10 hover:bg-white/20 border-transparent focus:bg-white focus:text-slate-900 placeholder:text-white/70 focus:placeholder:text-slate-400 rounded-sm py-1.5 pl-10 pr-4 text-sm transition-all focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center space-x-1 sm:space-x-3">
              <button className="p-2 hover:bg-white/10 rounded-sm hidden sm:block" title="Copilot">
                <Sparkles className="h-4 w-4" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-sm hidden sm:block" title="Terminal">
                <Terminal className="h-4 w-4" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-sm relative" title="Notifications">
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0078d4]" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-sm" title="Settings">
                <Settings2 className="h-4 w-4" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-sm hidden sm:block" title="Help">
                <HelpCircle className="h-4 w-4" />
              </button>

              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-3 px-2 py-1 hover:bg-white/10 rounded-sm transition-all ml-2"
                >
                  <div className="flex flex-col items-end hidden md:block">
                    <span className="text-xs font-semibold leading-none">{user?.email}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center text-white border border-white/30 overflow-hidden relative">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#0078d4] rounded-full" />
                  </div>
                </button>

                {/* Profile Dropdown */}
                {profileMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-sm shadow-xl border border-slate-200 z-50 text-slate-700 overflow-hidden animate-in fade-in slide-in-from-top-2">
                      <div className="p-4 bg-slate-50 border-b border-slate-200">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-white shadow-sm font-bold text-lg">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-bold text-slate-900 truncate">{user?.name}</span>
                            <span className="text-xs text-slate-500 truncate">{user?.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="p-1">
                        <button className="w-full flex items-center px-4 py-2.5 text-xs font-semibold hover:bg-slate-100 transition-colors gap-3">
                          <User className="h-4 w-4 text-slate-400" />
                          My account
                        </button>
                        <button className="w-full flex items-center px-4 py-2.5 text-xs font-semibold hover:bg-slate-100 transition-colors gap-3">
                          <Settings className="h-4 w-4 text-slate-400" />
                          Profile settings
                        </button>
                        <button className="w-full flex items-center px-4 py-2.5 text-xs font-semibold hover:bg-slate-100 transition-colors gap-3">
                          <ExternalLink className="h-4 w-4 text-slate-400" />
                          Privacy & cookies
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors gap-3"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 pt-14">
          <div className="mx-auto animate-fade-in max-w-[1600px]">
            {isSuperAdmin && <AdminTabs currentPath={router.pathname} />}

            <div className="px-4 sm:px-6 md:px-8 py-8">
              <AdvancedFiltersBar router={router} />
              {isWaMarketingRoute && !isSuperAdmin && waCredCheckStatus === 'missing' && (
                <div className="mb-6 rounded-sm border border-amber-200 bg-amber-50 p-4 shadow-sm">
                  <p className="text-sm text-amber-700 font-semibold">{waCredMessage}</p>
                  {shouldBlockWaContent && (
                    <p className="text-xs text-amber-600/80 mt-1 font-bold">Redirecting you to WA Settings.</p>
                  )}
                </div>
              )}
              {isWaMarketingRoute && !isSuperAdmin && waCredCheckStatus === 'error' && (
                <div className="mb-6 rounded-sm border border-red-200 bg-red-50 p-4 shadow-sm">
                  <p className="text-sm text-red-700 font-semibold">{waCredMessage}</p>
                </div>
              )}
              {(shouldBlockWaContent || shouldBlockFeatureContent) ? (
                <div className="rounded-sm border border-slate-200 bg-white p-12 text-center max-w-2xl mx-auto my-12 shadow-md">
                  <div className="w-20 h-20 bg-slate-50 flex items-center justify-center mx-auto mb-8 border border-slate-200 shadow-sm rounded-sm">
                    <Settings className="h-10 w-10 text-slate-400 animate-spin-slow" />
                  </div>
                  {shouldBlockWaContent ? (
                    <p className="text-xl text-slate-900 font-bold tracking-tight">Access restricted</p>
                  ) : (
                    <div>
                      <p className="text-xl text-slate-900 font-bold tracking-tight">Module locked</p>
                      <p className="text-sm text-slate-500 font-semibold mt-3 max-w-sm mx-auto">{routeLockReason}</p>
                      <Link href="/billing" className="inline-flex mt-8 px-8 h-10 items-center justify-center rounded-sm text-sm font-bold bg-[#0078d4] text-white hover:bg-blue-600 shadow-md transition-all active:scale-95">
                        Upgrade plan
                      </Link>
                    </div>
                  )}
                </div>
              ) : children}
            </div>
          </div>
        </main>
      </div>

    </div>
  );
}

