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
  ChevronRight, 
  Calendar, 
  Flame, 
  RefreshCw,
  X,
  Mail,
  Phone
} from "lucide-react";
import Link from "next/link";

export default function TeacherCockpit() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Modal controls
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Form states: Grading
  const [gradeForm, setGradeForm] = useState({
    examId: "",
    grammarScore: "",
    readingScore: "",
    vocabularyScore: "",
  });

  // Form states: Coaching Report
  const [reportForm, setReportForm] = useState({
    monthIndex: "1",
    behavioralFeedback: "",
    milestoneInput: "",
    milestones: [] as string[],
  });

  const [actionStatus, setActionStatus] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const fetchTeacherData = async () => {
    try {
      const res = await fetch("/api/teacher");
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
        // Default select first student if available
        if (payload.roster && payload.roster.length > 0) {
          setSelectedStudent(payload.roster[0]);
        }
      } else {
        setError("Failed to fetch teacher portal workspace.");
      }
    } catch (e) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherData();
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

  // Add Milestone to report list
  const addMilestone = () => {
    if (reportForm.milestoneInput.trim()) {
      setReportForm((prev) => ({
        ...prev,
        milestones: [...prev.milestones, prev.milestoneInput.trim()],
        milestoneInput: "",
      }));
    }
  };

  const removeMilestone = (index: number) => {
    setReportForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  // Submit coaching log
  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setActionStatus(null);

    try {
      const res = await fetch("/api/teacher/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudent.id,
          monthIndex: reportForm.monthIndex,
          behavioralFeedback: reportForm.behavioralFeedback,
          targetMilestones: reportForm.milestones,
        }),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        setActionStatus({ success: true, message: "Coaching report published!" });
        setReportForm({ monthIndex: "1", behavioralFeedback: "", milestoneInput: "", milestones: [] });
        // Refresh roster
        const refRes = await fetch("/api/teacher");
        if (refRes.ok) {
          const refPayload = await refRes.json();
          setData(refPayload);
          // Keep active student selected but updated
          const updatedStudent = refPayload.roster.find((s: any) => s.id === selectedStudent.id);
          setSelectedStudent(updatedStudent || refPayload.roster[0]);
        }
        setTimeout(() => {
          setShowReportModal(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: resData.error || "Publishing failed." });
      }
    } catch (err) {
      setActionStatus({ success: false, message: "Connection error occurred." });
    }
  };

  // Submit exam grades
  const handleRecordGrades = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setActionStatus(null);

    try {
      const res = await fetch("/api/teacher/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudent.id,
          examId: gradeForm.examId,
          grammarScore: gradeForm.grammarScore,
          readingScore: gradeForm.readingScore,
          vocabularyScore: gradeForm.vocabularyScore,
        }),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        setActionStatus({ success: true, message: "Exam scores saved successfully!" });
        setGradeForm({ examId: "", grammarScore: "", readingScore: "", vocabularyScore: "" });
        // Refresh roster
        const refRes = await fetch("/api/teacher");
        if (refRes.ok) {
          const refPayload = await refRes.json();
          setData(refPayload);
          const updatedStudent = refPayload.roster.find((s: any) => s.id === selectedStudent.id);
          setSelectedStudent(updatedStudent || refPayload.roster[0]);
        }
        setTimeout(() => {
          setShowGradeModal(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: resData.error || "Grading failed." });
      }
    } catch (err) {
      setActionStatus({ success: false, message: "Connection error occurred." });
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 text-white min-h-screen flex items-center justify-center flex-col">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading coaching dashboard...</p>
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

  const { coach, roster, mockExams } = data;

  // Chart Coordinates for Selected Student
  const chartPoints = selectedStudent && selectedStudent.examResults
    ? [...selectedStudent.examResults].reverse().map((r: any, idx: number) => ({
        x: 60 + idx * 140,
        grammar: 220 - (r.grammarScore / 100) * 160,
        reading: 220 - (r.readingScore / 100) * 160,
        vocab: 220 - (r.vocabularyScore / 100) * 160,
        label: `Exam ${idx + 1}`,
      }))
    : [];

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
                Learn Up Cockpit
              </span>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold leading-none mt-0.5">
                Teacher Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{coach.name}</p>
              <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Cohort Lead Coach</p>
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

      {/* Content grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Roster Overview column */}
        <section className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold">Assigned Student Cohort</h3>
                <p className="text-xs text-slate-400">Total active enrollments: {roster.length}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="pb-3 pl-2">Name</th>
                    <th className="pb-3">Level</th>
                    <th className="pb-3">Streak</th>
                    <th className="pb-3 text-center">Avg Score</th>
                    <th className="pb-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60">
                  {roster.map((student: any) => {
                    const isSelected = selectedStudent?.id === student.id;
                    return (
                      <tr 
                        key={student.id}
                        className={`transition-colors cursor-pointer group ${
                          isSelected ? "bg-indigo-950/20 text-white" : "hover:bg-slate-850/40 text-slate-300"
                        }`}
                        onClick={() => setSelectedStudent(student)}
                      >
                        <td className="py-4 pl-2 font-semibold">
                          <p className="text-sm">{student.name}</p>
                          <p className="text-xs text-slate-500 font-normal">{student.email}</p>
                        </td>
                        <td className="py-4 font-mono text-xs">{student.currentLevel}</td>
                        <td className="py-4">
                          <span className="flex items-center text-xs">
                            <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-500 mr-1" />
                            {student.streakCount} days
                          </span>
                        </td>
                        <td className="py-4 text-center font-bold text-indigo-400">
                          {student.avgScore > 0 ? `${student.avgScore}%` : "—"}
                        </td>
                        <td className="py-4 pr-2 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudent(student);
                              setShowGradeModal(true);
                            }}
                            className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-[10px] uppercase tracking-wider font-bold py-1.5 px-3 rounded-lg mr-2 transition-colors"
                          >
                            Grade
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudent(student);
                              setShowReportModal(true);
                            }}
                            className="bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase tracking-wider font-bold py-1.5 px-3 rounded-lg transition-colors"
                          >
                            Report
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Selected student breakdown details column */}
        <aside className="lg:col-span-1 space-y-6">
          {selectedStudent ? (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-950 border border-indigo-900 flex items-center justify-center text-indigo-400 font-bold text-lg">
                    {selectedStudent.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-snug">{selectedStudent.name}</h3>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-black">{selectedStudent.currentLevel} | {selectedStudent.enrollmentTier}</p>
                  </div>
                </div>

                <div className="space-y-3.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Streak Count:</span>
                    <span className="font-semibold text-orange-500 flex items-center">
                      <Flame className="h-4 w-4 mr-1 fill-orange-500" />
                      {selectedStudent.streakCount} Days Active
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target Checkpoint:</span>
                    <span className="font-semibold text-emerald-400">{selectedStudent.targetExam}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone Contact:</span>
                    <a href={`tel:${selectedStudent.phone}`} className="font-semibold hover:underline flex items-center text-indigo-400">
                      <Phone className="h-3.5 w-3.5 mr-1" />
                      {selectedStudent.phone || "—"}
                    </a>
                  </div>
                </div>
              </div>

              {/* Score variation line chart */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-4">Exam Performance Trends</h4>
                {chartPoints.length > 0 ? (
                  <svg className="w-full h-[180px] bg-slate-950/40 border border-slate-800/40 rounded-xl p-2">
                    <line x1="50" y1="40" x2="300" y2="40" stroke="#1e293b" strokeDasharray="3" />
                    <line x1="50" y1="100" x2="300" y2="100" stroke="#1e293b" strokeDasharray="3" />
                    <line x1="50" y1="160" x2="300" y2="160" stroke="#1e293b" />

                    <text x="35" y="45" fill="#64748b" className="text-[9px] font-bold">100%</text>
                    <text x="35" y="105" fill="#64748b" className="text-[9px] font-bold">50%</text>

                    {/* Grammar path */}
                    <path
                      d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.grammar}`).join(" L ")}`}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="2"
                    />
                    {/* Reading path */}
                    <path
                      d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.reading}`).join(" L ")}`}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    {/* Vocab path */}
                    <path
                      d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.vocab}`).join(" L ")}`}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                  </svg>
                ) : (
                  <div className="h-[140px] border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 text-xs">
                    No mock exams completed yet.
                  </div>
                )}
              </div>

              {/* Coaching Feedback history */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-xs uppercase font-bold text-slate-400">Coaching log updates</h4>
                <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                  {selectedStudent.reports && selectedStudent.reports.length > 0 ? (
                    selectedStudent.reports.map((report: any) => (
                      <div key={report.id} className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-2">
                        <div className="flex justify-between text-[10px] font-black text-indigo-400">
                          <span>Month {report.monthIndex} Growth Map</span>
                          <span className="text-slate-600">{new Date(report.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          &quot;{report.behavioralFeedback.substring(0, 100)}...&quot;
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 py-4 text-center">No reports uploaded yet.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[300px] bg-slate-900 border border-slate-850 border-dashed rounded-3xl flex items-center justify-center text-slate-500 text-sm">
              Select a student to view stats details
            </div>
          )}
        </aside>
      </div>

      {/* Modal 1: Grade Inputting Matrix */}
      {showGradeModal && selectedStudent && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-md w-full relative shadow-2xl space-y-6">
            <button 
              onClick={() => setShowGradeModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800 border border-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] uppercase font-black text-indigo-400">Mock evaluation matrix</span>
              <h3 className="text-xl font-bold mt-1">Record Mock Results</h3>
              <p className="text-xs text-slate-400 mt-1">Enter scores for {selectedStudent.name}</p>
            </div>

            {actionStatus && (
              <div className={`p-3 rounded-xl border text-xs font-semibold ${
                actionStatus.success ? "bg-emerald-950/60 border-emerald-800 text-emerald-300" : "bg-red-950/60 border-red-800 text-red-300"
              }`}>
                {actionStatus.message}
              </div>
            )}

            <form onSubmit={handleRecordGrades} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Select Mock Exam</label>
                <select
                  required
                  value={gradeForm.examId}
                  onChange={(e) => setGradeForm({ ...gradeForm, examId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-colors text-white"
                >
                  <option value="">-- Choose Exam --</option>
                  {mockExams.map((exam: any) => (
                    <option key={exam.id} value={exam.id}>{exam.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Grammar</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={gradeForm.grammarScore}
                    onChange={(e) => setGradeForm({ ...gradeForm, grammarScore: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-center focus:border-indigo-500 focus:outline-none text-white font-mono"
                    placeholder="85"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Reading</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={gradeForm.readingScore}
                    onChange={(e) => setGradeForm({ ...gradeForm, readingScore: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-center focus:border-indigo-500 focus:outline-none text-white font-mono"
                    placeholder="90"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Vocab</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={gradeForm.vocabularyScore}
                    onChange={(e) => setGradeForm({ ...gradeForm, vocabularyScore: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-center focus:border-indigo-500 focus:outline-none text-white font-mono"
                    placeholder="80"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-3.5 rounded-xl text-sm transition-all shadow-lg"
              >
                Record Evaluation Grades
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Publish Coaching Growth report */}
      {showReportModal && selectedStudent && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-lg w-full relative shadow-2xl space-y-6">
            <button 
              onClick={() => setShowReportModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-800 border border-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] uppercase font-black text-indigo-400">Student milestones editor</span>
              <h3 className="text-xl font-bold mt-1">Publish Growth Report</h3>
              <p className="text-xs text-slate-400 mt-1">Submit feedback log for {selectedStudent.name}</p>
            </div>

            {actionStatus && (
              <div className={`p-3 rounded-xl border text-xs font-semibold ${
                actionStatus.success ? "bg-emerald-950/60 border-emerald-800 text-emerald-300" : "bg-red-950/60 border-red-800 text-red-300"
              }`}>
                {actionStatus.message}
              </div>
            )}

            <form onSubmit={handlePublishReport} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Month Index</label>
                <select
                  value={reportForm.monthIndex}
                  onChange={(e) => setReportForm({ ...reportForm, monthIndex: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                >
                  <option value="1">Month 1 (Intro Checkpoint)</option>
                  <option value="2">Month 2 (Midpoint Checkpoint)</option>
                  <option value="3">Month 3 (Pre-Exam Checkpoint)</option>
                  <option value="4">Month 4 (Graduation Checkpoint)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Feedback & Behavioral Letter</label>
                <textarea
                  rows={4}
                  required
                  value={reportForm.behavioralFeedback}
                  onChange={(e) => setReportForm({ ...reportForm, behavioralFeedback: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                  placeholder="Provide structured feedback on grammar points, speaking participation, or attendance patterns..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Add Milestone Target</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={reportForm.milestoneInput}
                    onChange={(e) => setReportForm({ ...reportForm, milestoneInput: e.target.value })}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none text-white"
                    placeholder="e.g. Master conditionals by W8"
                  />
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="bg-indigo-600 hover:bg-indigo-700 p-3 rounded-xl transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>

                {reportForm.milestones.length > 0 && (
                  <div className="mt-3 space-y-1.5 max-h-[100px] overflow-y-auto p-1">
                    {reportForm.milestones.map((m, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg text-xs">
                        <span>{m}</span>
                        <button
                          type="button"
                          onClick={() => removeMilestone(idx)}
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
                Publish Monthly Growth Letter
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
