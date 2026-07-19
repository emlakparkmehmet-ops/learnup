"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  GraduationCap, 
  Flame, 
  BookOpen, 
  Award, 
  Calendar, 
  FileText, 
  TrendingUp, 
  PlayCircle, 
  Download, 
  CheckCircle, 
  User, 
  Clock, 
  LogOut, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Video,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCode,
  FileCheck
} from "lucide-react";

export default function StudentDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "curriculum" | "exams" | "speaking" | "coaching">("dashboard");

  // State for syllabus track selection
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  
  // State for Flashcards
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredWords, setMasteredWords] = useState<string[]>([]);

  // State for Exam Simulator
  const [activeExam, setActiveExam] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [examResultData, setExamResultData] = useState<any>(null);
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);

  // Certificate Modal State
  const [showCertificate, setShowCertificate] = useState(false);

  // Fetch student data on mount
  const fetchStudentData = async () => {
    try {
      const res = await fetch("/api/student");
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        setError("Failed to load student profile");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  // Timer for active exam
  useEffect(() => {
    if (activeExam && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            autoSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [activeExam, timeLeft]);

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

  // speaking club booking toggler
  const handleToggleBooking = async (sessionId: string) => {
    try {
      const res = await fetch("/api/student/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        fetchStudentData(); // Refresh UI data
      } else {
        alert(resData.error || "Booking failed");
      }
    } catch (e) {
      alert("Failed to toggle booking session");
    }
  };

  // Exam simulator trigger
  const startExam = (exam: any) => {
    setActiveExam(exam);
    setAnswers({});
    setTimeLeft(exam.durationMinutes * 60);
    setExamResultData(null);
  };

  const selectAnswer = (questionId: string, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const autoSubmitExam = () => {
    submitExam();
  };

  const submitExam = async () => {
    if (!activeExam) return;
    setIsSubmittingExam(true);
    try {
      const res = await fetch("/api/student/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: activeExam.id,
          answers,
        }),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        setExamResultData(resData.scores);
        // Refresh profile stats
        fetchStudentData();
      } else {
        alert(resData.error || "Submission failed");
      }
    } catch (err) {
      alert("Failed to submit exam");
    } finally {
      setIsSubmittingExam(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 text-white min-h-screen flex items-center justify-center flex-col">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading student workspace...</p>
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

  const { profile, curriculum, vocabulary, exams, examResults, speakingSessions, coachingReports } = data;

  // Vocabulary filtered by active selected week
  const activeVocabWords = vocabulary.filter((v: any) => v.weekNumber === selectedWeek);

  // SVG Chart Calculation
  // We plot Grammar, Reading, Vocabulary scores over dates
  const chartPoints = examResults.map((r: any, idx: number) => ({
    x: 60 + idx * 160,
    grammar: 220 - (r.grammarScore / 100) * 160,
    reading: 220 - (r.readingScore / 100) * 160,
    vocab: 220 - (r.vocabularyScore / 100) * 160,
    label: `Exam ${idx + 1}`,
  }));

  const activeWeekCurriculum = curriculum.find((c: any) => c.weekNumber === selectedWeek) || {
    topicsCovered: "Course curriculum overview details.",
    digitalAssetsUrls: "[]"
  };

  let syllabusAssets: string[] = [];
  try {
    syllabusAssets = JSON.parse(activeWeekCurriculum.digitalAssetsUrls);
  } catch (e) {
    syllabusAssets = [];
  }

  return (
    <div className="bg-slate-950 text-white min-h-screen font-sans flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                Learn Up Portal
              </span>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold leading-none mt-0.5">
                Student Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{profile.name}</p>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-black">Level: {profile.currentLevel}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 font-bold">
              {profile.name[0]}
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

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-orange-500/10 p-2 rounded-xl border border-orange-500/20">
                <Flame className="h-6 w-6 text-orange-500 fill-orange-500 animate-pulse" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none">Active Streak</p>
                <p className="text-lg font-black text-white">{profile.streakCount} Days Active</p>
              </div>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "dashboard" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <TrendingUp className="h-4.5 w-4.5" />
                <span>Dashboard & Progress</span>
              </button>
              <button
                onClick={() => setActiveTab("curriculum")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "curriculum" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <BookOpen className="h-4.5 w-4.5" />
                <span>Curriculum & Vocab</span>
              </button>
              <button
                onClick={() => setActiveTab("exams")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "exams" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <FileText className="h-4.5 w-4.5" />
                <span>Exam Simulator</span>
              </button>
              <button
                onClick={() => setActiveTab("speaking")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "speaking" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <Calendar className="h-4.5 w-4.5" />
                <span>Speaking Club</span>
              </button>
              <button
                onClick={() => setActiveTab("coaching")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "coaching" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <Award className="h-4.5 w-4.5" />
                <span>Coaching & Award</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Summary Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h4 className="text-xs uppercase font-bold tracking-widest text-slate-400">Class Details</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">CEFR Track:</span>
                <span className="font-semibold">{profile.levelGroup}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Enrolled Tier:</span>
                <span className="font-semibold">{profile.enrollmentTier}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Language Coach:</span>
                <span className="font-semibold text-indigo-400">{profile.coachName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Target Checkpoint:</span>
                <span className="font-semibold text-emerald-400">{profile.targetExam}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Tab Content Display Area */}
        <main className="lg:col-span-3 space-y-8">

          {/* 1. Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              {/* Welcome Alert */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-900/60 p-6 sm:p-8 rounded-3xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />
                <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">Welcome back, {profile.name}!</h2>
                <p className="text-slate-400 text-sm sm:text-base max-w-xl">
                  You are studying the <span className="text-indigo-400 font-bold">{profile.levelGroup}</span> curriculum with personal coach <span className="text-indigo-400 font-bold">{profile.coachName}</span>. Your vocabulary bank lists {vocabulary.length} total words.
                </p>
                <div className="flex items-center space-x-3 mt-6">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Ongoing Term active</p>
                </div>
              </div>

              {/* Progress Counters Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                  <p className="text-xs uppercase font-bold text-slate-400">Mock Exams Completed</p>
                  <p className="text-3xl font-black text-white mt-4">{examResults.length}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                  <p className="text-xs uppercase font-bold text-slate-400">Active Streak Count</p>
                  <p className="text-3xl font-black text-orange-500 mt-4 flex items-center">
                    🔥 {profile.streakCount} Days
                  </p>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                  <p className="text-xs uppercase font-bold text-slate-400">Avg. Mock Exam Score</p>
                  <p className="text-3xl font-black text-emerald-400 mt-4">
                    {examResults.length > 0
                      ? `${Math.round(examResults.reduce((acc: number, cur: any) => acc + cur.overallScore, 0) / examResults.length)}%`
                      : "N/A"}
                  </p>
                </div>
              </div>

              {/* Custom SVG performance chart */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold">Skills Analytics Trend</h3>
                    <p className="text-xs text-slate-400">Mock exam score variation across grammar, reading, and vocabulary</p>
                  </div>
                  <div className="flex space-x-4 text-xs">
                    <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mr-1.5" /> Grammar</span>
                    <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" /> Reading</span>
                    <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5" /> Vocab</span>
                  </div>
                </div>

                {chartPoints.length > 0 ? (
                  <div className="relative w-full overflow-x-auto">
                    <svg className="w-full min-w-[500px] h-[260px] bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4">
                      {/* Grid Lines */}
                      <line x1="50" y1="60" x2="450" y2="60" stroke="#1e293b" strokeDasharray="4" />
                      <line x1="50" y1="140" x2="450" y2="140" stroke="#1e293b" strokeDasharray="4" />
                      <line x1="50" y1="220" x2="450" y2="220" stroke="#1e293b" />

                      {/* Y-Axis Labels */}
                      <text x="35" y="65" fill="#64748b" className="text-[10px] font-bold">100%</text>
                      <text x="35" y="145" fill="#64748b" className="text-[10px] font-bold">50%</text>
                      <text x="35" y="225" fill="#64748b" className="text-[10px] font-bold">0%</text>

                      {/* X-Axis Labels */}
                      {chartPoints.map((pt: any, idx: number) => (
                        <text key={idx} x={pt.x} y="245" fill="#64748b" className="text-[10px] font-bold text-center" textAnchor="middle">
                          {pt.label}
                        </text>
                      ))}

                      {/* Grammar Line & Dots */}
                      <path
                        d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.grammar}`).join(" L ")}`}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {chartPoints.map((pt: any, idx: number) => (
                        <circle key={`g-${idx}`} cx={pt.x} cy={pt.grammar} r="5" fill="#6366f1" stroke="#020617" strokeWidth="2" />
                      ))}

                      {/* Reading Line & Dots */}
                      <path
                        d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.reading}`).join(" L ")}`}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {chartPoints.map((pt: any, idx: number) => (
                        <circle key={`r-${idx}`} cx={pt.x} cy={pt.reading} r="5" fill="#10b981" stroke="#020617" strokeWidth="2" />
                      ))}

                      {/* Vocabulary Line & Dots */}
                      <path
                        d={`M ${chartPoints.map((pt: any) => `${pt.x} ${pt.vocab}`).join(" L ")}`}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {chartPoints.map((pt: any, idx: number) => (
                        <circle key={`v-${idx}`} cx={pt.x} cy={pt.vocab} r="5" fill="#f59e0b" stroke="#020617" strokeWidth="2" />
                      ))}
                    </svg>
                  </div>
                ) : (
                  <div className="h-[200px] border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 text-sm">
                    Complete mock exams to visualize score variations here.
                  </div>
                )}
              </div>

              {/* Upcoming Session Reminder */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-indigo-950/60 p-3 rounded-xl border border-indigo-900">
                    <Video className="h-6 w-6 text-indigo-400" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black text-indigo-400">Classroom Cue</span>
                    <h4 className="font-bold text-base mt-0.5">Live Speaking / Lecture Portal</h4>
                    <p className="text-sm text-slate-400 mt-1">Connect directly to Zoom classes mapped by your designated coach.</p>
                  </div>
                </div>
                <a
                  href="https://zoom.us"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-6 py-3 rounded-xl flex items-center justify-center shrink-0"
                >
                  Join Zoom Lesson
                  <ExternalLink className="h-4 w-4 ml-2" />
                </a>
              </div>
            </div>
          )}

          {/* 2. Curriculum & Vocabulary Tab */}
          {activeTab === "curriculum" && (
            <div className="space-y-8">
              {/* Weeks Navigation Deck */}
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl">
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-3 px-2">Select Active Week</h4>
                <div className="flex flex-wrap gap-2 max-h-[140px] overflow-y-auto p-1 scrollbar-thin">
                  {curriculum.map((w: any) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        setSelectedWeek(w.weekNumber);
                        setCurrentFlashcardIndex(0);
                        setIsFlipped(false);
                      }}
                      className={`h-10 w-10 text-xs font-black rounded-lg transition-all ${
                        selectedWeek === w.weekNumber
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      W{w.weekNumber}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Week Curriculum Data */}
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <span className="text-xs uppercase font-black text-indigo-400">Week {selectedWeek} Syllabus</span>
                  <h3 className="text-xl font-bold mt-1">Focus Topics & Core Grammar</h3>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {activeWeekCurriculum.topicsCovered}
                </p>

                <div>
                  <h4 className="text-xs uppercase font-bold text-slate-400 mb-3">Course Handouts & Resources</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {syllabusAssets.length > 0 ? (
                      syllabusAssets.map((asset: string, idx: number) => (
                        <a
                          key={idx}
                          href="#"
                          onClick={(e) => { e.preventDefault(); alert(`Downloading digital resource: ${asset}`); }}
                          className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl hover:border-indigo-500/50 transition-colors group"
                        >
                          <span className="text-sm font-medium text-slate-300 group-hover:text-white truncate">{asset}</span>
                          <Download className="h-4.5 w-4.5 text-slate-400 group-hover:text-indigo-400" />
                        </a>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No assets listed for this week.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quizlet Style Flashcards Widget */}
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
                <div className="border-b border-slate-800 pb-4 mb-6">
                  <h3 className="text-lg font-bold">Vocabulary Flashcards (Week {selectedWeek})</h3>
                  <p className="text-xs text-slate-400">Click to flip the card, mark words as mastered, and track progress.</p>
                </div>

                {activeVocabWords.length > 0 ? (
                  <div className="max-w-md mx-auto space-y-6">
                    {/* Card container */}
                    <div 
                      onClick={() => setIsFlipped(!isFlipped)}
                      className={`min-h-[220px] bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center items-center text-center cursor-pointer select-none transition-all duration-300 hover:border-indigo-500/40 relative shadow-inner ${
                        isFlipped ? "bg-indigo-950/10 border-indigo-900/50" : ""
                      }`}
                    >
                      {/* Progress Index Badge */}
                      <span className="absolute top-4 right-4 text-[10px] uppercase font-bold text-slate-500">
                        {currentFlashcardIndex + 1} / {activeVocabWords.length}
                      </span>

                      {!isFlipped ? (
                        <div>
                          <h4 className="text-2xl font-black text-white">{activeVocabWords[currentFlashcardIndex].word}</h4>
                          <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold block mt-2">Click to flip</span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-sm font-semibold text-indigo-300">
                            {activeVocabWords[currentFlashcardIndex].definition}
                          </p>
                          <p className="text-xs text-slate-400 italic">
                            &quot;{activeVocabWords[currentFlashcardIndex].sampleSentence}&quot;
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Card Actions */}
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => {
                          setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                          setIsFlipped(false);
                        }}
                        disabled={currentFlashcardIndex === 0}
                        className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        onClick={() => {
                          const word = activeVocabWords[currentFlashcardIndex].word;
                          if (masteredWords.includes(word)) {
                            setMasteredWords((prev) => prev.filter((w) => w !== word));
                          } else {
                            setMasteredWords((prev) => [...prev, word]);
                          }
                        }}
                        className={`text-xs font-bold px-4 py-2 rounded-lg border transition-all ${
                          masteredWords.includes(activeVocabWords[currentFlashcardIndex].word)
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {masteredWords.includes(activeVocabWords[currentFlashcardIndex].word)
                          ? "✓ Mastered"
                          : "Mark Mastered"}
                      </button>

                      <button
                        onClick={() => {
                          setCurrentFlashcardIndex((prev) => Math.min(activeVocabWords.length - 1, prev + 1));
                          setIsFlipped(false);
                        }}
                        disabled={currentFlashcardIndex === activeVocabWords.length - 1}
                        className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-slate-500 text-sm py-8">No vocabulary words pre-seeded for Week {selectedWeek}.</p>
                )}
              </div>
            </div>
          )}

          {/* 3. Exam Simulator Tab */}
          {activeTab === "exams" && (
            <div className="space-y-8">
              {!activeExam ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
                  <div className="border-b border-slate-800 pb-4 mb-6">
                    <h3 className="text-lg font-bold">Weekly Mock Exams</h3>
                    <p className="text-xs text-slate-400">Take timed assessments to test vocabulary, reading, and grammar.</p>
                  </div>

                  <div className="space-y-4">
                    {exams.length > 0 ? (
                      exams.map((exam: any) => (
                        <div
                          key={exam.id}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between border border-slate-800 p-6 rounded-2xl hover:border-indigo-500/40 transition-all gap-4"
                        >
                          <div>
                            <h4 className="font-bold text-white text-base">{exam.title}</h4>
                            <div className="flex items-center space-x-4 text-xs text-slate-400 mt-2">
                              <span className="flex items-center"><Clock className="h-3.5 w-3.5 mr-1" /> {exam.durationMinutes} Mins</span>
                              <span>•</span>
                              <span>Target: {exam.targetLevel} Level</span>
                              <span>•</span>
                              <span>{exam.totalQuestions} Questions</span>
                            </div>
                          </div>
                          <button
                            onClick={() => startExam(exam)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-6 rounded-xl text-sm shrink-0 transition-colors"
                          >
                            Start Mock
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-slate-500 text-sm py-8">No mock exams available for Level {profile.currentLevel} yet.</p>
                    )}
                  </div>
                </div>
              ) : (
                /* Active Simulator Overlay */
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6">
                  {/* Exam Header */}
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black text-indigo-400">Exam Simulator Active</span>
                      <h3 className="text-xl font-bold">{activeExam.title}</h3>
                    </div>
                    <div className="bg-red-950/60 border border-red-800 text-red-400 px-4 py-2 rounded-xl text-sm font-bold flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {/* Grading Results Modal */}
                  {examResultData ? (
                    <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl text-center space-y-6">
                      <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto" />
                      <div>
                        <h4 className="text-2xl font-black text-white">Mock Exam Graded!</h4>
                        <p className="text-sm text-slate-400 mt-1">Here is your section evaluation score sheet</p>
                      </div>

                      <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto">
                        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                          <p className="text-[10px] uppercase font-bold text-slate-500">Grammar</p>
                          <p className="text-xl font-black text-indigo-400 mt-2">{examResultData.grammarScore}%</p>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                          <p className="text-[10px] uppercase font-bold text-slate-500">Reading</p>
                          <p className="text-xl font-black text-emerald-400 mt-2">{examResultData.readingScore}%</p>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                          <p className="text-[10px] uppercase font-bold text-slate-500">Vocabulary</p>
                          <p className="text-xl font-black text-amber-400 mt-2">{examResultData.vocabularyScore}%</p>
                        </div>
                      </div>

                      <div className="bg-indigo-950/30 border border-indigo-900/60 p-4 rounded-xl max-w-sm mx-auto">
                        <p className="text-xs uppercase font-bold text-slate-400">Overall Score</p>
                        <p className="text-3xl font-black text-white mt-1">{examResultData.overallScore}%</p>
                      </div>

                      <button
                        onClick={() => {
                          setActiveExam(null);
                          setExamResultData(null);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      >
                        Exit Simulator
                      </button>
                    </div>
                  ) : (
                    /* Question List */
                    <div className="space-y-8">
                      {JSON.parse(activeExam.jsonStructure).map((q: any, idx: number) => (
                        <div key={q.id} className="bg-slate-950 border border-slate-800/80 p-6 rounded-2xl space-y-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs uppercase font-black px-2.5 py-1 rounded bg-indigo-950 text-indigo-400 border border-indigo-900/50">
                              {q.type}
                            </span>
                            <span className="text-xs text-slate-400 font-bold">Question {idx + 1}</span>
                          </div>

                          {q.passage && (
                            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-slate-300 text-sm leading-relaxed whitespace-pre-line mb-3 font-medium">
                              {q.passage}
                            </div>
                          )}

                          <p className="text-sm sm:text-base font-semibold text-slate-200">{q.question}</p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                            {q.options.map((opt: string) => (
                              <button
                                key={opt}
                                onClick={() => selectAnswer(q.id, opt)}
                                className={`w-full text-left p-3.5 rounded-xl text-sm font-medium border transition-all ${
                                  answers[q.id] === opt
                                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                                    : "bg-slate-900 border-slate-800/80 hover:border-slate-700 text-slate-300"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}

                      <div className="flex space-x-4 pt-4 border-t border-slate-800">
                        <button
                          onClick={submitExam}
                          disabled={isSubmittingExam}
                          className="bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-3 px-8 rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                        >
                          {isSubmittingExam ? "Grading..." : "Submit Exam Answers"}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("Are you sure you want to exit? Your progress will be lost.")) {
                              setActiveExam(null);
                            }
                          }}
                          className="bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 hover:text-white py-3 px-6 rounded-xl text-sm transition-all"
                        >
                          Cancel Exam
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. Speaking Club Booking Tab */}
          {activeTab === "speaking" && (
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold">Speaking Club Reservation</h3>
                <p className="text-xs text-slate-400">Join regular video speaking sessions lead by coaches. Active debate slots are listed below.</p>
              </div>

              <div className="space-y-6">
                {speakingSessions.length > 0 ? (
                  speakingSessions.map((session: any) => {
                    const bookedIds = JSON.parse(session.bookedStudentIds);
                    const isBooked = bookedIds.includes(profile.id);
                    const timeString = new Date(session.scheduleTimestamp).toLocaleString("tr-TR", {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={session.id}
                        className="bg-slate-950 border border-slate-850/60 p-6 rounded-2xl flex flex-col justify-between gap-6"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div>
                            <span className="text-[10px] uppercase font-black text-indigo-400 bg-indigo-950 border border-indigo-900/60 px-2.5 py-1 rounded-md">
                              Live Speaking Session
                            </span>
                            <h4 className="font-bold text-white text-lg mt-3">{session.topicTitle}</h4>
                            <p className="text-xs text-slate-400 mt-2 flex items-center">
                              <Calendar className="h-3.5 w-3.5 mr-1 text-slate-500" />
                              {timeString}
                            </p>
                          </div>

                          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                            <span className="text-xs font-bold text-slate-400">
                              Bookings: {bookedIds.length} / {session.maxCapacity} Seats
                            </span>
                            <button
                              onClick={() => handleToggleBooking(session.id)}
                              className={`text-xs font-bold py-2.5 px-6 rounded-xl border transition-colors ${
                                isBooked
                                  ? "bg-emerald-950/40 border-emerald-800 text-emerald-400 hover:bg-emerald-950/70"
                                  : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-700"
                              }`}
                            >
                              {isBooked ? "✓ Booked (Cancel)" : "Reserve Seat"}
                            </button>
                          </div>
                        </div>

                        {/* debate cues prompts */}
                        <div className="border-t border-slate-900 pt-4">
                          <h5 className="text-xs uppercase font-bold text-slate-400 mb-2">Speaking Club Prompts & Cue Topics:</h5>
                          <ul className="space-y-1.5 list-disc pl-5 text-xs text-slate-400 leading-relaxed">
                            <li>Is virtual class coaching more productive than standard traditional classrooms?</li>
                            <li>How do active habits like maintaining streak counters trigger learning motivation?</li>
                            <li>What vocabulary acquisition milestones do you target over the 18-week timeline?</li>
                          </ul>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-slate-500 text-sm py-8">No speaking sessions listed currently.</p>
                )}
              </div>
            </div>
          )}

          {/* 5. Coaching Reports & Certificate Tab */}
          {activeTab === "coaching" && (
            <div className="space-y-8">
              {/* Coaching Feedback logs */}
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold">Monthly Coaching Feedback Logs</h3>
                  <p className="text-xs text-slate-400">Read milestone growth maps published by your designated student coach.</p>
                </div>

                <div className="space-y-6">
                  {coachingReports.length > 0 ? (
                    coachingReports.map((report: any) => {
                      const milestones = JSON.parse(report.targetMilestones);
                      return (
                        <div key={report.id} className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                            <span className="text-xs font-black text-indigo-400">Month {report.monthIndex} Evaluation</span>
                            <span className="text-xs text-slate-500">{new Date(report.createdAt).toLocaleDateString()}</span>
                          </div>

                          <div className="text-sm text-slate-300 leading-relaxed">
                            <p className="font-bold text-slate-400 mb-1">Feedback Letter:</p>
                            &quot;{report.behavioralFeedback}&quot;
                          </div>

                          {milestones.length > 0 && (
                            <div className="pt-2">
                              <p className="text-xs uppercase font-bold text-slate-400 mb-2.5">Target Action Milestones:</p>
                              <div className="space-y-2">
                                {milestones.map((m: string, idx: number) => (
                                  <div key={idx} className="flex items-center space-x-2.5 text-xs text-slate-300">
                                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                                    <span>{m}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-center text-slate-500 text-sm py-8">Your designated coach has not uploaded monthly reports yet.</p>
                  )}
                </div>
              </div>

              {/* Certificate Retrieval Panel */}
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-amber-500/10 p-3.5 rounded-2xl border border-amber-500/20">
                    <Award className="h-7 w-7 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">Institutional Achievement Certificate</h3>
                    <p className="text-sm text-slate-400 mt-1">Unlock and download your certification upon completing B1-B2 intermediate mock validations.</p>
                  </div>
                </div>

                <button
                  onClick={() => setShowCertificate(true)}
                  className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-amber-500/10 shrink-0 transition-colors flex items-center"
                >
                  Retrieve Certificate
                  <Download className="h-4 w-4 ml-2" />
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Golden border Certification Modal Overlay */}
      {showCertificate && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border-4 border-amber-500 max-w-3xl w-full p-8 md:p-12 rounded-3xl relative shadow-2xl space-y-6">
            
            {/* Close Button */}
            <button
              onClick={() => setShowCertificate(false)}
              className="absolute top-4 right-4 bg-slate-800 border border-slate-700 p-1.5 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>

            {/* Certificate Core Printable Sheet */}
            <div className="border border-amber-500/30 p-8 rounded-2xl text-center space-y-8 bg-slate-950">
              
              {/* Seal Header */}
              <div className="flex justify-center flex-col items-center">
                <div className="border-2 border-amber-500 p-2 rounded-full mb-3">
                  <Award className="h-10 w-10 text-amber-500" />
                </div>
                <span className="text-[10px] uppercase tracking-widest text-amber-500 font-extrabold">LEARN UP ONLINE LANGUAGE ACADEMY</span>
              </div>

              <div>
                <h2 className="text-3xl font-serif font-black tracking-tight text-white">CERTIFICATE OF ACHIEVEMENT</h2>
                <p className="text-slate-400 italic text-xs mt-2">This is proudly presented to</p>
              </div>

              <div>
                <h3 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-amber-200 to-amber-400 bg-clip-text text-transparent underline decoration-amber-500/40 decoration-wavy">
                  {profile.name}
                </h3>
                <p className="text-sm text-slate-400 mt-4 leading-relaxed max-w-md mx-auto">
                  For completing the 18-week intensive CEFR B1-B2 Academic Preparation syllabus curriculum, exhibiting consistent vocabulary mastery, active oral club participation, and clearing mock evaluations.
                </p>
              </div>

              {/* Signatures */}
              <div className="flex justify-between items-center max-w-md mx-auto pt-6 border-t border-slate-900">
                <div className="text-left">
                  <p className="font-mono text-xs text-slate-300">Melissa Miller</p>
                  <p className="text-[10px] text-slate-500">Designated Student Coach</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-slate-300">LearnUp Director</p>
                  <p className="text-[10px] text-slate-500">Language Academy Board</p>
                </div>
              </div>

              <div className="text-[9px] text-slate-600 uppercase tracking-widest">
                VERIFICATION ID: LU-{profile.id.substring(0, 8).toUpperCase()}-2026
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => window.print()}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider py-3 px-6 rounded-xl transition-colors inline-flex items-center"
              >
                Print Certificate / Save PDF
                <Download className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
