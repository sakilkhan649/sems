import { Lang } from "./types";

const en = {
  brandShort: "SEMS",
  brandFull: "Smart Education Management System",
  liveDemo: "Live Demo Portal",
  proposalBadge: "Business Proposal & Live Portal",
  navFeatures: "Features",
  navComparison: "Why SEMS",
  navPricing: "Implementation",
  navTeam: "Team",
  navLogin: "Sign In",
  navDashboard: "Go to Dashboard",

  heroSubtitle: "Prepared for",
  heroTitle: "Modern Digital Portal & Full Automation for",
  heroDesc:
    "Eliminate paperwork, automate tuition fee collection with instant digital receipts, track daily attendance, publish GPA report cards, and keep parents connected from anywhere.",
  heroPrimaryCta: "Launch Live Demo",
  heroSecondaryCta: "Explore Features",

  statsStudents: "Active Students",
  statsTeachers: "Qualified Faculty",
  statsAttendance: "Avg. Attendance",
  statsClasses: "Digital Classrooms",

  featuresTag: "Core Modules",
  featuresTitle: "Everything Your Institution Needs in One Portal",
  featuresDesc:
    "Designed specifically for schools, madrasahs, and colleges with effortless role-based dashboards and zero coding required.",

  f1Title: "Student Digital Profile",
  f1Desc:
    "Individual profile for every student containing daily attendance, academic progress notes, exam results, and fee payment history.",
  f2Title: "Automated Fee & Payment",
  f2Desc:
    "Pay monthly tuition and exam fees from home via bKash, Nagad, Rocket, or Card with instant printable digital receipts.",
  f3Title: "Class Teacher Portal",
  f3Desc:
    "Take class-wise digital attendance in seconds, update student progress ratings, and enter exam marks with automatic GPA grading.",
  f4Title: "Principal Master Panel",
  f4Desc:
    "Real-time institution oversight from one screen: school-wide attendance analytics, income-expense ledger, and teacher activity logs.",
  f5Title: "No-Code Easy Admin",
  f5Desc:
    "Change school name, logo, classes, fees, students, and notices effortlessly—any office assistant can operate it without coding skills.",

  compTag: "Impact & Transformation",
  compTitle: "Manual Process vs. SEMS Smart Portal",
  compTraditional: "Traditional Manual Method",
  compSmart: "SEMS Smart Web Portal",
  c1Old: "Register books and manual result sheets consume huge time and effort.",
  c1New: "Digital attendance in clicks and automatic NCTB GPA result sheets.",
  c2Old: "Long queues for fee collection and high risk of accounting mismatches.",
  c2New: "100% transparent auto-payment with instant digital receipts & ledger sync.",
  c3Old: "Parents rarely receive timely updates on their child's daily progress.",
  c3New: "Guardians log in anytime to check attendance, grades, notes & dues.",

  pricingTag: "Implementation & Service",
  pricingTitle: "Tailored Setup, Training & Dedicated Support",
  pricingDesc:
    "Transparent one-time setup and flexible monthly or annual maintenance tailored to your student count—finalized after your live demo.",
  p1Title: "Custom Branding & Setup",
  p1Desc: "Complete portal setup with your institution's name, logo, classes, and academic structure.",
  p2Title: "Free Staff Training",
  p2Desc: "Hands-on training sessions for teachers, accountants, and office staff at zero extra cost.",
  p3Title: "24/7 Developer Support",
  p3Desc: "Dedicated ongoing maintenance, updates, cloud hosting assistance, and technical support.",
  pCtaTitle: "Schedule a Live Demo",
  pCtaDesc:
    "Try every role directly inside this live portal right now, or contact our developer team to arrange a presentation for your institution.",

  teamTag: "Developer Team & Co-Founders",
  teamTitle: "Built by Dedicated Developers",
  teamCollege: "Student, Bhawal Badre Alam Govt. College, Gazipur",
  cofounderRole: "Co-Founder & Developer",

  // Auth / Login
  loginTitle: "Sign in to SEMS Portal",
  loginSubtitle: "Access your role-based dashboard securely",
  emailOrUsername: "Email or Username",
  password: "Password",
  signInBtn: "Sign In",
  signingIn: "Signing in...",
  quickDemoTitle: "One-Click Live Demo Accounts",
  quickDemoHint: "Click any role card to auto-fill and enter instantly.",
  backHome: "Back to Home",

  rolePrincipal: "Principal",
  roleAdmin: "No-Code Admin",
  roleTeacher: "Class Teacher",
  roleStudent: "Student / Parent",

  // Sidebar
  navOverview: "Overview",
  navPrincipalPanel: "Principal Panel",
  navAdminPanel: "No-Code Admin",
  navTeacherPanel: "Teacher Portal",
  navStudents: "Students",
  navAttendance: "Attendance",
  navExams: "Exams & Results",
  navFees: "Fees & Payments",
  navFinance: "Income & Expense",
  navNotices: "Notices",
  logout: "Sign Out",
  myProfile: "My Profile",

  // Common Dashboard
  loading: "Loading data...",
  save: "Save Changes",
  cancel: "Cancel",
  close: "Close",
  delete: "Delete",
  search: "Search...",
  all: "All",
  status: "Status",
  actions: "Actions",
  printReceipt: "Print / Save PDF",
  payNow: "Pay Now",
  viewReceipt: "View Receipt",
  paid: "Paid",
  unpaid: "Unpaid",
  present: "Present",
  absent: "Absent",
  late: "Late",
  leave: "Leave",
  totalStudents: "Total Students",
  totalTeachers: "Total Teachers",
  totalClasses: "Total Classes",
  todayAttendance: "Today's Attendance",
  feeCollected: "Fees Collected",
  feeDue: "Pending Dues",
  totalIncome: "Total Income",
  totalExpense: "Total Expense",
  netBalance: "Net Balance",
  recentActivity: "Teacher Activity Monitor",
  recentNotices: "Recent Notices",
  classDistribution: "Students by Class",
  attendanceTrend: "7-Day Attendance Trend",
  demoPaymentNote:
    "Demo Payment Mode active — transactions generate instant verified receipts without real charges.",
  ephemeralDbWarning:
    "Running on temporary Vercel demo storage. Set DATABASE_URL (PostgreSQL) in Vercel Environment Variables for permanent storage.",
};

