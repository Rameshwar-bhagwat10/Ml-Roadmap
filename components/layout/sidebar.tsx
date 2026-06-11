import React from 'react';
import Link from 'next/link';
import { APP_CONFIG } from '@/lib/constants/app';

export function Sidebar() {
  const sidebarStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 0,
    width: 'var(--sidebar-width)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    padding: '2rem 1.5rem',
    zIndex: 101,
  };

  const logoStyle: React.CSSProperties = {
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '3rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const navListStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    listStyle: 'none',
  };

  const navLinkStyle = (active = false): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: 'var(--border-radius)',
    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: active ? 'var(--primary-light)' : 'transparent',
    fontWeight: 500,
    transition: 'all var(--transition-fast)',
    borderLeft: active ? '3px solid var(--primary)' : '3px solid transparent',
  });

  return (
    <aside style={sidebarStyle} className="glass">
      <Link href="/">
        <div style={logoStyle}>
          <span style={{ 
            background: 'var(--grad-primary)', 
            width: '32px', 
            height: '32px', 
            borderRadius: '8px', 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: '#fff',
            fontWeight: 800
          }}>D</span>
          <span className="gradient-text">{APP_CONFIG.name}</span>
        </div>
      </Link>

      <nav style={{ flex: 1 }}>
        <ul style={navListStyle}>
          <li>
            <Link href="/">
              <span style={navLinkStyle(true)}>
                <span style={{ marginRight: '10px' }}>📊</span> Dashboard
              </span>
            </Link>
          </li>
          <li>
            <Link href="/roadmap">
              <span style={navLinkStyle(false)}>
                <span style={{ marginRight: '10px' }}>🗺️</span> Roadmap
              </span>
            </Link>
          </li>
          <li>
            <Link href="/progress">
              <span style={navLinkStyle(false)}>
                <span style={{ marginRight: '10px' }}>📈</span> Progress
              </span>
            </Link>
          </li>
          <li style={{ marginTop: '2rem', paddingLeft: '8px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
            Management
          </li>
          <li>
            <Link href="/admin">
              <span style={navLinkStyle(false)}>
                <span style={{ marginRight: '10px' }}>⚙️</span> Admin Panel
              </span>
            </Link>
          </li>
        </ul>
      </nav>

      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        v{APP_CONFIG.version}
      </div>
    </aside>
  );
}
