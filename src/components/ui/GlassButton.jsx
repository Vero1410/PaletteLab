export function GlassButton({
  children,
  variant = 'glass',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081F2C] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer select-none';

  const variantStyles = {
    primary:
      'bg-[#F77127] text-[#081F2C] font-semibold px-6 py-3 shadow-[0_0_28px_-4px_rgba(247,113,39,0.65)] hover:bg-[#ff823d] hover:shadow-[0_0_36px_-2px_rgba(247,113,39,0.85)] active:scale-[0.98]',
    glass:
      'border border-[#2A8796]/40 bg-[#115269]/25 text-[#F8F0DB] px-4 py-2.5 backdrop-blur-md hover:border-[#2A8796]/80 hover:bg-[#115269]/45 hover:text-white active:scale-[0.98]',
    ghost:
      'border border-transparent text-[#F8F0DB]/75 px-3 py-2 hover:bg-[#115269]/30 hover:text-[#F8F0DB]',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles[variant] ?? variantStyles.glass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