const bn: typeof en = {
  brandShort: "SEMS",
  brandFull: "স্মার্ট এডুকেশন ম্যানেজমেন্ট সিস্টেম",
  liveDemo: "লাইভ ডেমো পোর্টাল",
  proposalBadge: "বিজনেস প্রপোজাল ও লাইভ পোর্টাল",
  navFeatures: "বৈশিষ্ট্য",
  navComparison: "কেন SEMS",
  navPricing: "বাস্তবায়ন",
  navTeam: "টিম",
  navLogin: "লগইন",
  navDashboard: "ড্যাশবোর্ডে যান",

  heroSubtitle: "প্রস্তুত করা হয়েছে",
  heroTitle: "আধুনিক ওয়েব পোর্টাল ও সম্পূর্ণ অটোমেশন সলিউশন —",
  heroDesc:
    "কাগজের ব্যবহার কমান, বিকাশ/নগদ/রকেটে অনলাইন বেতন আদায় ও ডিজিটাল রসিদ তৈরি করুন, ডিজিটাল হাজিরা নিন, স্বয়ংক্রিয় GPA ফলাফল প্রকাশ করুন এবং অভিভাবকদের সাথে কার্যকর ডিজিটাল সংযোগ গড়ে তুলুন।",
  heroPrimaryCta: "লাইভ ডেমো চালু করুন",
  heroSecondaryCta: "ফিচারসমূহ দেখুন",

  statsStudents: "মোট শিক্ষার্থী",
  statsTeachers: "অভিজ্ঞ শিক্ষকবৃন্দ",
  statsAttendance: "গড় উপস্থিতি",
  statsClasses: "ডিজিটাল শ্রেণিকক্ষ",

  featuresTag: "মূল মডিউলসমূহ",
  featuresTitle: "একটি পোর্টালেই আপনার প্রতিষ্ঠানের সব সমাধান",
  featuresDesc:
    "স্কুল, মাদ্রাসা ও কলেজের জন্য বিশেষভাবে নির্মিত — সহজ ব্যবহারযোগ্য ড্যাশবোর্ড এবং কোনো কোডিং জ্ঞানের প্রয়োজন নেই।",

  f1Title: "শিক্ষার্থী ডিজিটাল প্রোফাইল",
  f1Desc:
    "প্রতিটি শিক্ষার্থীর জন্য স্বতন্ত্র প্রোফাইল যেখানে দৈনিক উপস্থিতি, পড়াশোনার অগ্রগতি, পরীক্ষার ফলাফল ও বেতনের ইতিহাস সংরক্ষিত থাকে।",
  f2Title: "অটো পেমেন্ট সিস্টেম",
  f2Desc:
    "ঘরে বসেই বিকাশ, নগদ, রকেট বা কার্ডের মাধ্যমে মাসিক বেতন ও পরীক্ষার ফি পরিশোধ করে তাৎক্ষণিক ডিজিটাল রসিদ সংগ্রহ করুন।",
  f3Title: "শিক্ষক ড্যাশবোর্ড",
  f3Desc:
    "কয়েক ক্লিকে ক্লাসের ডিজিটাল হাজিরা নেওয়া, শিক্ষার্থীর অগ্রগতি আপডেট এবং পরীক্ষার নম্বর এন্ট্রি করে স্বয়ংক্রিয় GPA তৈরি করুন।",
  f4Title: "প্রতিষ্ঠান প্রধানের প্যানেল",
  f4Desc:
    "একটি মাত্র ড্যাশবোর্ড থেকে পুরো প্রতিষ্ঠানের উপস্থিতি, আয়-ব্যয়ের হিসাব এবং শিক্ষকদের কার্যক্রম সার্বক্ষণিক পর্যবেক্ষণ করুন।",
  f5Title: "নো-কোড অ্যাডমিন প্যানেল",
  f5Desc:
    "প্রতিষ্ঠানের নাম, লোগো, শ্রেণি, বেতন, শিক্ষার্থী ও নোটিশ অত্যন্ত সহজে পরিচালনা করুন—কোনো প্রোগ্রামিং জ্ঞানের প্রয়োজন নেই।",

  compTag: "সুবিধা ও রূপান্তর",
  compTitle: "প্রচলিত ম্যানুয়াল পদ্ধতি বনাম SEMS স্মার্ট পোর্টাল",
  compTraditional: "প্রচলিত ম্যানুয়াল পদ্ধতি",
  compSmart: "SEMS স্মার্ট ওয়েব পোর্টাল",
  c1Old: "খাতায় হাজিরা ও রেজাল্ট তৈরিতে প্রচুর সময় ও শ্রম ব্যয় হয়।",
  c1New: "মাত্র কয়েক ক্লিকেই ডিজিটাল হাজিরা ও স্বয়ংক্রিয় GPA রেজাল্ট শিট।",
  c2Old: "বেতন আদায়ে দীর্ঘ লাইন ও হিসাবের গরমিল হওয়ার ঝুঁকি থাকে।",
  c2New: "১০০% স্বচ্ছ অটো-পেমেন্ট, ডিজিটাল রসিদ ও স্বয়ংক্রিয় হিসাবরক্ষণ।",
  c3Old: "অভিভাবকরা নিয়মিত সন্তানের পড়াশোনার খোঁজ পান না।",
  c3New: "অভিভাবকরা যেকোনো সময় লগইন করে সন্তানের আপডেট দেখতে পারবেন।",

  pricingTag: "বাস্তবায়ন ও সেবা",
  pricingTitle: "কাস্টম সেটআপ, প্রশিক্ষণ ও সার্বক্ষণিক সাপোর্ট",
  pricingDesc:
    "শিক্ষার্থী সংখ্যা ও চাহিদার ওপর ভিত্তি করে সাশ্রয়ী এককালীন সেটআপ চার্জ ও মাসিক/বাৎসরিক মেইনটেন্যান্স ফি (লাইভ ডেমো শেষে চূড়ান্ত করা হবে)।",
  p1Title: "কাস্টম ব্র্যান্ডিং ও সেটআপ",
  p1Desc: "প্রতিষ্ঠানের নাম, লোগো, শ্রেণি ও কাঠামো অনুযায়ী সম্পূর্ণ ব্র্যান্ডেড ওয়েবসাইট সেটআপ।",
  p2Title: "বিনামূল্যে ব্যবহারবিধি প্রশিক্ষণ",
  p2Desc: "শিক্ষক, হিসাবরক্ষক ও অফিস স্টাফদের জন্য বিনামূল্যে হাতে-কলমে প্রশিক্ষণ।",
  p3Title: "ডেডিকেটেড ডেভেলপার সাপোর্ট",
  p3Desc: "যেকোনো কারিগরি সহায়তা, আপডেট ও রক্ষণাবেক্ষণের জন্য সার্বক্ষণিক সাপোর্ট।",
  pCtaTitle: "লাইভ ডেমো দেখুন",
  pCtaDesc:
    "এই পোর্টালে এখনই প্রতিটি রোল টেস্ট করুন অথবা আপনার প্রতিষ্ঠানে সরাসরি প্রেজেন্টেশনের জন্য আমাদের সাথে যোগাযোগ করুন।",

  teamTag: "ডেভেলপার টিম ও কো-ফাউন্ডার",
  teamTitle: "যাঁদের তৈরি এই সিস্টেম",
  teamCollege: "শিক্ষার্থী, ভাওয়াল বদরে আলম সরকারি কলেজ, গাজীপুর",
  cofounderRole: "কো-ফাউন্ডার ও ডেভেলপার",

  loginTitle: "SEMS পোর্টালে লগইন করুন",
  loginSubtitle: "আপনার রোল অনুযায়ী নিরাপদে ড্যাশবোর্ডে প্রবেশ করুন",
  emailOrUsername: "ইমেইল বা ইউজারনেম",
  password: "পাসওয়ার্ড",
  signInBtn: "লগইন করুন",
  signingIn: "লগইন হচ্ছে...",
  quickDemoTitle: "এক ক্লিকে লাইভ ডেমো অ্যাকাউন্ট",
  quickDemoHint: "সরাসরি প্রবেশ করতে নিচের যেকোনো রোল কার্ডে ক্লিক করুন।",
  backHome: "হোম পেজে ফিরুন",

  rolePrincipal: "প্রধান শিক্ষক",
  roleAdmin: "নো-কোড অ্যাডমিন",
  roleTeacher: "শ্রেণি শিক্ষক",
  roleStudent: "শিক্ষার্থী / অভিভাবক",

  navOverview: "ওভারভিউ",
  navPrincipalPanel: "প্রধান শিক্ষক প্যানেল",
  navAdminPanel: "নো-কোড অ্যাডমিন",
  navTeacherPanel: "শিক্ষক পোর্টাল",
  navStudents: "শিক্ষার্থীবৃন্দ",
  navAttendance: "ডিজিটাল হাজিরা",
  navExams: "পরীক্ষা ও ফলাফল",
  navFees: "বেতন ও পেমেন্ট",
  navFinance: "আয়-ব্যয়ের হিসাব",
  navNotices: "নোটিশ বোর্ড",
  logout: "লগআউট",
  myProfile: "আমার প্রোফাইল",

  loading: "তথ্য লোড হচ্ছে...",
  save: "সংরক্ষণ করুন",
  cancel: "বাতিল",
  close: "বন্ধ করুন",
  delete: "মুছে ফেলুন",
  search: "খুঁজুন...",
  all: "সকল",
  status: "অবস্থা",
  actions: "অ্যাকশন",
  printReceipt: "প্রিন্ট / PDF সংরক্ষণ",
  payNow: "পেমেন্ট করুন",
  viewReceipt: "রসিদ দেখুন",
  paid: "পরিশোধিত",
  unpaid: "বকেয়া",
  present: "উপস্থিত",
  absent: "অনুপস্থিত",
  late: "বিলম্ব",
  leave: "ছুটি",
  totalStudents: "মোট শিক্ষার্থী",
  totalTeachers: "মোট শিক্ষক",
  totalClasses: "মোট শ্রেণি",
  todayAttendance: "আজকের উপস্থিতি",
  feeCollected: "আদায়কৃত ফি",
  feeDue: "বকেয়া ফি",
  totalIncome: "মোট আয়",
  totalExpense: "মোট ব্যয়",
  netBalance: "নিট ব্যালেন্স",
  recentActivity: "শিক্ষকদের কার্যক্রম",
  recentNotices: "সাম্প্রতিক নোটিশ",
  classDistribution: "শ্রেণিভিত্তিক শিক্ষার্থী",
  attendanceTrend: "৭ দিনের উপস্থিতির হার",
  demoPaymentNote:
    "ডেমো পেমেন্ট মোড চালু আছে — বাস্তব টাকা না কেটেই তাৎক্ষণিক ডিজিটাল রসিদ তৈরি হবে।",
  ephemeralDbWarning:
    "বর্তমানে অস্থায়ী Vercel ডেমো ডাটাবেজ চলছে। স্থায়ীভাবে ডেটা সংরক্ষণের জন্য Vercel-এ DATABASE_URL (PostgreSQL) সেট করুন।",
};

export type Dictionary = typeof en;

export const DICTIONARIES: Record<Lang, Dictionary> = { en, bn };

export function pickText(lang: Lang, textEn?: string | null, textBn?: string | null): string {
  if (lang === "bn") {
    return (textBn && textBn.trim()) || textEn || "";
  }
  return (textEn && textEn.trim()) || textBn || "";
}
