export function Button({ variant = "primary", className = "", children, ...props }) {
  const styles = {
    primary: "bg-primary text-white hover:bg-primary-hover",
    secondary: "bg-surface text-text border border-border hover:bg-gray-50",
    ghost: "text-muted hover:text-text",
    danger: "bg-red-500 text-white hover:bg-red-600",
  };
  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
