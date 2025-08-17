
import React from 'react';
import Loader from './Loader';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-dark-bg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm';

  const variantStyles = {
    primary: 'text-white bg-light-primary hover:bg-light-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover focus:ring-light-primary dark:focus:ring-dark-primary border border-transparent',
    secondary: 'text-light-primary dark:text-dark-primary bg-transparent border border-light-primary/50 dark:border-dark-primary/50 hover:bg-light-primary/10 dark:hover:bg-dark-primary/10 focus:ring-light-primary dark:focus:ring-dark-primary',
    ghost: 'shadow-none bg-transparent text-light-text-secondary hover:bg-light-secondary dark:text-dark-text-secondary dark:hover:bg-dark-secondary focus:ring-light-primary',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? <Loader size="sm" /> : children}
    </button>
  );
};

export default Button;