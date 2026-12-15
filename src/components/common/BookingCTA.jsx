import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function BookingCTA({
  label = 'Get a Free Quote',
  to = '/book',
  variant = 'primary',
  size = 'md',
  className = '',
  showIcon = true,
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber';

  const variantStyles = {
    primary:
      'bg-amber text-navy hover:bg-amber-400 shadow-sm hover:shadow-md active:scale-[0.99]',
    navy: 'bg-navy text-white hover:bg-navy-700 shadow-sm hover:shadow-md',
    outline:
      'border-2 border-navy text-navy hover:bg-navy hover:text-white',
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-3 text-sm sm:text-base',
    lg: 'px-6 py-3.5 text-base',
  };

  return (
    <Link
      to={to}
      className={`${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size] || sizeStyles.md} ${className}`}
    >
      <span>{label}</span>
      {showIcon && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </Link>
  );
}
