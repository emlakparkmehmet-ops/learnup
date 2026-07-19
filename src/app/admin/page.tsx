"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  GraduationCap, 
  Users, 
  Award, 
  FileText, 
  TrendingUp, 
  LogOut, 
  Plus, 
  CheckCircle, 
  RefreshCw,
  X,
  Mail,
  Phone,
  Settings,
  Lock,
  BookOpen,
  AlertTriangle,
  UserPlus,
  Trash2,
  Edit2
} from "lucide-react";
import Link from "next/link";

export default function AdminControlTower() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"leads" | "users" | "cms">("leads");

  // Modals controls
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showCMSModal, setShowCMSModal] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<any>(null);

  // User form states
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT",
    phone: "",
    currentLevel: "A1",
    enrollmentTier: "Group",
    coachId: "",
    targetExam: "General",
  });

  // CMS form states
  const [cmsForm, setCmsForm] = useState({
    topicsCovered: "",
    assetsInput: "",
    assetsList: [] as string[],
  });

  const [actionStatus, setActionStatus] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const fetchAdminData = async () => {
    try {
      const res = await fetch("/api/admin");
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        setError("Failed to fetch admin console workspace.");
      }
    } catch (e) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create or Update User
  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);
    const method = editingUser ? "PUT" : "POST";
    const body = editingUser 
      ? { userId: editingUser.id, ...userForm }
      : userForm;

    try {
      const res = await fetch("/api/admin/user", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        setActionStatus({ success: true, message: resData.message });
        // Reset states
        setUserForm({
          name: "",
          email: "",
          password: "",
          role: "STUDENT",
          phone: "",
          currentLevel: "A1",
          enrollmentTier: "Group",
          coachId: "",
          targetExam: "General",
        });
        setEditingUser(null);
        fetchAdminData();
        setTimeout(() => {
          setShowUserModal(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: resData.error || "Operation failed." });
      }
    } catch (err) {
      setActionStatus({ success: false, message: "Connection error." });
    }
  };

  // Delete User
  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This action is irreversible.")) return;
    try {
      const res = await fetch(`/api/admin/user?userId=${userId}`, { method: "DELETE" });
      const resData = await res.json();
      if (res.ok && resData.success) {
        fetchAdminData();
      } else {
        alert(resData.error || "Deletion failed.");
      }
    } catch (e) {
      alert("Failed to delete user.");
    }
  };

  // Trigger User Edit Modal
  const startEditUser = (user: any) => {
    setEditingUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      password: "", // Skip password edits
      role: user.role,
      phone: user.phone || "",
      currentLevel: user.profile?.currentLevel || "A1",
      enrollmentTier: user.profile?.enrollmentTier || "Group",
      coachId: user.profile?.coachId || "",
      targetExam: user.profile?.targetExam || "General",
    });
    setShowUserModal(true);
  };

  // Trigger CMS Edit Modal
  const startEditWeek = (week: any) => {
    setSelectedWeek(week);
    let assets: string[] = [];
    try {
      assets = JSON.parse(week.digitalAssetsUrls);
    } catch (e) {
      assets = [];
    }
    setCmsForm({
      topicsCovered: week.topicsCovered,
      assetsInput: "",
      assetsList: assets,
    });
    setShowCMSModal(true);
  };

  const addAsset = () => {
    if (cmsForm.assetsInput.trim()) {
      setCmsForm((prev) => ({
        ...prev,
        assetsList: [...prev.assetsList, prev.assetsInput.trim()],
        assetsInput: "",
      }));
    }
  };

  const removeAsset = (index: number) => {
    setCmsForm((prev) => ({
      ...prev,
      assetsList: prev.assetsList.filter((_, i) => i !== index),
    }));
  };

  // Submit Content CMS edits
  const handleCMSSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWeek) return;
    setActionStatus(null);

    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekId: selectedWeek.id,
          topicsCovered: cmsForm.topicsCovered,
          digitalAssetsUrls: cmsForm.assetsList,
        }),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        setActionStatus({ success: true, message: "Curriculum timeline updated!" });
        fetchAdminData();
        setTimeout(() => {
          setShowCMSModal(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: resData.error || "Update failed." });
      }
    } catch (err) {
      setActionStatus({ success: false, message: "Connection error." });
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 text-white min-h-screen flex items-center justify-center flex-col">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading admin control tower...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-slate-950 text-white min-h-screen flex items-center justify-center flex-col p-4 text-center">
        <p className="text-red-400 mb-4 text-lg">{error || "Access Denied"}</p>
        <Link href="/login" className="bg-indigo-600 px-6 py-3 rounded-xl hover:bg-indigo-700 font-semibold text-sm transition-colors">
          Go back to Login
        </Link>
      </div>
    );
  }

  const { stats, users, leads, curriculum } = data;
  const teachers = users.filter((u: any) => u.role === "TEACHER");

  return (
    <div className="bg-slate-950 text-white min-h-screen font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                Learn Up Tower
              </span>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold leading-none mt-0.5">
                Admin Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">Administrator Terminal</p>
              <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">All access verified</p>
            </div>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-white p-2 rounded-lg bg-slate-900/50 hover:bg-slate-900 border border-slate-900 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <p className="text-xs uppercase font-bold text-slate-450">Active Users</p>
            <p className="text-3xl font-black text-white mt-3">{stats.totalUsers}</p>
            <div className="text-[11px] text-slate-400 mt-2">
              {stats.studentsCount} Students | {stats.teachersCount} Coaches
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <p className="text-xs uppercase font-bold text-slate-450">CRM Contacts</p>
            <p className="text-3xl font-black text-white mt-3">{stats.leadsCount}</p>
            <div className="text-[11px] text-indigo-400 mt-2">
              Total incoming leads
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <p className="text-xs uppercase font-bold text-slate-450">Claimed 50% Promos</p>
            <p className="text-3xl font-black text-emerald-400 mt-3">{stats.promoClaimedCount} / 3</p>
            <div className="text-[11px] text-slate-400 mt-2">
              {Math.max(0, 3 - stats.promoClaimedCount)} Promo slots left
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <p className="text-xs uppercase font-bold text-slate-450">Conversion Ratio</p>
            <p className="text-3xl font-black text-amber-500 mt-3">
              {stats.leadsCount > 0 ? `${Math.round((stats.studentsCount / stats.leadsCount) * 100)}%` : "0%"}
            </p>
            <div className="text-[11px] text-slate-400 mt-2">
              Lead to enrollment conversion
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="border-b border-slate-900 flex space-x-6">
          <button
            onClick={() => setActiveTab("leads")}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === "leads" ? "border-indigo-500 text-white font-bold" : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            CRM leads & Discounts ({leads.length})
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === "users" ? "border-indigo-500 text-white font-bold" : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            User & Access Governance ({users.length})
          </button>
          <button
            onClick={() => setActiveTab("cms")}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === "cms" ? "border-indigo-500 text-white font-bold" : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            Content CMS
          </button>
        </div>

        {/* Tab 1: Leads list */}
        {activeTab === "leads" && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold">Incoming Registration Leads</h3>
                <p className="text-xs text-slate-400">Claims for the 50% discount are automatically locked for the first 3 leads</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 text-slate-450 text-xs font-bold uppercase tracking-wider">
                    <th className="pb-3 pl-2">Lead Name</th>
                    <th className="pb-3">Contact Email</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Submitted Message</th>
                    <th className="pb-3">Promo Claims</th>
                    <th className="pb-3 pr-2 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60">
                  {leads.map((lead: any) => (
                    <tr key={lead.id} className="hover:bg-slate-855/30 transition-colors">
                      <td className="py-4 pl-2 font-semibold text-slate-200">{lead.name}</td>
                      <td className="py-4 text-slate-300">{lead.email}</td>
                      <td className="py-4">
                        <a href={`tel:${lead.phone}`} className="hover:underline flex items-center text-indigo-400 font-mono text-xs">
                          <Phone className="h-3.5 w-3.5 mr-1" />
                          {lead.phone}
                        </a>
                      </td>
                      <td className="py-4 text-slate-400 text-xs max-w-xs truncate" title={lead.message}>
                        {lead.message || "—"}
                      </td>
                      <td className="py-4">
                        {lead.claimedPromo ? (
                          <span className="bg-emerald-950 border border-emerald-800 text-emerald-400 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                            Locked 50% Off
                          </span>
                        ) : (
                          <span className="bg-slate-950 border border-slate-850 text-slate-500 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                            Standard
                          </span>
                        )}
                      </td>
                      <td className="py-4 pr-2 text-right text-xs text-slate-500">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: User Governance */}
        {activeTab === "users" && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold">User Registrations</h3>
                <p className="text-xs text-slate-400">Central user records, role mapping, and coach alignment</p>
              </div>
              <button
                onClick={() => {
                  setEditingUser(null);
                  setUserForm({
                    name: "",
                    email: "",
                    password: "",
                    role: "STUDENT",
                    phone: "",
                    currentLevel: "A1",
                    enrollmentTier: "Group",
                    coachId: "",
                    targetExam: "General",
                  });
                  setShowUserModal(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center shadow-lg transition-colors"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add User Record
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 text-slate-450 text-xs font-bold uppercase tracking-wider">
                    <th className="pb-3 pl-2">Name & Contact</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Level Track</th>
                    <th className="pb-3">Enrolled Tier</th>
                    <th className="pb-3">Assigned Coach</th>
                    <th className="pb-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60">
                  {users.map((user: any) => {
                    const coachUser = user.profile?.coachId 
                      ? teachers.find((t: any) => t.id === user.profile.coachId)
                      : null;

                    return (
                      <tr key={user.id} className="hover:bg-slate-855/30 transition-colors">
                        <td className="py-4 pl-2 font-semibold">
                          <p className="text-slate-200">{user.name}</p>
                          <p className="text-xs text-slate-500 font-normal">{user.email}</p>
                        </td>
                        <td className="py-4">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            user.role === "ADMIN" ? "bg-red-950 border border-red-800 text-red-400" :
                            user.role === "TEACHER" ? "bg-violet-950 border border-violet-800 text-violet-400" :
                            "bg-indigo-950 border border-indigo-800 text-indigo-400"
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4 font-mono text-xs text-slate-300">
                          {user.profile?.currentLevel || "—"}
                        </td>
                        <td className="py-4 text-slate-300">
                          {user.profile?.enrollmentTier || "—"}
                        </td>
                        <td className="py-4 text-xs text-slate-400">
                          {coachUser ? coachUser.name : (user.role === "STUDENT" ? "Unassigned" : "—")}
                        </td>
                        <td className="py-4 pr-2 text-right">
                          <button
                            onClick={() => startEditUser(user)}
                            className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-950 border border-slate-850 hover:border-slate-700 mr-2 transition-colors inline-flex"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-400 hover:text-red-300 p-1.5 rounded-lg bg-slate-950 border border-slate-850 hover:border-red-950 transition-colors inline-flex"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Content CMS */}
        {activeTab === "cms" && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold">Content CMS Timelines</h3>
                <p className="text-xs text-slate-400">Update curriculum week topics, description letters, and digital assets paths</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* A1-A2 Timeline */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase font-black text-indigo-400 border-b border-slate-800 pb-2">A1-A2 Timeline Tracks</h4>
                <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
                  {curriculum.filter((c: any) => c.level === "A1-A2").map((w: any) => (
                    <div key={w.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex justify-between items-center">
                      <div className="truncate pr-4">
                        <span className="text-[10px] font-black text-indigo-400">Week {w.weekNumber}</span>
                        <p className="text-xs text-slate-400 mt-1 truncate max-w-sm">{w.topicsCovered}</p>
                      </div>
                      <button
                        onClick={() => startEditWeek(w)}
                        className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors shrink-0"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* B1-B2 Timeline */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase font-black text-indigo-400 border-b border-slate-800 pb-2">B1-B2 Timeline Tracks</h4>
                <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
                  {curriculum.filter((c: any) => c.level === "B1-B2").map((w: any) => (
                    <div key={w.id} className="bg-slate-950 border border-slate-855 p-4 rounded-xl flex justify-between items-center">
                      <div className="truncate pr-4">
                        <span className="text-[10px] font-black text-indigo-400">Week {w.weekNumber}</span>
                        <p className="text-xs text-slate-400 mt-1 truncate max-w-sm">{w.topicsCovered}</p>
                      </div>
                      <button
                        onClick={() => startEditWeek(w)}
                        className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors shrink-0"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Edit / Creation Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-lg w-full relative shadow-2xl space-y-6">
            <button 
              onClick={() => setShowUserModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800 border border-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] uppercase font-black text-indigo-400">User Access Board</span>
              <h3 className="text-xl font-bold mt-1">
                {editingUser ? "Edit User Record" : "Create New User"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">Configure account access parameters</p>
            </div>

            {actionStatus && (
              <div className={`p-3 rounded-xl border text-xs font-semibold ${
                actionStatus.success ? "bg-emerald-950/60 border-emerald-800 text-emerald-300" : "bg-red-950/60 border-red-800 text-red-300"
              }`}>
                {actionStatus.message}
              </div>
            )}

            <form onSubmit={handleUserSubmit} className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Name</label>
                  <input
                    type="text"
                    required
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Email</label>
                  <input
                    type="email"
                    required
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Password</label>
                  <input
                    type="password"
                    required
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">System Role</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  >
                    <option value="STUDENT">STUDENT</option>
                    <option value="TEACHER">TEACHER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Phone</label>
                  <input
                    type="tel"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>
              </div>

              {userForm.role === "STUDENT" && (
                <div className="border-t border-slate-850 pt-4 space-y-4">
                  <span className="text-[10px] uppercase font-bold text-indigo-400 block">Student profile params</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Current CEFR Level</label>
                      <select
                        value={userForm.currentLevel}
                        onChange={(e) => setUserForm({ ...userForm, currentLevel: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                      >
                        <option value="A1">A1 Beginner</option>
                        <option value="A2">A2 Upper-Beginner</option>
                        <option value="B1">B1 Intermediate</option>
                        <option value="B2">B2 Upper-Intermediate</option>
                        <option value="C1">C1 Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Enrollment Tier</label>
                      <select
                        value={userForm.enrollmentTier}
                        onChange={(e) => setUserForm({ ...userForm, enrollmentTier: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-855 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                      >
                        <option value="Group">Group Program</option>
                        <option value="Private-16">Private 16-Hours Tier</option>
                        <option value="Private-24">Private 24-Hours Tier</option>
                        <option value="Private-32">Private 32-Hours Tier</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Assign Coach</label>
                      <select
                        value={userForm.coachId}
                        onChange={(e) => setUserForm({ ...userForm, coachId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                      >
                        <option value="">-- Unassigned --</option>
                        {teachers.map((teacher: any) => (
                          <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Target Checkpoint</label>
                      <select
                        value={userForm.targetExam}
                        onChange={(e) => setUserForm({ ...userForm, targetExam: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                      >
                        <option value="General">General English</option>
                        <option value="IELTS">IELTS Prep</option>
                        <option value="TOEFL">TOEFL Prep</option>
                        <option value="PTE">PTE Prep</option>
                        <option value="SAT">SAT Prep</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-3.5 rounded-xl text-sm transition-all shadow-lg"
              >
                {editingUser ? "Save User Account" : "Register Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Content CMS Edit Modal */}
      {showCMSModal && selectedWeek && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-lg w-full relative shadow-2xl space-y-6">
            <button 
              onClick={() => setShowCMSModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800 border border-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] uppercase font-black text-indigo-400">{selectedWeek.level} track CMS</span>
              <h3 className="text-xl font-bold mt-1">Edit Week {selectedWeek.weekNumber} Timeline</h3>
              <p className="text-xs text-slate-400 mt-1">Configure syllabi topics and assets</p>
            </div>

            {actionStatus && (
              <div className={`p-3 rounded-xl border text-xs font-semibold ${
                actionStatus.success ? "bg-emerald-950/60 border-emerald-800 text-emerald-300" : "bg-red-950/60 border-red-800 text-red-300"
              }`}>
                {actionStatus.message}
              </div>
            )}

            <form onSubmit={handleCMSSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Focus Topics Description</label>
                <textarea
                  rows={4}
                  required
                  value={cmsForm.topicsCovered}
                  onChange={(e) => setCmsForm({ ...cmsForm, topicsCovered: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Attach Asset File</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={cmsForm.assetsInput}
                    onChange={(e) => setCmsForm({ ...cmsForm, assetsInput: e.target.value })}
                    className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white font-mono text-xs"
                    placeholder="e.g. Grammar_Handout.pdf"
                  />
                  <button
                    type="button"
                    onClick={addAsset}
                    className="bg-indigo-600 hover:bg-indigo-700 p-3 rounded-xl transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>

                {cmsForm.assetsList.length > 0 && (
                  <div className="mt-3 space-y-1.5 max-h-[100px] overflow-y-auto p-1">
                    {cmsForm.assetsList.map((asset, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg text-xs">
                        <span className="font-mono text-[11px]">{asset}</span>
                        <button
                          type="button"
                          onClick={() => removeAsset(idx)}
                          className="text-red-400 hover:text-red-300 font-bold ml-2"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-3.5 rounded-xl text-sm transition-all shadow-lg"
              >
                Save Timeline Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
