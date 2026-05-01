import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  DollarSign,
  Calendar,
  Pencil,
  Trash2,
} from "lucide-react";
import { applicationsApi } from "../api/applicationsApi";
import type { Application } from "../types";
import StatusBadge from "../components/applications/StatusBadge";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    applicationsApi
      .getById(id)
      .then(setApp)
      .catch(() => {
        toast.error("Application not found");
        navigate("/applications");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!id) return;
    try {
      await applicationsApi.delete(id);
      toast.success("Application deleted");
      navigate("/applications");
    } catch {
      toast.error("Failed to delete application");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!app) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate("/applications")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Applications
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{app.company}</h1>
            <p className="text-gray-500 mt-0.5">{app.role}</p>
          </div>
          <StatusBadge status={app.status} size="md" />
        </div>

        {/* Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-gray-400" />
            Applied{" "}
            {new Date(app.appliedDate).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>

          {app.location && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              {app.location}
            </div>
          )}

          {(app.salaryMin || app.salaryMax) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <DollarSign className="w-4 h-4 text-gray-400" />
              {app.salaryMin && app.salaryMax
                ? `$${app.salaryMin.toLocaleString()} – $${app.salaryMax.toLocaleString()}`
                : app.salaryMin
                  ? `From $${app.salaryMin.toLocaleString()}`
                  : `Up to $${app.salaryMax!.toLocaleString()}`}
            </div>
          )}

          {app.jobUrl && (
            <a
              href={app.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              <ExternalLink className="w-4 h-4" />
              View job posting
            </a>
          )}
        </div>

        {/* Notes */}
        {app.notes && (
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Notes</h3>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {app.notes}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Updated {new Date(app.updatedAt).toLocaleDateString()}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowDelete(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
            <Link
              to={`/applications/${app.id}/edit`}
              className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Pencil className="w-4 h-4" /> Edit
            </Link>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-gray-900 text-lg">
              Delete application?
            </h3>
            <p className="text-gray-500 text-sm mt-2">
              This will permanently delete your application to{" "}
              <strong>{app.company}</strong>.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowDelete(false)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
