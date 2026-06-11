import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  style,
  ...props
}: ButtonProps) {
  // Simple styling matching globals.css colors and premium aesthetics
  const getStyles = () => {
    let base = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'var(--border-radius)',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'all var(--transition-fast)',
      border: '1px solid transparent',
      outline: 'none',
      fontFamily: 'inherit',
    };

    let variantStyles = {};
    if (variant === 'primary') {
      variantStyles = {
        background: 'var(--grad-primary)',
        color: 'var(--text-primary)',
        boxShadow: 'var(--shadow-md)',
      };
    } else if (variant === 'secondary') {
      variantStyles = {
        background: 'var(--bg-card)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-color)',
      };
    } else if (variant === 'danger') {
      variantStyles = {
        background: 'var(--danger)',
        color: '#fff',
      };
    } else if (variant === 'ghost') {
      variantStyles = {
        background: 'transparent',
        color: 'var(--text-secondary)',
      };
    } else if (variant === 'glass') {
      variantStyles = {
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'var(--text-primary)',
      };
    }

    let sizeStyles = {};
    if (size === 'sm') {
      sizeStyles = { padding: '6px 12px', fontSize: '0.875rem' };
    } else if (size === 'md') {
      sizeStyles = { padding: '10px 20px', fontSize: '1rem' };
    } else if (size === 'lg') {
      sizeStyles = { padding: '14px 28px', fontSize: '1.125rem' };
    }

    return { ...base, ...variantStyles, ...sizeStyles, ...style };
  };

  return (
    <button
      style={getStyles()}
      className={`custom-btn ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
