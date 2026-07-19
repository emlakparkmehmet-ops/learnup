"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  GraduationCap, 
  Phone, 
  MessageSquare, 
  Users, 
  BookOpen, 
  Award, 
  CheckCircle, 
  ArrowRight, 
  Calendar, 
  FileText, 
  Zap, 
  Clock, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe
} from "lucide-react";

type Lang = "en" | "de" | "tr";

const translations = {
  en: {
    tagline: "Languages for Life!",
    studentPortal: "Student Portal",
    heroBadge: "🇬🇧 WE ARE TACKLING ENGLISH TOGETHER THIS TERM!",
    heroTitle1: "Live ",
    heroTitle2: "Online Classes",
    heroTitle3: " are Starting with Learn Up!",
    heroSubtitle: "Premium LMS portal, active streak tracking, 18-week curriculum grids, speaking clubs, and personal coaching mappings for academic and career excellence.",
    promoTitle: "Special Promotion",
    promoDesc: "50% Discount on Enrollment",
    spotsLeft: "Spots Left!",
    allSpots: "All Spots Claimed",
    enrollNow: "Enroll Now",
    viewSyllabus: "View Syllabus",
    programTitle: "Designed for Speed, Depth, and Career Growth",
    programSubtitle: "Choose between structured learning tracks and tailored private coaching lessons.",
    groupTitle: "Group Track Programs",
    groupSub: "A1-A2 & B1-B2 Courses",
    groupDesc: "Interactive cohorts meeting weekly for deep verbal interaction, active vocabulary expansion, and mocked performance evaluations.",
    groupF1: "72-hours total classroom contact",
    groupF2: "18 weeks duration (4 hrs/week)",
    groupF3: "Regular mock exam simulations",
    groupBtn: "Choose Group Program",
    privateTitle: "1-on-1 Private Lessons",
    privateSub: "Custom Packages",
    privateDesc: "Tailored to your target schedule. Accelerated preparation specifically for academic advancement or career milestones.",
    privateF1: "Choose 16, 24, or 32 hours monthly",
    privateF2: "Dynamic curriculum customization",
    privateF3: "Dedicated personal coach mapping",
    privateBtn: "Select Private Tiers",
    examTitle: "Exam Prep Catalyst",
    examSub: "Up to C1 Mastery",
    examDesc: "Specialized coaching to clear national and international checkpoints, maximizing your probability of success.",
    examF1: "IELTS, TOEFL, PTE & SAT formats",
    examF2: "Grading and timed simulations",
    examF3: "Sub-score analysis (Reading/Writing/Vocab)",
    examBtn: "Choose Exam Prep",
    syllabusTitle: "Interactive Curriculum Map",
    syllabusSubtitle: "Browse our comprehensive 18-week timelines for both Beginner and Intermediate program tracks.",
    syllabusBtn1: "A1-A2 Beginner Program",
    syllabusBtn2: "B1-B2 Intermediate Program",
    weekLabel: "Week",
    assetsLabel: "Includes Assets:",
    valueTitle: "Why Choose Learn Up?",
    valueSubtitle: "Our comprehensive methodology builds structural communication confidence.",
    val1Title: "Expert Academy Faculty",
    val1Desc: "Learn from certified, international ESL teachers dedicated to your linguistic breakthrough.",
    val2Title: "Communication First",
    val2Desc: "Speaking clubs and roleplays centered around immediate, real-world verbal interactions.",
    val3Title: "WhatsApp Learning Groups",
    val3Desc: "Daily mini-tasks and active conversation corrections directly inside student chat spaces.",
    leadTitle: "Secure Your Academic Placement",
    leadSubtitle: "Register now to speak with a coach and test your current CEFR level.",
    leadPromoCount: "Promotional Spots Left for 50% Off!",
    leadWaitlist: "Promotional Spots Fully Booked (Waitlist Active)",
    labelName: "Full Name",
    labelEmail: "Email Address",
    labelPhone: "Phone Number",
    labelMsg: "Message (Optional)",
    labelPromoCheck: "Apply for the **50% Promotional Discount** for early registrations",
    placeholderName: "Enter your name",
    placeholderEmail: "name@example.com",
    placeholderPhone: "05XX XXX XX XX",
    placeholderMsg: "Tell us about your learning goals...",
    submitBtn: "Submit Registration",
    submitting: "Submitting...",
    mostFlexible: "Most Flexible",
    waitlistActive: "Waitlist Active",
    terms: "Terms",
    privacy: "Privacy",
    contact: "Contact"
  },
  tr: {
    tagline: "Hayat İçin Dil!",
    studentPortal: "Öğrenci Portali",
    heroBadge: "🇬🇧 İNGİLİZCEYİ BU DÖNEM BİRLİKTE HALLEDİYORUZ!",
    heroTitle1: "Learn Up ile Canlı ",
    heroTitle2: "Online Derslerimiz",
    heroTitle3: " Başlıyor!",
    heroSubtitle: "Akademik ve kariyer başarısı için premium LMS portalı, aktif seri takibi, 18 haftalık müfredat tabloları, konuşma kulüpleri ve kişisel koçluk haritaları.",
    promoTitle: "Özel Promosyon",
    promoDesc: "Kayıtta %50 İndirim",
    spotsLeft: "Kontenjan Kaldı!",
    allSpots: "Tüm Kontenjanlar Doldu",
    enrollNow: "Şimdi Kaydol",
    viewSyllabus: "Müfredatı Görüntüle",
    programTitle: "Hız, Derinlik ve Kariyer Gelişimi İçin Tasarlandı",
    programSubtitle: "Yapılandırılmış öğrenme yolları ile özel bire bir ders paketleri arasında seçim yapın.",
    groupTitle: "Grup Programları",
    groupSub: "A1-A2 & B1-B2 Kursları",
    groupDesc: "Derinlemesine sözlü etkileşim, aktif kelime bilgisi genişletme ve deneme performans değerlendirmeleri için haftalık toplanan interaktif gruplar.",
    groupF1: "Toplam 72 saat sınıf etkileşimi",
    groupF2: "18 hafta süre (haftada 4 saat)",
    groupF3: "Düzenli deneme sınavı simülasyonları",
    groupBtn: "Grup Programını Seç",
    privateTitle: "Bire Bir Özel Dersler",
    privateSub: "Özel Paketler",
    privateDesc: "Hedef programınıza göre uyarlanmış. Akademik ilerleme veya kariyer hedefleri için özel olarak hızlandırılmış hazırlık.",
    privateF1: "Aylık 16, 24 veya 32 saat seçeneği",
    privateF2: "Dinamik müfredat özelleştirmesi",
    privateF3: "Özel kişisel koçluk planlaması",
    privateBtn: "Özel Ders Paketini Seç",
    examTitle: "Sınav Hazırlık Katalizörü",
    examSub: "C1 Seviyesine Kadar",
    examDesc: "Ulusal ve uluslararası sınavları geçmek için özel koçluk, başarı olasılığınızı en üst düzeye çıkarır.",
    examF1: "IELTS, TOEFL, PTE ve SAT formatları",
    examF2: "Değerlendirme ve süreli simülasyonlar",
    examF3: "Bölüm bazlı skor analizi (Okuma/Yazma/Kelime)",
    examBtn: "Sınav Hazırlığı Seç",
    syllabusTitle: "İnteraktif Müfredat Haritası",
    syllabusSubtitle: "Hem Başlangıç hem de Orta seviye programları için kapsamlı 18 haftalık zaman çizelgelerimizi inceleyin.",
    syllabusBtn1: "A1-A2 Başlangıç Programı",
    syllabusBtn2: "B1-B2 Orta Seviye Programı",
    weekLabel: "Hafta",
    assetsLabel: "Dosyalar:",
    valueTitle: "Neden Learn Up?",
    valueSubtitle: "Kapsamlı metodolojimiz yapısal iletişim özgüveni oluşturur.",
    val1Title: "Uzman Akademi Kadrosu",
    val1Desc: "Dilsel gelişiminize adanmış sertifikalı, uluslararası ESL öğretmenlerinden öğrenin.",
    val2Title: "Önce İletişim",
    val2Desc: "Doğrudan, gerçek dünyadaki sözlü etkileşimlere odaklanan konuşma kulüpleri ve rol yapma etkinlikleri.",
    val3Title: "WhatsApp Öğrenme Grupları",
    val3Desc: "Öğrenci sohbet alanlarında doğrudan günlük mini görevler ve aktif konuşma düzeltmeleri.",
    leadTitle: "Akademik Kontenjanınızı Ayırın",
    leadSubtitle: "Bir koçla görüşmek ve mevcut CEFR seviyenizi test etmek için şimdi kaydolun.",
    leadPromoCount: "Erken Kayıt İçin %50 İndirimli Kontenjan Kaldı!",
    leadWaitlist: "Promosyon Kontenjanları Dolu (Yedek Liste Aktif)",
    labelName: "Ad Soyad",
    labelEmail: "E-posta Adresi",
    labelPhone: "Telefon Numarası",
    labelMsg: "Mesaj (İsteğe Bağlı)",
    labelPromoCheck: "Erken kayıtlar için **%50 Promosyon İndirimini** uygula",
    placeholderName: "Adınızı girin",
    placeholderEmail: "isim@ornek.com",
    placeholderPhone: "05XX XXX XX XX",
    placeholderMsg: "Öğrenme hedeflerinizden bahsedin...",
    submitBtn: "Kaydı Gönder",
    submitting: "Gönderiliyor...",
    mostFlexible: "En Esnek",
    waitlistActive: "Yedek Liste Aktif",
    terms: "Koşullar",
    privacy: "Gizlilik",
    contact: "İletişim"
  },
  de: {
    tagline: "Sprachen fürs Leben!",
    studentPortal: "Schülerportal",
    heroBadge: "🇬🇧 DIESES SEMESTER PACKEN WIR ENGLISCH GEMEINSAM AN!",
    heroTitle1: "Live-",
    heroTitle2: "Online-Klassen",
    heroTitle3: " starten mit Learn Up!",
    heroSubtitle: "Premium-LMS-Portal, aktives Streak-Tracking, 18-wöchige Lehrplanraster, Konversationsclubs und persönliches Coaching für akademische und berufliche Spitzenleistungen.",
    promoTitle: "Sonderaktion",
    promoDesc: "50% Rabatt bei der Anmeldung",
    spotsLeft: "Plätze übrig!",
    allSpots: "Alle Plätze belegt",
    enrollNow: "Jetzt anmelden",
    viewSyllabus: "Lehrplan anzeigen",
    programTitle: "Entwickelt für Geschwindigkeit, Tiefe und Karriere",
    programSubtitle: "Wählen Sie zwischen strukturierten Lernpfaden und maßgeschneidertem Einzelcoaching.",
    groupTitle: "Gruppenprogramme",
    groupSub: "A1-A2 & B1-B2 Kurse",
    groupDesc: "Interaktive Kohorten, die sich wöchentlich zu tiefem verbalem Austausch, aktiver Vokabelerweiterung und simulierten Leistungsbewertungen treffen.",
    groupF1: "72 Stunden Unterrichtskontakt insgesamt",
    groupF2: "18 Wochen Dauer (4 Std./Woche)",
    groupF3: "Regelmäßige Prüfungssimulationen",
    groupBtn: "Gruppenprogramm wählen",
    privateTitle: "1-zu-1 Einzelunterricht",
    privateSub: "Eigene Pakete",
    privateDesc: "Auf Ihren Stundenplan zugeschnitten. Beschleunigte Vorbereitung speziell für den akademischen Aufstieg oder berufliche Meilensteine.",
    privateF1: "Wählen Sie monatlich 16, 24 oder 32 Stunden",
    privateF2: "Dynamische Lehrplananpassung",
    privateF3: "Persönliches Coaching-Mapping",
    privateBtn: "Einzelunterricht wählen",
    examTitle: "Prüfungsvorbereitung",
    examSub: "Bis zum C1-Niveau",
    examDesc: "Spezialisiertes Coaching zum Bestehen nationaler und internationaler Prüfungen maximiert Ihre Erfolgschancen.",
    examF1: "IELTS-, TOEFL-, PTE- und SAT-Formate",
    examF2: "Bewertungen und zeitgesteuerte Simulationen",
    examF3: "Teilergebnisanalysen (Lesen/Schreiben/Wortschatz)",
    examBtn: "Vorbereitung wählen",
    syllabusTitle: "Interaktiver Lehrplan",
    syllabusSubtitle: "Durchsuchen Sie unsere umfassenden 18-wöchigen Zeitpläne für Anfänger und Fortgeschrittene.",
    syllabusBtn1: "A1-A2 Anfängerprogramm",
    syllabusBtn2: "B1-B2 Fortgeschrittenenprogramm",
    weekLabel: "Woche",
    assetsLabel: "Dateien:",
    valueTitle: "Warum Learn Up wählen?",
    valueSubtitle: "Unsere umfassende Methodik baut strukturelles Kommunikationsvertrauen auf.",
    val1Title: "Erfahrene Dozenten",
    val1Desc: "Lernen Sie von zertifizierten, internationalen ESL-Lehrern, die sich Ihrem sprachlichen Durchbruch widmen.",
    val2Title: "Kommunikation zuerst",
    val2Desc: "Konversationsclubs und Rollenspiele, bei denen die unmittelbare sprachliche Interaktion im Vordergrund steht.",
    val3Title: "WhatsApp-Lerngruppen",
    val3Desc: "Tägliche Miniaufgaben und aktive Korrekturen direkt in den Chaträumen der Schüler.",
    leadTitle: "Sichern Sie sich Ihren Platz",
    leadSubtitle: "Registrieren Sie sich jetzt, um mit einem Coach zu sprechen und Ihr aktuelles Niveau zu testen.",
    leadPromoCount: "Aktionsplätze übrig für 50% Rabatt!",
    leadWaitlist: "Aktionsplätze ausgebucht (Warteliste aktiv)",
    labelName: "Vollständiger Name",
    labelEmail: "E-Mail-Adresse",
    labelPhone: "Telefonnummer",
    labelMsg: "Nachricht (Optional)",
    labelPromoCheck: "Wenden Sie den **50% Rabatt** für Frühbucher an",
    placeholderName: "Geben Sie Ihren Namen ein",
    placeholderEmail: "name@beispiel.com",
    placeholderPhone: "05XX XXX XX XX",
    placeholderMsg: "Erzählen Sie uns von Ihren Lernzielen...",
    submitBtn: "Anmeldung abschicken",
    submitting: "Wird gesendet...",
    mostFlexible: "Am flexibelsten",
    waitlistActive: "Warteliste aktiv",
    terms: "Nutzungsbedingungen",
    privacy: "Datenschutz",
    contact: "Kontakt"
  }
};

