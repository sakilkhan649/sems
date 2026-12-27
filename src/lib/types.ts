export type Lang = "en" | "bn";

export type UserRole = "principal" | "admin" | "teacher" | "student";

export interface UserSummary {
  id: number;
  email: string;
  username: string;
  full_name: string;
  full_name_bn?: string | null;
  role: UserRole;
  phone?: string | null;
  is_active: boolean;
  teacher_id?: number | null;
  student_id?: number | null;
}

export interface SchoolSettings {
  id: number;
  name_en: string;
  name_bn: string;
  tagline_en: string;
  tagline_bn: string;
  address_en: string;
  address_bn: string;
  phone: string;
  email: string;
  website: string;
  eiin: string;
  established_year: string;
  academic_year: string;
  currency_symbol: string;
  logo_url: string;
  primary_color: string;
  default_monthly_fee: number;
  principal_name_en: string;
  principal_name_bn: string;
  storage_mode?: string;
  payment_mode?: string;
}

export interface SchoolClass {
  id: number;
  name_en: string;
  name_bn: string;
  section: string;
  room_no: string;
  monthly_fee: number;
  class_teacher_id?: number | null;
  class_teacher_name?: string | null;
  class_teacher_name_bn?: string | null;
  student_count: number;
}

export interface TeacherItem {
  id: number;
  employee_code: string;
  full_name: string;
  full_name_bn?: string | null;
  designation: string;
  subject: string;
  qualification: string;
  phone?: string | null;
  email?: string | null;
  salary: number;
  joining_date?: string | null;
  status: string;
  assigned_classes: string[];
  recent_activity_count: number;
  last_activity: string;
}

export interface StudentItem {
  id: number;
  student_code: string;
  roll_number: number;
  full_name: string;
  full_name_bn?: string | null;
  gender: string;
  date_of_birth?: string | null;
  blood_group?: string | null;
  class_id: number | null;
  class_name_en: string;
  class_name_bn: string;
  section: string;
  guardian_name: string;
  guardian_phone: string;
  address?: string | null;
  admission_date?: string | null;
  academic_status: string;
  progress_note: string;
  status: string;
  attendance_rate: number;
  due_amount: number;
}

export interface PaymentInfo {
  id?: number;
  receipt_no: string;
  transaction_id: string;
  amount?: number;
  method: string;
  payer_phone?: string | null;
  gateway_mode?: string;
  paid_at: string;
}

export interface FeeInvoice {
  id: number;
  invoice_no: string;
  student_id?: number;
  student_code?: string;
  student_name?: string;
  student_name_bn?: string;
  guardian_name?: string;
  guardian_phone?: string;
  class_name_en?: string;
  class_name_bn?: string;
  roll_number?: number;
  title_en: string;
  title_bn: string;
  fee_type: string;
  month_label?: string | null;
  amount: number;
  due_date: string;
  status: "paid" | "unpaid";
  payment?: PaymentInfo | null;
}

export interface StudentProfile extends StudentItem {
  attendance_summary: {
    present: number;
    absent: number;
    late: number;
    leave: number;
  };
  attendance_records: Array<{
    id: number;
    date: string;
    status: string;
    remarks: string;
  }>;
  exam_reports: Array<{
    exam_id: number;
    exam_name_en: string;
    exam_name_bn: string;
    term: string;
    exam_date?: string | null;
    gpa: number;
    average_marks: number;
    subjects: Array<{
      id: number;
      subject: string;
      marks_obtained: number;
      total_marks: number;
      grade: string;
      gpa: number;
      remarks: string;
    }>;
  }>;
  invoices: FeeInvoice[];
  progress_updates: Array<{
    id: number;
    author_name: string;
    category: string;
    rating: number;
    note: string;
    created_at: string;
  }>;
}

export interface DashboardOverview {
  role: UserRole;
  stats: {
    total_students: number;
    total_teachers: number;
    total_classes: number;
    today_attendance_rate: number;
    today_present: number;
    today_absent: number;
    total_fee_collected: number;
    total_fee_due: number;
    total_income: number;
    total_expense: number;
    net_balance: number;
  };
  attendance_trend: Array<{
    label: string;
    date: string;
    rate: number;
    present: number;
    absent: number;
  }>;
  class_distribution: Array<{
    id: number;
    name_en: string;
    name_bn: string;
    section: string;
    students: number;
  }>;
  recent_activity: Array<{
    id: number;
    teacher_name: string;
    action: string;
    details: string;
    created_at: string;
  }>;
  recent_notices: Array<{
    id: number;
    title_en: string;
    title_bn: string;
    priority: string;
    audience: string;
    published_at: string;
  }>;
  student_summary?: {
    student_id: number;
    student_code: string;
    attendance_rate: number;
    due_amount: number;
    average_gpa: number;
    academic_status: string;
  };
}

export interface ExamItem {
  id: number;
  name_en: string;
  name_bn: string;
  term: string;
  academic_year: string;
  class_id: number | null;
  class_name_en: string;
  class_name_bn: string;
  exam_date?: string | null;
  is_published: boolean;
  result_count: number;
}

export interface NoticeItem {
  id: number;
  title_en: string;
  title_bn: string;
  content_en: string;
  content_bn: string;
  audience: string;
  priority: string;
  author_name: string;
  is_pinned: boolean;
  published_at: string;
}

export interface FinanceEntry {
  id: number;
  entry_type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
  reference_no: string;
  entry_date: string;
  recorded_by: string;
}

export interface FinanceSummary {
  total_income: number;
  total_expense: number;
  net_balance: number;
  income_breakdown: Array<{ category: string; amount: number }>;
  expense_breakdown: Array<{ category: string; amount: number }>;
  entries: FinanceEntry[];
}
