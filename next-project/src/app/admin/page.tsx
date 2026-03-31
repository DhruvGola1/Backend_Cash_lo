// "use client";

// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
// } from "recharts";

// export default function Dashboard() {
//   const stats = [
//     { title: "Total Brands", value: 120 },
//     { title: "Total Models", value: 340 },
//     { title: "Notifications", value: 18 },
//     { title: "Total Requests", value: 86 },
//   ];

//   const requestData = [
//     { name: "Approved", value: 40 },
//     { name: "Rejected", value: 10 },
//     { name: "Pending", value: 36 },
//   ];

//   const chartData = [
//     { month: "Jan", requests: 20 },
//     { month: "Feb", requests: 30 },
//     { month: "Mar", requests: 50 },
//     { month: "Apr", requests: 40 },
//   ];

//   const COLORS = ["#16a34a", "#dc2626", "#facc15"];

//   return (
//     <div className="p-6 space-y-8">
//       {/* Top Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
//         {stats.map((item, index) => (
//           <div key={index} className="bg-white shadow-md rounded-xl p-6 border">
//             <h2 className="text-gray-500 text-sm">{item.title}</h2>
//             <p className="text-2xl font-bold">{item.value}</p>
//           </div>
//         ))}
//       </div>

//       {/* Charts Section */}
//       <div className="grid md:grid-cols-2 gap-8">
//         {/* Bar Chart */}
//         <div className="bg-white p-6 rounded-xl shadow-md">
//           <h2 className="font-semibold mb-4">Monthly Requests</h2>

//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart data={chartData}>
//               <XAxis dataKey="month" />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="requests" fill="#3b82f6" />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>

//         {/* Pie Chart */}
//         <div className="bg-white p-6 rounded-xl shadow-md">
//           <h2 className="font-semibold mb-4">Request Status</h2>

//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie data={requestData} dataKey="value" outerRadius={100} label>
//                 {requestData.map((entry, index) => (
//                   <Cell key={index} fill={COLORS[index]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  CheckCircle,
  XCircle,
  Clock,
  Smartphone,
  MapPin,
  Phone,
  Bell,
  ChevronDown,
  ChevronUp,
  Package,
  Users,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";

type StatusType = "pending" | "approved" | "rejected";

interface FormEntry {
  _id: string;
  fullName: string;
  phoneNumber: string;
  deviceType: string;
  brand: string;
  model: string;
  storage: string;
  condition: { screen: string; working: string; body: string };
  basePrice: number;
  priceMin: number;
  priceMax: number;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  pincode: string;
  timeSlot: string;
  status: StatusType;
  createdAt: string;
}

interface Counts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