export default function MarketingPage() {
  const [lang, setLang] = useState<Lang>("tr");
  const [spotsLeft, setSpotsLeft] = useState<number>(3);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    claimPromo: true,
  });
  const [submitStatus, setSubmitStatus] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTrack, setActiveTrack] = useState<"a1a2" | "b1b2">("a1a2");
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);

  // Fetch remaining spots
  useEffect(() => {
    async function fetchSpots() {
      try {
        const res = await fetch("/api/leads");
        if (res.ok) {
          const data = await res.json();
          setSpotsLeft(data.spotsLeft);
        }
      } catch (err) {
        console.error("Failed to fetch spots:", err);
      }
    }
    fetchSpots();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitStatus({ success: true, message: data.message });
        setFormData({ name: "", email: "", phone: "", message: "", claimPromo: true });
        // Refresh spots
        const spotsRes = await fetch("/api/leads");
        if (spotsRes.ok) {
          const spotsData = await spotsRes.json();
          setSpotsLeft(spotsData.spotsLeft);
        }
      } else {
        setSubmitStatus({ success: false, message: data.error || "Submission failed." });
      }
    } catch (err) {
      setSubmitStatus({ success: false, message: "An error occurred. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleWeek = (weekNum: number) => {
    setExpandedWeek(expandedWeek === weekNum ? null : weekNum);
  };

  const t = translations[lang];

  const a1a2Syllabus = [
    { week: 1, title: lang === "tr" ? "Present Simple 'to be' ve Temel Tanışma" : lang === "de" ? "Present Simple 'to be' & Grundbegrüßungen" : "Present Simple 'to be' & Basic Greetings", details: lang === "tr" ? "Kişisel bilgiler, sayılar, ülkeler ve uyruklar. Konuşma temelinin atılması." : lang === "de" ? "Persönliche Daten, Zahlen, Länder und Nationalitäten einführen. Sprachliche Grundlagen legen." : "Introduce personal information, numbers, countries, and nationalities. Laying the conversational foundation." },
    { week: 2, title: lang === "tr" ? "Aile, Arkadaşlar ve Günlük Nesneler" : lang === "de" ? "Familie, Freunde & Alltagsgegenstände" : "Family, Friends & Everyday Objects", details: lang === "tr" ? "Dilbilgisi: İyelik sıfatları, tekil/çoğul isimler ve sınıf içi kelimeler." : lang === "de" ? "Grammatik: Possessivpronomen, Singular/Plural-Nomen und Klassenzimmervokabular." : "Grammar: Possessive adjectives, singular/plural nouns, and classroom vocabulary." },
    { week: 3, title: lang === "tr" ? "Günlük Rutinler ve Sıklık Zarfları" : lang === "de" ? "Tagesabläufe & Häufigkeitsadverbien" : "Daily Routines & Adverbs of Frequency", details: lang === "tr" ? "Geniş zaman fiilleri, günlük programların anlatımı, zaman ve takvim kelimeleri." : lang === "de" ? "Present Simple Verben, Beschreibung von Tagesabläufen und Zeit/Kalender-Vokabular." : "Present Simple verbs, describing daily schedules, and time/calendar vocabulary." },
    { week: 4, title: lang === "tr" ? "Hobiler ve Beğenileri İfade Etme" : lang === "de" ? "Hobbys & Vorlieben ausdrücken" : "Hobbies, Collocations & Expressing Likes", details: lang === "tr" ? "İlgi alanları, beğeniler/beğenilmeyenler ve yaygın fiil-isim kombinasyonları hakkında konuşma pratiği." : lang === "de" ? "Konversationsübungen zu Interessen, Vorlieben/Abneigungen und Verb-Nomen-Kollokationen." : "Conversational practice describing interests, likes/dislikes, and verb + noun collocations." },
    { week: 5, title: lang === "tr" ? "Yaşam Alanları ve Yer Edatları" : lang === "de" ? "Wohnräume & Ortspräpositionen" : "Living Spaces & Prepositions of Place", details: lang === "tr" ? "Evin bölümlerini, ev eşyalarını ve edatları (içinde, üstünde, altında, arkasında, yanında) tanımlama." : lang === "de" ? "Teile eines Hauses, Einrichtungsgegenstände und Präpositionen (in, auf, unter, hinter, neben) beschreiben." : "Describe parts of a house, home objects, and prepositions (in, on, under, behind, next to)." }
  ];

  const b1b2Syllabus = [
    { week: 1, title: lang === "tr" ? "Oryantasyon, Durum/Hareket Fiilleri ve Zaman Tekrarı" : lang === "de" ? "Orientierung, Zustands/Aktionsverben & Zeiten-Review" : "Orientation, State/Dynamic Verbs & Tense Review", details: lang === "tr" ? "Durum ve hareket fiillerinin derinlemesine incelenmesi, teşhis amaçlı konuşma değerlendirmesi ve tüm zamanların tekrarı." : lang === "de" ? "Zustands- vs. Aktionsverben, diagnostische Sprechbewertung und vollständige Zeitenwiederholung." : "Deep dive into state versus dynamic verbs, diagnostic speaking evaluation, and full tense revision." },
    { week: 2, title: lang === "tr" ? "Eğitim Sistemleri ve Yaşam Boyu Öğrenme" : lang === "de" ? "Bildungssysteme & Lebenslanges Lernen" : "Education Systems & Lifelong Learning", details: lang === "tr" ? "Dilbilgisi: Eklenti soruları, dolaylı sorular ve eğitim terminolojisi." : lang === "de" ? "Grammatik: Question Tags, indirekte Fragen und Bildungsterminologie." : "Grammar: Question tags, indirect questions, and educational terminology." },
    { week: 3, title: lang === "tr" ? "İlişkiler ve Present Perfect Continuous" : lang === "de" ? "Beziehungen & Present Perfect Continuous" : "Relationships & Present Perfect Continuous", details: lang === "tr" ? "İlişki türlerini tanımlama, eylemlerin süresini ifade etme ve duygusal durum fiilleri." : lang === "de" ? "Beschreibung von Beziehungen, Ausdrücken der Dauer von Handlungen und Gefühlsverben." : "Describing relationship types, expressing duration of actions, and emotional state verbs." }
  ];

  const currentSyllabus = activeTrack === "a1a2" ? a1a2Syllabus : b1b2Syllabus;

  return (
    <div className="bg-slate-950 text-white min-h-screen font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                Learn Up
              </span>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold leading-none mt-0.5">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Language Dropdown Selector */}
            <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5">
              <Globe className="h-4 w-4 text-slate-400" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="bg-transparent text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer pr-1"
              >
                <option value="tr" className="bg-slate-900">🇹🇷 Türkçe</option>
                <option value="en" className="bg-slate-900">🇬🇧 English</option>
                <option value="de" className="bg-slate-900">🇩🇪 Deutsch</option>
              </select>
            </div>

            <a 
              href="tel:05319773113" 
              className="hidden sm:flex items-center text-sm text-slate-300 hover:text-white transition-colors"
            >
              <Phone className="h-4 w-4 mr-2 text-indigo-400" />
              0531 977 31 13
            </a>
            <Link 
              href="/login" 
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white text-sm font-semibold py-2.5 px-5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-slate-950"
            >
              {t.studentPortal}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Promo Banner */}
            <div className="inline-flex items-center space-x-2 bg-indigo-950/60 border border-indigo-800/80 px-4 py-2 rounded-full mb-8 shadow-inner animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs sm:text-sm font-medium text-indigo-300">
                {t.heroBadge}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              {t.heroTitle1}
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                {t.heroTitle2}
              </span>
              {t.heroTitle3}
            </h1>

            <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              {t.heroSubtitle}
            </p>

            {/* Countdown Badge */}
            <div className="max-w-md mx-auto bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-900/60 p-4 rounded-2xl mb-12 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                    {t.promoTitle}
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {t.promoDesc}
                  </p>
                </div>
                <div className="bg-indigo-600 px-3.5 py-1.5 rounded-lg text-center shadow-lg">
                  {spotsLeft > 0 ? (
                    <p className="text-xs font-black text-white uppercase tracking-tight">
                      {spotsLeft} {t.spotsLeft}
                    </p>
                  ) : (
                    <p className="text-xs font-black text-white uppercase tracking-tight">
                      {t.allSpots}
                    </p>
                  )}
                </div>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-2 transition-all duration-500" 
                  style={{ width: `${(spotsLeft / 3) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="#register" 
                className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20 text-center flex items-center justify-center group"
              >
                {t.enrollNow}
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </a>
              <a 
                href="#syllabus" 
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 text-center flex items-center justify-center"
              >
                {t.viewSyllabus}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Program Tiers */}
      <section id="programs" className="py-20 bg-slate-950/60 border-y border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              {t.programTitle}
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              {t.programSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Tier 1: Group Programs */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="bg-indigo-950/60 w-12 h-12 rounded-xl flex items-center justify-center border border-indigo-900 mb-6">
                  <Users className="h-6 w-6 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t.groupTitle}</h3>
                <p className="text-xs text-indigo-300 font-semibold mb-4 uppercase tracking-wider">{t.groupSub}</p>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  {t.groupDesc}
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.groupF1}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.groupF2}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.groupF3}</span>
                  </li>
                </ul>
              </div>
              <a 
                href="#register" 
                className="w-full bg-slate-800 hover:bg-slate-700 text-center py-3 rounded-xl font-semibold text-sm transition-colors mt-4 block"
              >
                {t.groupBtn}
              </a>
            </div>

            {/* Tier 2: 1-on-1 Packages */}
            <div className="bg-gradient-to-b from-slate-900 to-indigo-950/40 border-2 border-indigo-500 rounded-3xl p-8 relative hover:shadow-2xl hover:shadow-indigo-950/20 transition-all duration-300 flex flex-col justify-between">
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-[10px] uppercase tracking-widest font-black px-3.5 py-1 rounded-full shadow-lg">
                {t.mostFlexible}
              </div>
              <div>
                <div className="bg-indigo-900/50 w-12 h-12 rounded-xl flex items-center justify-center border border-indigo-500 mb-6">
                  <Zap className="h-6 w-6 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t.privateTitle}</h3>
                <p className="text-xs text-indigo-300 font-semibold mb-4 uppercase tracking-wider">{t.privateSub}</p>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  {t.privateDesc}
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.privateF1}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.privateF2}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.privateF3}</span>
                  </li>
                </ul>
              </div>
              <a 
                href="#register" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-center py-3 rounded-xl font-semibold text-sm transition-colors mt-4 block"
              >
                {t.privateBtn}
              </a>
            </div>

            {/* Tier 3: Exam Prep */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="bg-emerald-950/60 w-12 h-12 rounded-xl flex items-center justify-center border border-emerald-900 mb-6">
                  <Award className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t.examTitle}</h3>
                <p className="text-xs text-emerald-300 font-semibold mb-4 uppercase tracking-wider">{t.examSub}</p>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  {t.examDesc}
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.examF1}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.examF2}</span>
                  </li>
                  <li className="flex items-start text-sm text-slate-300">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                    <span>{t.examF3}</span>
                  </li>
                </ul>
              </div>
              <a 
                href="#register" 
                className="w-full bg-slate-800 hover:bg-slate-700 text-center py-3 rounded-xl font-semibold text-sm transition-colors mt-4 block"
              >
                {t.examBtn}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Syllabus Grid Accordion */}
      <section id="syllabus" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight mb-4">{t.syllabusTitle}</h2>
          <p className="text-slate-400 max-w-lg mx-auto">
            {t.syllabusSubtitle}
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-2xl flex">
            <button
              onClick={() => { setActiveTrack("a1a2"); setExpandedWeek(null); }}
              className={`py-2 px-6 rounded-xl text-sm font-semibold transition-all ${
                activeTrack === "a1a2" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              {t.syllabusBtn1}
            </button>
            <button
              onClick={() => { setActiveTrack("b1b2"); setExpandedWeek(null); }}
              className={`py-2 px-6 rounded-xl text-sm font-semibold transition-all ${
                activeTrack === "b1b2" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              {t.syllabusBtn2}
            </button>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 md:p-8 max-w-4xl mx-auto backdrop-blur-sm">
          <div className="space-y-4">
            {currentSyllabus.map((w) => {
              const isOpen = expandedWeek === w.week;
              return (
                <div 
                  key={w.week} 
                  className={`border border-slate-800/80 rounded-2xl transition-all duration-200 overflow-hidden ${
                    isOpen ? "bg-slate-900 border-indigo-500/40" : "hover:bg-slate-900/50"
                  }`}
                >
                  <button
                    onClick={() => toggleWeek(w.week)}
                    className="w-full px-6 py-4 flex justify-between items-center text-left"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-black text-indigo-400 bg-indigo-950/80 border border-indigo-900/60 px-3 py-1 rounded-lg">
                        {t.weekLabel} {w.week}
                      </span>
                      <h4 className="font-semibold text-sm sm:text-base text-slate-100">{w.title}</h4>
                    </div>
                    {isOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 border-t border-slate-800/60 text-sm text-slate-400">
                      <p className="leading-relaxed mb-4">{w.details}</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">{t.assetsLabel}</span>
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-md border border-slate-700">Digital Handout.pdf</span>
                          <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-md border border-slate-700">Weekly Wordlist.pdf</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-20 bg-slate-900/40 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">{t.valueTitle}</h2>
            <p className="text-slate-400 max-w-lg mx-auto">
              {t.valueSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl">
              <div className="bg-indigo-950/60 w-12 h-12 rounded-2xl flex items-center justify-center border border-indigo-900 mb-6">
                <Users className="h-6 w-6 text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold mb-3">{t.val1Title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t.val1Desc}
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl">
              <div className="bg-emerald-950/60 w-12 h-12 rounded-2xl flex items-center justify-center border border-emerald-900 mb-6">
                <MessageSquare className="h-6 w-6 text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold mb-3">{t.val2Title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t.val2Desc}
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl">
              <div className="bg-violet-950/60 w-12 h-12 rounded-2xl flex items-center justify-center border border-violet-900 mb-6">
                <Zap className="h-6 w-6 text-violet-400" />
              </div>
              <h3 className="text-lg font-bold mb-3">{t.val3Title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t.val3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lead Capture Registration */}
      <section id="register" className="py-24 relative overflow-hidden bg-slate-950">
        <div className="absolute bottom-0 right-1/2 translate-x-1/2 w-[600px] h-[300px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-8 md:p-12 rounded-3xl shadow-2xl">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-extrabold tracking-tight mb-3">
                {t.leadTitle}
              </h2>
              <p className="text-slate-400">
                {t.leadSubtitle}
              </p>
              {spotsLeft > 0 ? (
                <div className="inline-flex items-center space-x-2 mt-4 bg-emerald-950/60 border border-emerald-900/60 px-4 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    {spotsLeft} {t.leadPromoCount}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-2 mt-4 bg-slate-900 border border-slate-800 px-4 py-1.5 rounded-full">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {t.leadWaitlist}
                  </span>
                </div>
              )}
            </div>

            {submitStatus && (
              <div 
                className={`p-4 rounded-xl mb-8 border ${
                  submitStatus.success 
                    ? "bg-emerald-950/80 border-emerald-800 text-emerald-300" 
                    : "bg-red-950/80 border-red-800 text-red-300"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold text-sm">{submitStatus.message}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-xs uppercase tracking-wider font-bold text-slate-400 mb-2">
                    {t.labelName}
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-colors text-white"
                    placeholder={t.placeholderName}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs uppercase tracking-wider font-bold text-slate-400 mb-2">
                    {t.labelEmail}
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-colors text-white"
                    placeholder={t.placeholderEmail}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs uppercase tracking-wider font-bold text-slate-400 mb-2">
                  {t.labelPhone}
                </label>
                <input
                  type="tel"
                  id="phone"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-colors text-white"
                  placeholder={t.placeholderPhone}
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs uppercase tracking-wider font-bold text-slate-400 mb-2">
                  {t.labelMsg}
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-colors text-white"
                  placeholder={t.placeholderMsg}
                />
              </div>

              {spotsLeft > 0 && (
                <div className="flex items-center space-x-3 bg-indigo-950/30 border border-indigo-900/40 p-4 rounded-xl">
                  <input
                    type="checkbox"
                    id="claimPromo"
                    checked={formData.claimPromo}
                    onChange={(e) => setFormData({ ...formData, claimPromo: e.target.checked })}
                    className="h-4.5 w-4.5 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 bg-slate-950"
                  />
                  <label htmlFor="claimPromo" className="text-xs sm:text-sm text-slate-300 cursor-pointer">
                    {t.labelPromoCheck}
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold py-4 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {isSubmitting ? t.submitting : t.submitBtn}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <div className="flex justify-center space-x-6 mb-6">
            <span className="hover:text-slate-300 cursor-pointer">{t.terms}</span>
            <span className="hover:text-slate-300 cursor-pointer">{t.privacy}</span>
            <span className="hover:text-slate-300 cursor-pointer">{t.contact}</span>
          </div>
          <p>© {new Date().getFullYear()} Learn Up Language Academy. All rights reserved.</p>
        </div>
      </footer>

      {/* Floating WhatsApp Action */}
      <a
        href="https://wa.me/905319773113?text=Hello%20Learn%20Up!%20I'm%20interested%20in%20enrolling%20in%20your%20online%20language%20program."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 p-4 rounded-full shadow-2xl z-50 transition-all hover:scale-110 flex items-center justify-center border border-emerald-400/20"
        title="Chat with us on WhatsApp"
        id="floating-whatsapp-widget"
      >
        <MessageSquare className="h-6 w-6 text-white" />
      </a>
    </div>
  );
}
