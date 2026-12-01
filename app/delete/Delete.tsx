
"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  CalendarDays,
  Eye,
  X,
  AlertTriangle,
} from "lucide-react";

const BASE_URL = "https://api.viafarm.in";

type RequestStatus = "Pending" | "Approved" | "Rejected";

type DeleteRequest = {
  id: string;
  userId: string;
  name: string;
  email: string;
  mobileNumber: string;
  reason: string;
  description: string;
  date: string;
  status: RequestStatus;
  adminRemarks: string | null;
  isConfirmed: boolean;
};

export default function DeleteRequestsPage() {
  console.log("DELETE REQUESTS PAGE IS LOADED");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<DeleteRequest | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    status: RequestStatus;
  } | null>(null);
  const [requests, setRequests] = useState<DeleteRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [adminRemarks, setAdminRemarks] = useState("");

  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;

  const filteredRequests = requests.filter(request => {
    const matchesSearch =
    (request.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (request.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (request.mobileNumber || "").includes(search);

    const matchesFilter =
      filter === "All" || request.status === filter;

    return matchesSearch && matchesFilter;
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
  
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  
const updateStatus = async (
  id: string,
  status: RequestStatus
) => {
  try {
    setActionLoading(true);
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Admin token not found. Please login again.");
    }

    const response = await fetch(
      `${BASE_URL}/api/account-deletion/account-deletion-request`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          requestId: id,
          action: status === "Approved" ? "approve" : "reject",
          ...(status === "Rejected" && {
            adminRemarks: adminRemarks.trim(),
          }),
        }),
      }
    );

    const result = await response.json();

    console.log("UPDATE DELETE REQUEST RESPONSE:", result);

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to update request"
      );
    }

    setConfirmAction(null);
    setSelected(null);
    setAdminRemarks("");

    await fetchRequests();

  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);

    setError(
      err instanceof Error ? err.message : "Failed to update request"
    );
  } finally {
    setActionLoading(false);
  }
};

  const statusStyle = (status: RequestStatus) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Approved":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
    }
  };

  
