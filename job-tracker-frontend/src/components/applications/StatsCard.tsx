import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  label: string;
  value: number | string;
  color?: string;
}

export default function StatsCard({
  icon,
  label,
  value,
  color = "bg-blue-50 text-blue-600",
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}
