const variants = {
  active: "bg-accent/20 text-primary",
  completed: "bg-green-100 text-green-700",
  low: "bg-gray-100 text-gray-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
};

export function Badge({ variant = "active", children }) {
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${variants[variant] || variants.active}`}>
      {children}
    </span>
  );
}
