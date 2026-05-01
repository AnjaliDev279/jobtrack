import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import { applicationsApi } from "../api/applicationsApi";
import type { ApplicationStatus } from "../types";

const ALL_STATUSES: ApplicationStatus[] = [
  "APPLIED",
  "PHONE_SCREEN",
  "TECHNICAL",
  "ON_SITE",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
];

const schema = z.object({
  company: z.string().min(1, "Company is required").max(255),
  role: z.string().min(1, "Role is required").max(255),
  status: z.enum([
    "APPLIED",
    "PHONE_SCREEN",
    "TECHNICAL",
    "ON_SITE",
    "OFFER",
    "REJECTED",
    "WITHDRAWN",
  ]),
  appliedDate: z.string().min(1, "Applied date is required"),
  notes: z.string().optional(),
  jobUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  location: z.string().max(255).optional(),
  salaryMin: z.coerce.number().positive().optional().or(z.literal("")),
  salaryMax: z.coerce.number().positive().optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function ApplicationFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id && !window.location.pathname.endsWith("/new");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "APPLIED",
      appliedDate: new Date().toISOString().split("T")[0],
    },
  });

  useEffect(() => {
    if (!isEdit || !id) return;
    applicationsApi
      .getById(id)
      .then((app) => {
        reset({
          company: app.company,
          role: app.role,
          status: app.status,
          appliedDate: app.appliedDate,
          notes: app.notes ?? "",
          jobUrl: app.jobUrl ?? "",
          location: app.location ?? "",
          salaryMin: app.salaryMin ?? "",
          salaryMax: app.salaryMax ?? "",
        });
        setFetching(false);
      })
      .catch(() => {
        toast.error("Failed to load application");
        navigate("/applications");
      });
  }, [id, isEdit, reset, navigate]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        jobUrl: data.jobUrl || undefined,
        notes: data.notes || undefined,
        location: data.location || undefined,
        salaryMin: data.salaryMin ? Number(data.salaryMin) : undefined,
        salaryMax: data.salaryMax ? Number(data.salaryMax) : undefined,
      };

      if (isEdit && id) {
        await applicationsApi.update(
          id,
          payload as Parameters<typeof applicationsApi.update>[1],
        );
        toast.success("Application updated");
        navigate(`/applications/${id}`);
      } else {
        const created = await applicationsApi.create(
          payload as Parameters<typeof applicationsApi.create>[0],
        );
        toast.success("Application added");
        navigate(`/applications/${created.id}`);
      }
    } catch {
      toast.error("Failed to save application");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? "Edit Application" : "Add Application"}
      </h1>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Company *
              </label>
              <input
                {...register("company")}
                placeholder="Google"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.company && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.company.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Role *
              </label>
              <input
                {...register("role")}
                placeholder="Software Engineer"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.role && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Status *
              </label>
              <select
                {...register("status")}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Applied Date *
              </label>
              <input
                {...register("appliedDate")}
                type="date"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.appliedDate && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.appliedDate.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Location
              </label>
              <input
                {...register("location")}
                placeholder="New York, NY / Remote"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Job URL
              </label>
              <input
                {...register("jobUrl")}
                type="url"
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.jobUrl && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.jobUrl.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Salary Min ($)
              </label>
              <input
                {...register("salaryMin")}
                type="number"
                placeholder="80000"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Salary Max ($)
              </label>
              <input
                {...register("salaryMax")}
                type="number"
                placeholder="130000"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Notes
            </label>
            <textarea
              {...register("notes")}
              rows={4}
              placeholder="Interview notes, recruiter contact, prep materials..."
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 sm:flex-none px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {loading
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
