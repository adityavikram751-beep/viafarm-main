
"use client";

import { useState } from "react";
import {
  Search,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Mail,
  CalendarDays,
  Eye,
  X,
  AlertTriangle,
} from "lucide-react";

type RequestStatus = "Pending" | "Approved" | "Rejected";

type DeleteRequest = {
  id: number;
  name: string;
  email: string;
  role: string;
  reason: string;
  date: string;
  status: RequestStatus;
};

const initialRequests: DeleteRequest[] = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    role: "Vendor",
    reason: "I am no longer using the platform.",
    date: "30 Nov 2026",
    status: "Pending",
  },
  {
    id: 2,
    name: "Priya Verma",
    email: "priya@gmail.com",
    role: "Buyer",
    reason: "Switching to another service.",
    date: "29 Nov 2026",
    status: "Pending",
  },
  {
    id: 3,
    name: "Amit Kumar",
    email: "amit@gmail.com",
    role: "Vendor",
    reason: "Closing my farming business.",
    date: "28 Nov 2026",
    status: "Approved",
  },
  {
    id: 4,
    name: "Sneha Patel",
    email: "sneha@gmail.com",
    role: "Buyer",
    reason: "Privacy concerns.",
    date: "27 Nov 2026",
    status: "Rejected",
  },
];

export default function DeleteRequestsPage() {
  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<DeleteRequest | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: number;
    status: RequestStatus;
  } | null>(null);

  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;

  const filteredRequests = requests.filter(request => {
    const matchesSearch =
      request.name.toLowerCase().includes(search.toLowerCase()) ||
      request.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || request.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (id: number, status: RequestStatus) => {
    setRequests(prev =>
      prev.map(request =>
        request.id === id ? { ...request, status } : request
      )
    );

    setConfirmAction(null);
    setSelected(null);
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
                placeholder="Search by name or email..."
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

        {/* Request List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[850px]">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">User Details</th>
                <th className="px-6 py-4">Account Type</th>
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
                    {request.role}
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
                            onClick={() => setConfirmAction({
                              id: request.id,
                              status: "Rejected",
                            })}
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

          {filteredRequests.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Trash2 className="mx-auto mb-3 text-gray-300" size={35} />
              No deletion requests found.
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
              <Detail label="Account Type" value={selected.role} />
              <Detail label="Request Date" value={selected.date} />
              <Detail label="Reason" value={selected.reason} />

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
                  onClick={() => setConfirmAction({
                    id: selected.id,
                    status: "Rejected",
                  })}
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

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2.5 rounded-lg bg-gray-100 text-gray-700 font-semibold"
              >
                Cancel
              </button>

              <button
                onClick={() => updateStatus(
                  confirmAction.id,
                  confirmAction.status
                )}
                className={`flex-1 py-2.5 rounded-lg text-white font-semibold ${
                  confirmAction.status === "Approved"
                    ? "bg-[#00A63E] hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                Confirm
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