const fetchRequests = async () => {
  try {
    setLoading(true);
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Admin token not found. Please login again.");
    }

    const response = await fetch(
      `${BASE_URL}/api/account-deletion/admin/requests`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();

    console.log("DELETE API RESPONSE:", result);

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || `Request failed: ${response.status}`
      );
    }

    const formattedRequests: DeleteRequest[] = (
      result.data || []
    ).map((item: any) => ({
      id: item._id,
      userId: item.userId,
      name: item.fullName,
      email: item.email,
      mobileNumber: item.mobileNumber,
      reason: item.reason,
      description: item.description,
      date: new Date(item.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status:
        item.status?.toLowerCase() === "approved"
          ? "Approved"
          : item.status?.toLowerCase() === "rejected"
          ? "Rejected"
          : "Pending",
      adminRemarks: item.adminRemarks,
      isConfirmed: item.isConfirmed,
    }));

    setRequests(formattedRequests);

  } catch (err) {
    console.error("FETCH DELETE REQUEST ERROR:", err);

    setError(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    console.log("DELETE PAGE MOUNTED");
    console.log("API URL:", `${BASE_URL}/api/account-deletion/admin/requests`);
  
    fetchRequests();
  }, []);

  return (
    
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Delete Account Requests
          </h1>
          <p className="text-gray-500 mt-2">
            Manage and review ViaFarm account deletion requests.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-xl shadow-sm">
          <Trash2 className="text-[#00A63E]" size={20} />
          <span className="font-semibold text-gray-700">
            Account Management
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

        <StatCard
          title="Total Requests"
          count={requests.length}
          icon={<Trash2 size={22} />}
          color="text-gray-700"
          bg="bg-gray-100"
        />

        <StatCard
          title="Pending Requests"
          count={pending}
          icon={<Clock size={22} />}
          color="text-yellow-600"
          bg="bg-yellow-100"
        />

        <StatCard
          title="Approved"
          count={approved}
          icon={<CheckCircle2 size={22} />}
          color="text-[#00A63E]"
          bg="bg-green-100"
        />

        <StatCard
          title="Rejected"
          count={rejected}
          icon={<XCircle size={22} />}
          color="text-red-600"
          bg="bg-red-100"
        />

      </div>

      {/* Requests Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">

        <div className="p-5 md:p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            Account Deletion Requests
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Review user information and take appropriate action.
          </p>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mt-6">

            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={19}
              />
              <input
                type="text"
                placeholder="Search by name, email or mobile..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#00A63E]"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {["All", "Pending", "Approved", "Rejected"].map(item => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    filter === item
                      ? "bg-[#00A63E] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

          </div>
        </div>

        {loading && (
          <div className="text-center py-8 text-gray-500">
            Loading deletion requests...
          </div>
        )}

        {error && (
          <div className="mx-5 my-4 p-4 rounded-xl bg-red-50 text-red-600 text-sm">
            {error}
            <button
              onClick={fetchRequests}
              className="ml-3 underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Request List */}
        <div className="overflow-x-auto">
        {!loading && (
          <table className="w-full text-left min-w-[850px]">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">User Details</th>
                <th className="px-6 py-4">Mobile Number</th>
                <th className="px-6 py-4">Request Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRequests.map(request => (
                <tr key={request.id} className="hover:bg-gray-50">

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-[#00A63E]">
                        <User size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {request.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {request.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-5 text-gray-700">
                    {request.mobileNumber}
                  </td>

                  <td className="px-6 py-5 text-gray-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {request.date}
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${statusStyle(request.status)}`}>
                      {request.status}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelected(request)}
                        title="View request"
                        className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                      >
                        <Eye size={17} />
                      </button>

                      {request.status === "Pending" && (
                        <>
                          <button
                            onClick={() => setConfirmAction({
                              id: request.id,
                              status: "Approved",
                            })}
                            title="Approve request"
                            className="p-2 rounded-lg bg-green-100 text-[#00A63E] hover:bg-green-200"
                          >
                            <CheckCircle2 size={17} />
                          </button>

                          <button
                            onClick={() => {
                              setAdminRemarks("");
                              setConfirmAction({
                                id: request.id,
                                status: "Rejected",
                              });
                            }}
                            title="Reject request"
                            className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            <XCircle size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        )}

          {!loading && filteredRequests.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Trash2 className="mx-auto mb-3 text-gray-300" size={35} />
              {requests.length === 0
                ? "No account deletion requests available."
                : "No requests match your search or filter."}
            </div>
          )}
        </div>

        <div className="p-5 border-t border-gray-100 text-sm text-gray-500">
          Showing {filteredRequests.length} of {requests.length} requests
        </div>
      </div>

      {/* Request Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Request Details
              </h2>
              <button onClick={() => setSelected(null)}>
                <X className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <Detail label="Name" value={selected.name} />
              <Detail label="Email" value={selected.email} />
              <Detail label="Mobile Number" value={selected.mobileNumber} />
              <Detail label="Description" value={selected.description}/>
              <Detail label="Request Date" value={selected.date} />
              <Detail label="Reason" value={selected.reason} />
              {selected.adminRemarks && (
                <Detail
                  label="Admin Remarks"
                  value={selected.adminRemarks}
                />
              )}

              <div>
                <p className="text-sm text-gray-500 mb-2">Current Status</p>
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${statusStyle(selected.status)}`}>
                  {selected.status}
                </span>
              </div>
            </div>

            {selected.status === "Pending" && (
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setAdminRemarks("");
                    setConfirmAction({
                      id: selected.id,
                      status: "Rejected",
                    });
                  }}
                  className="flex-1 py-3 rounded-xl border border-red-200 text-red-600 font-semibold hover:bg-red-50"
                >
                  Reject
                </button>

                <button
                  onClick={() => setConfirmAction({
                    id: selected.id,
                    status: "Approved",
                  })}
                  className="flex-1 py-3 rounded-xl bg-[#00A63E] text-white font-semibold hover:bg-green-700"
                >
                  Approve
                </button>
              </div>
            )}

          </div>
        </div>
      )}


{/* Confirmation Modal */}
{confirmAction && (
  <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">

      <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
        <AlertTriangle className="text-yellow-600" size={25} />
      </div>

      <h2 className="text-lg font-bold text-gray-900">
        {confirmAction.status === "Approved"
          ? "Approve deletion request?"
          : "Reject deletion request?"}
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        Are you sure you want to {confirmAction.status.toLowerCase()} this account deletion request?
      </p>

      {error && (
        <p className="text-sm text-red-600 mt-3">
          {error}
        </p>
      )}

      {confirmAction.status === "Rejected" && (
        <div className="mt-4">
          <label className="text-sm font-semibold text-gray-700">
            Admin Remarks
          </label>

          <textarea
            value={adminRemarks}
            onChange={(e) => setAdminRemarks(e.target.value)}
            placeholder="Enter rejection reason..."
            rows={3}
            className="w-full mt-2 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-[#00A63E]"
          />
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => {
            setConfirmAction(null);
            setAdminRemarks("");
          }}
          disabled={actionLoading}
          className="flex-1 py-2.5 rounded-lg bg-gray-100 text-gray-700 font-semibold"
        >
          Cancel
        </button>

        <button
          disabled={
            actionLoading ||
            (confirmAction.status === "Rejected" && !adminRemarks.trim())
          }
          onClick={() =>
            updateStatus(confirmAction.id, confirmAction.status)
          }
          className={`flex-1 py-2.5 rounded-lg text-white font-semibold disabled:opacity-50 ${
            confirmAction.status === "Approved"
              ? "bg-[#00A63E] hover:bg-green-700"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          {actionLoading ? "Processing..." : "Confirm"}
        </button>
      </div>

    </div>
  </div>
)}


    </div>
  );
}

function StatCard({
  title,
  count,
  icon,
  color,
  bg,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-2">
            {count}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${bg} ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-800 mt-1">{value}</p>
    </div>
  );
}
