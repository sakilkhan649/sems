from datetime import datetime, date

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from backend.database import Base


class SchoolSettings(Base):
    """No-Code configurable branding & institution metadata."""

    __tablename__ = "school_settings"

    id = Column(Integer, primary_key=True, index=True)
    name_en = Column(String(200), nullable=False, default="Shaheen Islamic School")
    name_bn = Column(String(200), nullable=False, default="শাহীন ইসলামিক স্কুল")
    tagline_en = Column(
        String(300),
        default="Excellence in Modern & Islamic Education",
    )
    tagline_bn = Column(
        String(300),
        default="আধুনিক ও ইসলামিক শিক্ষায় উৎকর্ষতার অনন্য প্রতিষ্ঠান",
    )
    address_en = Column(String(300), default="Gazipur Sadar, Gazipur-1700, Bangladesh")
    address_bn = Column(String(300), default="গাজীপুর সদর, গাজীপুর-১৭০০, বাংলাদেশ")
    phone = Column(String(50), default="+880 1853-648887")
    email = Column(String(120), default="info@shaheenislamic.edu.bd")
    website = Column(String(150), default="https://sems-portal.vercel.app")
    eiin = Column(String(50), default="108942")
    established_year = Column(String(20), default="2014")
    academic_year = Column(String(20), default="2026")
    currency_symbol = Column(String(10), default="৳")
    logo_url = Column(String(500), default="/images/logo.webp")
    primary_color = Column(String(20), default="#047857")
    default_monthly_fee = Column(Float, default=1500.0)
    principal_name_en = Column(String(150), default="Mawlana Abdul Karim")
    principal_name_bn = Column(String(150), default="মাওলানা আব্দুল করিম")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(150), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    full_name_bn = Column(String(150), nullable=True)
    role = Column(String(30), nullable=False, index=True)  # principal, admin, teacher, student
    phone = Column(String(40), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    teacher_profile = relationship("Teacher", back_populates="user", uselist=False)
    student_profile = relationship("Student", back_populates="user", uselist=False)


class SchoolClass(Base):
    __tablename__ = "school_classes"

    id = Column(Integer, primary_key=True, index=True)
    name_en = Column(String(100), nullable=False)
    name_bn = Column(String(100), nullable=False)
    section = Column(String(40), default="A")
    room_no = Column(String(30), default="101")
    monthly_fee = Column(Float, default=1500.0)
    class_teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    class_teacher = relationship("Teacher", back_populates="assigned_classes", foreign_keys=[class_teacher_id])
    students = relationship("Student", back_populates="school_class")


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, unique=True)
    employee_code = Column(String(40), unique=True, index=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    full_name_bn = Column(String(150), nullable=True)
    designation = Column(String(100), default="Assistant Teacher")
    subject = Column(String(100), default="General")
    qualification = Column(String(150), default="B.A. (Hons), M.A.")
    phone = Column(String(40), nullable=True)
    email = Column(String(150), nullable=True)
    salary = Column(Float, default=22000.0)
    joining_date = Column(Date, default=date.today)
    status = Column(String(30), default="active")

    user = relationship("User", back_populates="teacher_profile")
    assigned_classes = relationship(
        "SchoolClass", back_populates="class_teacher", foreign_keys=[SchoolClass.class_teacher_id]
    )
    activity_logs = relationship("TeacherActivityLog", back_populates="teacher")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, unique=True)
    student_code = Column(String(40), unique=True, index=True, nullable=False)
    roll_number = Column(Integer, nullable=False)
    full_name = Column(String(150), nullable=False)
    full_name_bn = Column(String(150), nullable=True)
    gender = Column(String(20), default="male")
    date_of_birth = Column(Date, nullable=True)
    blood_group = Column(String(10), nullable=True)
    class_id = Column(Integer, ForeignKey("school_classes.id", ondelete="SET NULL"), nullable=True)
    guardian_name = Column(String(150), nullable=False)
    guardian_phone = Column(String(40), nullable=False)
    address = Column(String(300), nullable=True)
    admission_date = Column(Date, default=date.today)
    academic_status = Column(String(40), default="Good")  # Excellent, Good, Needs Attention
    progress_note = Column(Text, default="")
    status = Column(String(30), default="active")  # active, inactive, graduated

    user = relationship("User", back_populates="student_profile")
    school_class = relationship("SchoolClass", back_populates="students")
    attendances = relationship("Attendance", back_populates="student", cascade="all, delete-orphan")
    results = relationship("ExamResult", back_populates="student", cascade="all, delete-orphan")
    invoices = relationship("FeeInvoice", back_populates="student", cascade="all, delete-orphan")
    progress_updates = relationship("ProgressUpdate", back_populates="student", cascade="all, delete-orphan")