const STATUS_CONFIG: Record<
  StatusType,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  pending: {
    label: "Pending",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  approved: {
    label: "Approved",
    color: "text-emerald-600",
    bg: "bg-emerald-50 border-emerald-200",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  rejected: {
    label: "Rejected",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

const PIE_COLORS = ["#f59e0b", "#10b981", "#ef4444"];

export default function Dashboard() {
  const [forms, setForms] = useState<FormEntry[]>([]);
  const [counts, setCounts] = useState<Counts>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [activeFilter, setActiveFilter] = useState<StatusType | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchForms();
  }, [activeFilter]);

  const fetchForms = async () => {
    setIsLoading(true);
    try {
      const query = activeFilter !== "all" ? `?status=${activeFilter}` : "";
      const res = await api.get(`${BaseUrl}/admin/forms${query}`, {
        withCredentials: true,
      });
      if (res.data.status === "Success") {
        setForms(res.data.data);
        setCounts(res.data.counts);
      }
    } catch (error: any) {
      toast.error("Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: StatusType) => {
    setLoadingId(id);
    try {
      const res = await api.patch(
        `${BaseUrl}/admin/forms/${id}/status`,
        { status },
        { withCredentials: true },
      );
      if (res.data.status === "Success") {
        toast.success(res.data.message);
        setForms((prev) =>
          prev.map((f) => (f._id === id ? { ...f, status } : f)),
        );
        setCounts((prev) => {
          const old = forms.find((f) => f._id === id)?.status;
          if (!old || old === status) return prev;
          return {
            ...prev,
            [old]: prev[old as keyof Counts] - 1,
            [status]: prev[status as keyof Counts] + 1,
          };
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Action failed");
    } finally {
      setLoadingId(null);
    }
  };

  // Build chart data from real counts
  const pieData = [
    { name: "Pending", value: counts.pending },
    { name: "Approved", value: counts.approved },
    { name: "Rejected", value: counts.rejected },
  ];

  // Monthly chart — group by month from forms
  const monthlyMap: Record<string, number> = {};
  forms.forEach((f) => {
    const m = new Date(f.createdAt).toLocaleString("default", {
      month: "short",
    });
    monthlyMap[m] = (monthlyMap[m] || 0) + 1;
  });
  const chartData = Object.entries(monthlyMap).map(([month, requests]) => ({
    month,
    requests,
  }));

  const statCards = [
    {
      title: "Total Requests",
      value: counts.total,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: counts.pending,
      icon: AlertCircle,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Approved",
      value: counts.approved,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Rejected",
      value: counts.rejected,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const filtered =
    activeFilter === "all"
      ? forms
      : forms.filter((f) => f.status === activeFilter);

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div
            key={s.title}
            onClick={() =>
              setActiveFilter(
                s.title === "Total Requests"
                  ? "all"
                  : (s.title.toLowerCase() as StatusType),
              )
            }
            className="bg-white border rounded-xl p-5 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className={`${s.bg} ${s.color} p-3 rounded-lg`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">{s.title}</p>
              <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-500" /> Monthly Requests
          </h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="requests" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-violet-500" /> Request Status
          </h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              {/* <Pie
                data={pieData}
                dataKey="value"
                outerRadius={90}
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie> */}
              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={90}
                label={({ name, value, cx, x, y }) => {
                  if (value === 0) return null;
                  const anchor = x > cx ? "start" : "end";
                  return (
                    <text
                      x={x}
                      y={y}
                      textAnchor={anchor}
                      fill="#374151"
                      fontSize={12}
                    >
                      {`${name}: ${value}`}
                    </text>
                  );
                }}
                labelLine={true}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        {/* Table Header + Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" />
            <h2 className="font-semibold text-gray-700">All Requests</h2>
            {counts.pending > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                {counts.pending} pending
              </span>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["all", "pending", "approved", "rejected"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  activeFilter === f
                    ? "bg-gray-800 text-white border-gray-800"
                    : "bg-white text-gray-500 border-gray-200 hover:border-gray-400"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Requests List */}
        {isLoading ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <Package className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm">No requests found</p>
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((form) => {
              const cfg =
                STATUS_CONFIG[form.status] ?? STATUS_CONFIG["pending"];
              const isExpanded = expandedId === form._id;
              return (
                <div
                  key={form._id}
                  className="hover:bg-gray-50/60 transition-colors"
                >
                  {/* Row Summary */}
                  <div
                    className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer"
                    onClick={() => setExpandedId(isExpanded ? null : form._id)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="bg-gray-100 p-2 rounded-lg shrink-0">
                        <Smartphone className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 truncate">
                          {form.brand} {form.model}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {form.fullName} · {form.city}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-gray-700 hidden sm:block">
                        ₹{form.priceMin}–{form.priceMax}
                      </span>
                      <span
                        className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}
                      >
                        {cfg.icon} {cfg.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 border-t bg-gray-50/50">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 text-sm">
                        <Detail label="Device Type" value={form.deviceType} />
                        <Detail label="Brand" value={form.brand} />
                        <Detail label="Model" value={form.model} />
                        <Detail label="Storage" value={form.storage} />
                        <Detail
                          label="Base Price"
                          value={`₹${form.basePrice}`}
                        />
                        <Detail
                          label="Price Range"
                          value={`₹${form.priceMin} – ₹${form.priceMax}`}
                        />
                        <Detail
                          label="Screen OK"
                          value={
                            form.condition?.screen === "yes"
                              ? "✅ Yes"
                              : "❌ No"
                          }
                        />
                        <Detail
                          label="Working"
                          value={
                            form.condition?.working === "yes"
                              ? "✅ Yes"
                              : "❌ No"
                          }
                        />
                        <Detail
                          label="Body OK"
                          value={
                            form.condition?.body === "yes" ? "✅ Yes" : "❌ No"
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-start gap-2">
                          <Phone className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-400">Contact</p>
                            <p className="font-medium">{form.phoneNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-400">
                              Pickup Address
                            </p>
                            <p className="font-medium">
                              {form.addressLine1}
                              {form.addressLine2
                                ? `, ${form.addressLine2}`
                                : ""}
                              , {form.city} – {form.pincode}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Time Slot</p>
                          <p className="font-medium">{form.timeSlot}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Submitted</p>
                          <p className="font-medium">
                            {new Date(form.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            form.status === "approved" || loadingId === form._id
                          }
                          onClick={() =>
                            handleStatusUpdate(form._id, "approved")
                          }
                          className="gap-1.5 border-emerald-300 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
                        >
                          <CheckCircle className="w-4 h-4" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            form.status === "rejected" || loadingId === form._id
                          }
                          onClick={() =>
                            handleStatusUpdate(form._id, "rejected")
                          }
                          className="gap-1.5 border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-40"
                        >
                          <XCircle className="w-4 h-4" /> Reject
                        </Button>
                        {form.status !== "pending" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={loadingId === form._id}
                            onClick={() =>
                              handleStatusUpdate(form._id, "pending")
                            }
                            className="gap-1.5 text-gray-500 hover:bg-gray-100"
                          >
                            <Clock className="w-4 h-4" /> Reset to Pending
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Small helper
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}
