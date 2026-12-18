import { useState } from "react";

function scorePassword(pw) {
  let score = 0;
  const suggestions = [];
  if (pw.length >= 8) score++; else suggestions.push("Use at least 8 characters");
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw)) score++; else suggestions.push("Add a lowercase letter");
  if (/[A-Z]/.test(pw)) score++; else suggestions.push("Add an uppercase letter");
  if (/\d/.test(pw)) score++; else suggestions.push("Add a number");
  if (/[^A-Za-z0-9]/.test(pw)) score++; else suggestions.push("Add a symbol");
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"];
  return { score, label: labels[Math.min(score, labels.length - 1)], suggestions };
}

export function PasswordField({
  value, onChange, label = "Password", placeholder = "Enter password",
  showStrength = false, error, autoComplete,
}) {
  const [visible, setVisible] = useState(false);
  const { score, label: strengthLabel, suggestions } = showStrength
    ? scorePassword(value)
    : { score: 0, label: "", suggestions: [] };

  const barColors = ["bg-red-400","bg-orange-400","bg-yellow-400","bg-lime-500","bg-green-500","bg-emerald-600"];

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-text">{label}</label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-muted hover:text-primary"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {showStrength && value && (
        <div className="space-y-1 pt-1">
          <div className="flex gap-1">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded ${i < score ? barColors[Math.min(score, 5) - 1] : "bg-gray-200"}`} />
            ))}
          </div>
          <p className="text-xs text-muted">Strength: <span className="font-medium">{strengthLabel}</span></p>
          {suggestions.length > 0 && (
            <ul className="text-xs text-muted list-disc list-inside">
              {suggestions.slice(0, 3).map((s) => <li key={s}>{s}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
