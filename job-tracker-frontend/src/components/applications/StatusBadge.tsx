import type { ApplicationStatus } from "../../types";

const statusConfig: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  APPLIED: { label: "Applied", className: "bg-blue-100 text-blue-700" },
  PHONE_SCREEN: {
    label: "Phone Screen",
    className: "bg-yellow-100 text-yellow-700",
  },
  TECHNICAL: { label: "Technical", className: "bg-purple-100 text-purple-700" },
  ON_SITE: { label: "On-Site", className: "bg-indigo-100 text-indigo-700" },
  OFFER: { label: "Offer", className: "bg-green-100 text-green-700" },
  REJECTED: { label: "Rejected", className: "bg-red-100 text-red-700" },
  WITHDRAWN: { label: "Withdrawn", className: "bg-gray-100 text-gray-600" },
};

interface Props {
  status: ApplicationStatus;
  size?: "sm" | "md";
}

export default function StatusBadge({ status, size = "md" }: Props) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-100 text-gray-600",
  };
  const sizeClass =
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${sizeClass} ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export { statusConfig };
