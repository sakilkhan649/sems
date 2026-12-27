from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field


# --- Auth ---
class LoginRequest(BaseModel):
    identifier: str = Field(..., description="Email or username")
    password: str


class UserSummary(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    full_name_bn: Optional[str] = None
    role: str
    phone: Optional[str] = None
    is_active: bool
    teacher_id: Optional[int] = None
    student_id: Optional[int] = None


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserSummary


class UserCreate(BaseModel):
    email: str
    username: str
    full_name: str
    full_name_bn: Optional[str] = None
    role: str
    phone: Optional[str] = None
    password: str = Field(..., min_length=6)


# --- Settings (No-Code Admin) ---
class SchoolSettingsUpdate(BaseModel):
    name_en: Optional[str] = None
    name_bn: Optional[str] = None
    tagline_en: Optional[str] = None
    tagline_bn: Optional[str] = None
    address_en: Optional[str] = None
    address_bn: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    eiin: Optional[str] = None
    established_year: Optional[str] = None
    academic_year: Optional[str] = None
    currency_symbol: Optional[str] = None
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    default_monthly_fee: Optional[float] = None
    principal_name_en: Optional[str] = None
    principal_name_bn: Optional[str] = None


# --- Classes ---
class ClassCreate(BaseModel):
    name_en: str
    name_bn: str
    section: str = "A"
    room_no: str = "101"
    monthly_fee: float = 1500.0
    class_teacher_id: Optional[int] = None


class ClassUpdate(BaseModel):
    name_en: Optional[str] = None
    name_bn: Optional[str] = None
    section: Optional[str] = None
    room_no: Optional[str] = None
    monthly_fee: Optional[float] = None
    class_teacher_id: Optional[int] = None


# --- Students ---
class StudentCreate(BaseModel):
    student_code: Optional[str] = None
    roll_number: int
    full_name: str
    full_name_bn: Optional[str] = None
    gender: str = "male"
    date_of_birth: Optional[date] = None
    blood_group: Optional[str] = None
    class_id: int
    guardian_name: str
    guardian_phone: str
    address: Optional[str] = None
    academic_status: str = "Good"
    progress_note: Optional[str] = ""


class StudentUpdate(BaseModel):
    roll_number: Optional[int] = None
    full_name: Optional[str] = None
    full_name_bn: Optional[str] = None
    gender: Optional[str] = None
    date_of_birth: Optional[date] = None
    blood_group: Optional[str] = None
    class_id: Optional[int] = None
    guardian_name: Optional[str] = None
    guardian_phone: Optional[str] = None
    address: Optional[str] = None
    academic_status: Optional[str] = None
    progress_note: Optional[str] = None
    status: Optional[str] = None


class ProgressCreate(BaseModel):
    category: str = "Academic"
    rating: int = Field(default=4, ge=1, le=5)
    note: str
    academic_status: Optional[str] = None


# --- Teachers ---
class TeacherCreate(BaseModel):
    employee_code: Optional[str] = None
    full_name: str
    full_name_bn: Optional[str] = None
    designation: str = "Assistant Teacher"
    subject: str = "General"
    qualification: str = "B.A. (Hons), M.A."
    phone: Optional[str] = None
    email: Optional[str] = None
    salary: float = 22000.0


# --- Attendance ---
class AttendanceRecordInput(BaseModel):
    student_id: int
    status: str  # present, absent, late, leave
    remarks: Optional[str] = None


class BulkAttendanceRequest(BaseModel):
    class_id: int
    date: date
    records: list[AttendanceRecordInput]


# --- Exams & Results ---
class ExamCreate(BaseModel):
    name_en: str
    name_bn: str
    term: str = "Mid-Term"
    academic_year: str = "2026"
    class_id: Optional[int] = None
    exam_date: Optional[date] = None


class MarkEntryItem(BaseModel):
    student_id: int
    marks_obtained: float = Field(..., ge=0)
    total_marks: float = Field(default=100.0, gt=0)
    remarks: Optional[str] = None


class BulkMarksRequest(BaseModel):
    exam_id: int
    subject: str
    entries: list[MarkEntryItem]


# --- Fees & Payments ---
class InvoiceCreate(BaseModel):
    student_id: int
    title_en: str
    title_bn: str
    fee_type: str = "tuition"
    month_label: Optional[str] = None
    amount: float = Field(..., gt=0)
    due_date: date


class BulkInvoiceRequest(BaseModel):
    class_id: int
    title_en: str
    title_bn: str
    fee_type: str = "tuition"
    month_label: str
    amount: Optional[float] = None
    due_date: date


class PayInvoiceRequest(BaseModel):
    method: str  # bkash, nagad, rocket, card, cash
    payer_phone: Optional[str] = None


# --- Finance ---
class FinanceEntryCreate(BaseModel):
    entry_type: str  # income, expense
    category: str
    description: str
    amount: float = Field(..., gt=0)
    reference_no: Optional[str] = None
    entry_date: Optional[date] = None


# --- Notices ---
class NoticeCreate(BaseModel):
    title_en: str
    title_bn: str
    content_en: str
    content_bn: str
    audience: str = "all"
    priority: str = "normal"
    is_pinned: bool = False
