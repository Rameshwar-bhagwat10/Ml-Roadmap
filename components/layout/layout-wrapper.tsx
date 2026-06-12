'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOutAction } from '@/app/auth/actions';
import { PopupNotificationModal } from '@/components/notifications/popup-notification-modal';
import { useToast } from '@/components/ui/toast';

interface NavItem {
  label: string;
  href: string;
  icon: 'dashboard' | 'roadmap' | 'progress' | 'users' | 'settings' | 'notifications';
}

interface NavSection {
  section: string;
  items: NavItem[];
}

interface LayoutWrapperProps {
  user: {
    name: string;
    email: string;
  } | null;
  isAdmin: boolean;
  children: React.ReactNode;
}

function getIcon(name: string, color = 'currentColor') {
  switch (name) {
    case 'dashboard':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      );
    case 'roadmap':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
          <line x1="9" y1="3" x2="9" y2="18" />
          <line x1="15" y1="6" x2="15" y2="21" />
        </svg>
      );
    case 'progress':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'users':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'notifications':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

export function LayoutWrapper({ user, isAdmin, children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const toast = useToast();

  // Search suggestions states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Notification states
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [selectedNotificationForModal, setSelectedNotificationForModal] = useState<any>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Handle client-side initialization
  useEffect(() => {
    setIsClient(true);
    const savedState = localStorage.getItem('sidebar-collapsed');
    if (savedState) {
      setIsCollapsed(savedState === 'true');
    }
  }, []);

  // Handle toast notifications after client is initialized and hydrated
  useEffect(() => {
    if (!isClient) return;

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      console.log('LayoutWrapper useEffect - pathname:', window.location.pathname, 'search:', window.location.search);
      if (params.get('login') === 'success') {
        console.log('LayoutWrapper useEffect - login success detected, triggering success toast');
        toast.success('Signed in successfully. Welcome back!', 'Welcome');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [isClient, toast]);

  // Fetch notifications dynamically on mount and route changes
  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 30 seconds for live updates
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user, pathname]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        // Calculate unread count (exclude sender logs if needed, but since it is per-user database row, simple count works)
        const unread = data.filter((n: any) => !n.is_read).length;
        setNotifications(data);
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  };

  // Close dropdowns on outside clicks
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotificationPopup(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Highlight matching keyword text inside suggestions
  const highlightMatch = (text: string, query: string) => {
    if (!query) return <span>{text}</span>;
    // Escape special regex characters in search query to prevent crashes
    const escapedQuery = query.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-indigo-100 text-indigo-900 rounded px-0.5 font-bold">{part}</mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  // Handle keyword searching with auto suggestions
  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setFocusedIndex(-1);
    
    if (value.trim().length >= 2) {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
          setShowSearchDropdown(true);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  };

  // Handle keyboard selections in suggestions dropdown
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSearchDropdown || searchResults.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      if (focusedIndex >= 0 && focusedIndex < searchResults.length) {
        e.preventDefault();
        const target = searchResults[focusedIndex];
        setSearchQuery('');
        setShowSearchDropdown(false);
        setFocusedIndex(-1);
        setShowMobileSearch(false);
        router.push(target.url);
      }
    } else if (e.key === 'Escape') {
      setShowSearchDropdown(false);
      setFocusedIndex(-1);
    }
  };

  // Mark specific notification as read in Supabase
  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read_single', id })
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error marking read:', err);
    }
  };

  // Mark all notifications as read in Supabase
  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read_all' })
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking all read:', err);
    }
  };

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar-collapsed', String(newState));
    }
  };

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const memberNavItems: NavSection[] = [
    {
      section: 'Mail & Workspace',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
        { label: 'Roadmap', href: '/roadmap', icon: 'roadmap' },
        { label: 'Notifications', href: '/notifications', icon: 'notifications' },
      ],
    },
    {
      section: 'Progress Tracking',
      items: [
        { label: 'My Progress', href: '/progress', icon: 'progress' },
      ],
    },
  ];

  const adminNavItems: NavSection[] = [
    {
      section: 'Control Center',
      items: [
        { label: 'Overview', href: '/admin/dashboard', icon: 'dashboard' },
        { label: 'Users Management', href: '/admin/users', icon: 'users' },
        { label: 'Notifications', href: '/admin/notifications', icon: 'notifications' },
      ],
    },
    {
      section: 'Platform Views',
      items: [
        { label: 'View Roadmap', href: '/roadmap', icon: 'roadmap' },
        { label: 'View Progress', href: '/progress', icon: 'progress' },
      ],
    },
  ];

  const navSections = isAdmin ? adminNavItems : memberNavItems;
  const displayName = user?.name || user?.email || (isAdmin ? 'Admin User' : 'Cohort User');
  const userInitials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  // Width variables
  const sidebarWidth = isCollapsed ? '78px' : '260px';

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[200] md:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar Sidebar - Styled in premium dark charcoal theme */}
      <aside
        style={{
          width: sidebarWidth,
          transform: isClient && typeof window !== 'undefined' && window.innerWidth < 768
            ? isMobileOpen ? 'translateX(0)' : 'translateX(-100%)'
            : 'none',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="fixed top-0 bottom-0 left-0 bg-[#18181b] border-r border-[#27272a] flex flex-col z-[250] md:z-[150] h-screen"
      >
        {/* Sidebar Toggle Handle (Desktop only) */}
        <button
          onClick={toggleSidebar}
          style={{
            position: 'absolute',
            right: '-14px',
            top: '36px',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            background: '#27272a',
            border: '1.5px solid #3f3f46',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1)',
            zIndex: 160,
            color: '#ffffff',
          }}
          className="hidden md:flex hover:bg-[#3f3f46] hover:border-[#52525b] transition-all"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s ease',
            }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Top Header Area (Logo Section) */}
        <div className="p-5 flex flex-col border-b border-[#27272a]" style={{ height: '78px', justifyContent: 'center' }}>

          {/* Logo container */}
          <div className="flex items-center gap-3">
            {/* Proper Logo - matches visual layout of image (White Box logo with charcoal icon) */}
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              }}
              className="hover:scale-105 transition-transform duration-200"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>

            {/* Brand title (hides when collapsed) */}
            {!isCollapsed && (
              <div className="flex flex-col leading-tight animate-sidebar-fade">
                <span style={{ fontWeight: 800, fontSize: '0.98rem', color: '#ffffff', letterSpacing: '-0.025em' }}>
                  {isAdmin ? 'Admin Center' : 'DevRoadmap'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              {/* Category Header */}
              {!isCollapsed && (
                <div className="px-3 text-[0.68rem] font-bold tracking-wider text-[#71717a] uppercase animate-sidebar-fade">
                  {section.section}
                </div>
              )}

              <ul className="space-y-1">
                {section.items.map((item, itemIdx) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <li key={itemIdx}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                          isActive
                            ? 'bg-[#27272a] text-white font-semibold shadow-sm'
                            : 'text-[#a1a1aa] hover:bg-[#27272a]/40 hover:text-white'
                        } ${isCollapsed ? 'justify-center sidebar-tooltip' : ''}`}
                        data-tooltip={isCollapsed ? item.label : undefined}
                      >
                        <span className={`flex-shrink-0 transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-white' : 'text-[#71717a] group-hover:text-[#a1a1aa]'}`}>
                          {getIcon(item.icon, isActive ? '#ffffff' : undefined)}
                        </span>
                        {!isCollapsed && (
                          <span className="text-[0.88rem] tracking-tight animate-sidebar-fade">{item.label}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User profile section (Bottom - triggers Logout on action) */}
        <div className="p-4 border-t border-[#27272a] bg-[#121214]/50">
          {isCollapsed ? (
            <form action={signOutAction} className="m-0 w-full flex justify-center">
              <button
                type="submit"
                className="cursor-pointer border-0 bg-transparent p-0 flex items-center justify-center sidebar-tooltip"
                data-tooltip="Sign Out"
                style={{ outline: 'none' }}
              >
                {/* Avatar circle logs out when clicked directly in collapsed view */}
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(79, 70, 229, 0.15)',
                  }}
                  className="hover:scale-105 transition-transform duration-200"
                >
                  {userInitials}
                </div>
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3 animate-sidebar-fade">
              <div className="flex items-center gap-3 min-w-0">
                {/* Avatar circle */}
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(79, 70, 229, 0.15)',
                  }}
                >
                  {userInitials}
                </div>

                {/* Name/Email */}
                <div className="min-w-0 flex flex-col leading-snug">
                  <span className="text-[0.85rem] font-bold text-slate-100 truncate" title={displayName}>
                    {displayName}
                  </span>
                  <span className="text-[0.68rem] text-[#71717a] truncate" title={user?.email || ''}>
                    {user?.email || 'member@aitracker.com'}
                  </span>
                </div>
              </div>

              {/* Logout Button (Replacing the 3-dots with direct logout submission) */}
              <form action={signOutAction} className="m-0 flex items-center">
                <button
                  type="submit"
                  className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-500 transition-colors cursor-pointer border-0 bg-transparent flex items-center justify-center sidebar-tooltip"
                  data-tooltip="Sign Out"
                  style={{ outline: 'none' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>

      {/* Main Container */}
      <div
        style={{
          paddingLeft: isClient && typeof window !== 'undefined' && window.innerWidth >= 768
            ? sidebarWidth
            : '0px',
          transition: 'padding-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="flex-1 flex flex-col min-w-0"
      >
        {/* Top Header - kept in clean light style */}
        <header
          className="h-[78px] px-6 md:px-8 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200/80 z-[100]"
        >
          {showMobileSearch ? (
            <div className="flex items-center gap-3 w-full animate-fade-in" ref={searchRef}>
              {/* Back button to close search on mobile */}
              <button
                onClick={() => {
                  setShowMobileSearch(false);
                  setSearchQuery('');
                  setSearchResults([]);
                  setShowSearchDropdown(false);
                }}
                className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors border-0 bg-transparent cursor-pointer flex items-center justify-center"
                aria-label="Close Search"
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              {/* Responsive mobile search field */}
              <div className="flex-1 relative">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 w-full">
                  {isSearching ? (
                    <div className="animate-spin h-3.5 w-3.5 border-2 border-indigo-600 border-t-transparent rounded-full flex-shrink-0" />
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  )}
                  <input 
                    type="text" 
                    placeholder="Search roadmap..." 
                    className="bg-transparent border-0 text-xs text-slate-800 focus:outline-none w-full font-medium" 
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onKeyDown={handleSearchKeyDown}
                    autoFocus
                    onFocus={() => { if (searchResults.length > 0) setShowSearchDropdown(true); }}
                  />
                </div>

                {showSearchDropdown && (
                  <div className="absolute top-[44px] left-0 bg-white border border-slate-200 rounded-xl shadow-lg z-[500] max-h-80 overflow-y-auto p-2 w-full">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 border-b border-slate-100">
                      Roadmap Search Results
                    </div>
                    <div className="py-1">
                      {searchResults.length > 0 ? (
                        searchResults.map((item, idx) => {
                          const isFocused = idx === focusedIndex;
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setSearchQuery('');
                                setShowSearchDropdown(false);
                                setFocusedIndex(-1);
                                setShowMobileSearch(false);
                                router.push(item.url);
                              }}
                              className={`w-full flex flex-col items-start text-left px-3 py-2 rounded-lg transition-colors border-0 cursor-pointer ${
                                isFocused ? 'bg-indigo-50/50' : 'bg-transparent hover:bg-slate-50'
                              }`}
                            >
                              <span className="text-xs font-bold text-slate-800">{highlightMatch(item.title, searchQuery)}</span>
                              <span className="text-[10px] text-slate-400 font-semibold truncate max-w-full">{highlightMatch(item.subtitle, searchQuery)}</span>
                            </button>
                          );
                        })
                      ) : (
                        searchQuery.trim().length >= 2 && (
                          <div className="text-center py-6 text-xs text-slate-400 font-semibold">
                            No results found for &ldquo;{searchQuery}&rdquo;
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                {/* Hamburger menu on mobile */}
                <button
                  onClick={() => setIsMobileOpen(true)}
                  className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
                  aria-label="Open Sidebar"
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>

                <h1
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    color: '#1e293b',
                    letterSpacing: '-0.02em',
                  }}
                  className="truncate max-w-[160px] sm:max-w-xs md:max-w-none"
                >
                  {isAdmin ? 'Admin Control Panel' : 'AI Learning Progress Tracker'}
                </h1>
              </div>

              <div className="flex items-center gap-4">
                {/* Search Input Bar (High-Fidelity Visual with suggestion dropdown) - Desktop */}
                <div ref={searchRef} className="relative hidden md:block">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 w-56">
                    {isSearching ? (
                      <div className="animate-spin h-3.5 w-3.5 border-2 border-indigo-600 border-t-transparent rounded-full flex-shrink-0" />
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    )}
                    <input 
                      type="text" 
                      placeholder="Search roadmap..." 
                      className="bg-transparent border-0 text-[11px] text-slate-800 focus:outline-none w-full font-medium" 
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onKeyDown={handleSearchKeyDown}
                      onFocus={() => { if (searchResults.length > 0) setShowSearchDropdown(true); }}
                    />
                  </div>

                  {showSearchDropdown && (
                    <div className="absolute top-[44px] left-0 bg-white border border-slate-200 rounded-xl shadow-lg z-[500] max-h-80 overflow-y-auto p-2 w-72 md:w-80">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 border-b border-slate-100">
                        Roadmap Search Results
                      </div>
                      <div className="py-1">
                        {searchResults.length > 0 ? (
                          searchResults.map((item, idx) => {
                            const isFocused = idx === focusedIndex;
                            return (
                              <button
                                key={idx}
                                onClick={() => {
                                  setSearchQuery('');
                                  setShowSearchDropdown(false);
                                  setFocusedIndex(-1);
                                  router.push(item.url);
                                }}
                                className={`w-full flex flex-col items-start text-left px-3 py-2 rounded-lg transition-colors border-0 cursor-pointer ${
                                  isFocused ? 'bg-indigo-50/50' : 'bg-transparent hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-xs font-bold text-slate-800">{highlightMatch(item.title, searchQuery)}</span>
                                <span className="text-[10px] text-slate-400 font-semibold truncate max-w-full">{highlightMatch(item.subtitle, searchQuery)}</span>
                              </button>
                            );
                          })
                        ) : (
                          searchQuery.trim().length >= 2 && (
                            <div className="text-center py-6 text-xs text-slate-400 font-semibold">
                              No results found for &ldquo;{searchQuery}&rdquo;
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile Search Icon Toggle Button */}
                <button
                  onClick={() => setShowMobileSearch(true)}
                  className="md:hidden p-2 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-indigo-600 transition-colors border-0 bg-transparent cursor-pointer flex items-center justify-center"
                  aria-label="Toggle Search"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>

                {/* Notification Bell Icon & Popup Card */}
                <div ref={notificationRef} className="relative">
                  <button 
                    onClick={() => setShowNotificationPopup(!showNotificationPopup)}
                    className="p-2 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-indigo-600 relative transition-colors border-0 bg-transparent cursor-pointer flex items-center justify-center"
                  >
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-indigo-600 text-white text-[8px] font-black flex items-center justify-center shadow-sm">
                        {unreadCount}
                      </span>
                    )}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                  </button>

                  {showNotificationPopup && (
                    <div className="absolute top-[44px] right-0 bg-white border border-slate-200 rounded-xl shadow-lg z-[500] p-3 w-80 flex flex-col gap-2">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-slate-800">Notifications</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={handleMarkAllAsRead}
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-transparent border-0 cursor-pointer"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      
                      <div className="max-h-60 overflow-y-auto space-y-2 py-1 pr-1">
                        {notifications.length > 0 ? (
                          notifications.map((item) => (
                            <div 
                              key={item.id} 
                              onClick={() => { 
                                setSelectedNotificationForModal(item);
                                if (!item.is_read) handleMarkAsRead(item.id); 
                              }}
                              className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                                item.is_read 
                                  ? 'bg-white border-slate-100 hover:bg-slate-50' 
                                  : 'bg-indigo-50/20 border-indigo-100 hover:bg-indigo-50/30'
                              }`}
                            >
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="text-xs font-bold text-slate-800 leading-tight">{item.title}</h4>
                                {!item.is_read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 flex-shrink-0 mt-1.5" />
                                )}
                              </div>
                              <p className="text-[10px] text-slate-600 mt-1 leading-normal line-clamp-2">{item.message}</p>
                              <span className="text-[8px] text-slate-400 font-bold block mt-1.5">
                                {new Date(item.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-xs text-slate-400 font-semibold">
                            No notifications yet.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Premium Header User Avatar Card */}
                <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200/80">
                  <div className="hidden sm:flex flex-col text-right leading-none">
                    <span className="text-xs font-bold text-slate-800">{displayName}</span>
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5">{isAdmin ? 'Admin' : 'Member'}</span>
                  </div>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    boxShadow: '0 2px 6px rgba(79, 70, 229, 0.12)'
                  }}>
                    {userInitials}
                  </div>
                </div>
              </div>
            </>
          )}
        </header>

        {/* Page Content */}
        <main className="p-6 md:p-8 max-w-7xl mx-auto w-full flex-1">
          {children}
        </main>
      </div>

      {/* Detail Popup Notification Modal */}
      <PopupNotificationModal
        notification={selectedNotificationForModal}
        onClose={() => setSelectedNotificationForModal(null)}
        onToggleRead={async (id, currentReadState) => {
          await handleMarkAsRead(id);
          // Sync state if it was toggled
          setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: !currentReadState } : n));
        }}
      />
    </div>
  );
}