class Attendance(Base):
    __tablename__ = "attendances"
    __table_args__ = (
        UniqueConstraint("student_id", "date", name="uq_student_attendance_date"),
    )

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    class_id = Column(Integer, ForeignKey("school_classes.id", ondelete="SET NULL"), nullable=True, index=True)
    date = Column(Date, nullable=False, index=True)
    status = Column(String(20), nullable=False, default="present")  # present, absent, late, leave
    remarks = Column(String(250), nullable=True)
    marked_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="attendances")


class ProgressUpdate(Base):
    __tablename__ = "progress_updates"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="SET NULL"), nullable=True)
    author_name = Column(String(150), nullable=False)
    category = Column(String(50), default="Academic")  # Academic, Behavior, Attendance, Quran/Hifz
    rating = Column(Integer, default=4)  # 1-5
    note = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="progress_updates")


class Exam(Base):
    __tablename__ = "exams"

    id = Column(Integer, primary_key=True, index=True)
    name_en = Column(String(150), nullable=False)
    name_bn = Column(String(150), nullable=False)
    term = Column(String(60), default="Mid-Term")
    academic_year = Column(String(20), default="2026")
    class_id = Column(Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=True)
    exam_date = Column(Date, default=date.today)
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    results = relationship("ExamResult", back_populates="exam", cascade="all, delete-orphan")


class ExamResult(Base):
    __tablename__ = "exam_results"
    __table_args__ = (
        UniqueConstraint("exam_id", "student_id", "subject", name="uq_exam_student_subject"),
    )

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    subject = Column(String(100), nullable=False)
    marks_obtained = Column(Float, nullable=False)
    total_marks = Column(Float, default=100.0)
    grade = Column(String(10), nullable=False)
    gpa = Column(Float, nullable=False)
    remarks = Column(String(200), nullable=True)
    entered_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    exam = relationship("Exam", back_populates="results")
    student = relationship("Student", back_populates="results")


class FeeInvoice(Base):
    __tablename__ = "fee_invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_no = Column(String(60), unique=True, index=True, nullable=False)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    title_en = Column(String(160), nullable=False)
    title_bn = Column(String(160), nullable=False)
    fee_type = Column(String(50), default="tuition")  # tuition, exam, admission, transport, other
    month_label = Column(String(40), nullable=True)
    amount = Column(Float, nullable=False)
    due_date = Column(Date, nullable=False)
    status = Column(String(20), default="unpaid", index=True)  # unpaid, paid
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="invoices")
    payment = relationship("Payment", back_populates="invoice", uselist=False, cascade="all, delete-orphan")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    receipt_no = Column(String(60), unique=True, index=True, nullable=False)
    transaction_id = Column(String(80), unique=True, index=True, nullable=False)
    invoice_id = Column(Integer, ForeignKey("fee_invoices.id", ondelete="CASCADE"), nullable=False, unique=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    method = Column(String(40), nullable=False)  # bkash, nagad, rocket, card, cash
    payer_phone = Column(String(40), nullable=True)
    gateway_mode = Column(String(20), default="demo")  # demo, sslcommerz, bkash_live
    paid_at = Column(DateTime, default=datetime.utcnow)

    invoice = relationship("FeeInvoice", back_populates="payment")


class FinancialTransaction(Base):
    """Unified income-expense ledger for Principal Master Panel."""

    __tablename__ = "financial_transactions"

    id = Column(Integer, primary_key=True, index=True)
    entry_type = Column(String(20), nullable=False, index=True)  # income, expense
    category = Column(String(80), nullable=False)
    description = Column(String(255), nullable=False)
    amount = Column(Float, nullable=False)
    reference_no = Column(String(80), nullable=True)
    entry_date = Column(Date, default=date.today, index=True)
    recorded_by = Column(String(150), default="System")
    created_at = Column(DateTime, default=datetime.utcnow)


class Notice(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True, index=True)
    title_en = Column(String(200), nullable=False)
    title_bn = Column(String(200), nullable=False)
    content_en = Column(Text, nullable=False)
    content_bn = Column(Text, nullable=False)
    audience = Column(String(40), default="all")  # all, teachers, students, parents
    priority = Column(String(20), default="normal")  # normal, important, urgent
    author_name = Column(String(150), default="Principal Office")
    is_pinned = Column(Boolean, default=False)
    published_at = Column(DateTime, default=datetime.utcnow)


class TeacherActivityLog(Base):
    __tablename__ = "teacher_activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="SET NULL"), nullable=True)
    teacher_name = Column(String(150), nullable=False)
    action = Column(String(120), nullable=False)
    details = Column(String(300), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    teacher = relationship("Teacher", back_populates="activity_logs")
