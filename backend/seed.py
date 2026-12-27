from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session

from backend.auth import calculate_grade_and_gpa, hash_password
from backend.models import (
    Attendance,
    Exam,
    ExamResult,
    FeeInvoice,
    FinancialTransaction,
    Notice,
    Payment,
    ProgressUpdate,
    SchoolClass,
    SchoolSettings,
    Student,
    Teacher,
    TeacherActivityLog,
    User,
)


def seed_database(db: Session) -> None:
    """Idempotently populate Shaheen Islamic School demo data on first boot."""
    if db.query(SchoolSettings).first() is None:
        db.add(
            SchoolSettings(
                name_en="Shaheen Islamic School",
                name_bn="শাহীন ইসলামিক স্কুল",
                tagline_en="Excellence in Modern & Islamic Education",
                tagline_bn="আধুনিক ও ইসলামিক শিক্ষায় উৎকর্ষতার অনন্য প্রতিষ্ঠান",
                address_en="Gazipur Sadar, Gazipur-1700, Bangladesh",
                address_bn="গাজীপুর সদর, গাজীপুর-১৭০০, বাংলাদেশ",
                phone="+880 1853-648887",
                email="info@shaheenislamic.edu.bd",
                website="https://sems-portal.vercel.app",
                eiin="108942",
                established_year="2014",
                academic_year="2026",
                currency_symbol="৳",
                logo_url="/images/logo.webp",
                primary_color="#047857",
                default_monthly_fee=1500.0,
                principal_name_en="Mawlana Abdul Karim",
                principal_name_bn="মাওলানা আব্দুল করিম",
            )
        )
        db.commit()

    # Only seed operational demo records if there are no users yet
    if db.query(User).first() is not None:
        return

    # 1. Core Users (4 Demo Roles)
    principal_user = User(
        email="principal@sems.edu.bd",
        username="principal",
        full_name="Mawlana Abdul Karim",
        full_name_bn="মাওলানা আব্দুল করিম",
        role="principal",
        phone="01711-000001",
        hashed_password=hash_password("principal123"),
    )
    admin_user = User(
        email="admin@sems.edu.bd",
        username="admin",
        full_name="Md. Rafiqul Islam",
        full_name_bn="মোঃ রফিকুল ইসলাম",
        role="admin",
        phone="01711-000002",
        hashed_password=hash_password("admin123"),
    )
    teacher_user = User(
        email="teacher@sems.edu.bd",
        username="teacher",
        full_name="Ustadh Mahmudul Hasan",
        full_name_bn="উস্তাদ মাহমুদুল হাসান",
        role="teacher",
        phone="01711-000003",
        hashed_password=hash_password("teacher123"),
    )
    student_user = User(
        email="student@sems.edu.bd",
        username="student",
        full_name="Abdullah Al Fahim",
        full_name_bn="আবদুল্লাহ আল ফাহিম",
        role="student",
        phone="01812-345678",
        hashed_password=hash_password("student123"),
    )
    db.add_all([principal_user, admin_user, teacher_user, student_user])
    db.flush()

    # 2. Teachers
    t1 = Teacher(
        user_id=teacher_user.id,
        employee_code="TCH-101",
        full_name="Ustadh Mahmudul Hasan",
        full_name_bn="উস্তাদ মাহমুদুল হাসান",
        designation="Senior Class Teacher",
        subject="Arabic & Islamic Studies",
        qualification="Kamil (M.A.), Islamic University",
        phone="01711-000003",
        email="teacher@sems.edu.bd",
        salary=28000.0,
        joining_date=date(2020, 1, 10),
    )
    t2 = Teacher(
        employee_code="TCH-102",
        full_name="Farhana Yasmin",
        full_name_bn="ফারহানা ইয়াসমিন",
        designation="Assistant Teacher",
        subject="Mathematics",
        qualification="B.Sc (Hons), M.Sc in Math",
        phone="01711-223344",
        email="farhana@sems.edu.bd",
        salary=25000.0,
        joining_date=date(2021, 3, 15),
    )
    t3 = Teacher(
        employee_code="TCH-103",
        full_name="Md. Tanvir Ahmed",
        full_name_bn="মোঃ তানভীর আহমেদ",
        designation="Assistant Teacher",
        subject="English",
        qualification="B.A. (Hons), M.A. in English",
        phone="01711-334455",
        email="tanvir@sems.edu.bd",
        salary=24000.0,
        joining_date=date(2022, 6, 1),
    )
    t4 = Teacher(
        employee_code="TCH-104",
        full_name="Hafez Zubair Hossain",
        full_name_bn="হাফেজ জুবায়ের হোসেন",
        designation="Hifz Instructor",
        subject="Quran & Tajweed",
        qualification="Hafez, Dawra-e-Hadith",
        phone="01711-445566",
        email="zubair@sems.edu.bd",
        salary=23000.0,
        joining_date=date(2019, 9, 5),
    )
    db.add_all([t1, t2, t3, t4])
    db.flush()

    # 3. Classes
    c1 = SchoolClass(
        name_en="Class 5",
        name_bn="পঞ্চম শ্রেণি",
        section="A",
        room_no="201",
        monthly_fee=1500.0,
        class_teacher_id=t1.id,
    )
    c2 = SchoolClass(
        name_en="Class 6",
        name_bn="ষষ্ঠ শ্রেণি",
        section="A",
        room_no="204",
        monthly_fee=1700.0,
        class_teacher_id=t2.id,
    )
    c3 = SchoolClass(
        name_en="Class 7",
        name_bn="সপ্তম শ্রেণি",
        section="A",
        room_no="301",
        monthly_fee=1900.0,
        class_teacher_id=t3.id,
    )
    c4 = SchoolClass(
        name_en="Class 8",
        name_bn="অষ্টম শ্রেণি",
        section="A",
        room_no="302",
        monthly_fee=2100.0,
        class_teacher_id=t4.id,
    )
    db.add_all([c1, c2, c3, c4])
    db.flush()

    # 4. Students
    student_seeds = [
        (student_user.id, "SIS-2026-001", 1, "Abdullah Al Fahim", "আবদুল্লাহ আল ফাহিম", "male", c1.id, "Md. Kamrul Hasan", "01812-345678", "Excellent", "Consistent in class, strong in Mathematics and Quran recitation."),
        (None, "SIS-2026-002", 2, "Sumaiya Akter Mim", "সুমাইয়া আক্তার মিম", "female", c1.id, "Md. Mizanur Rahman", "01812-112233", "Excellent", "Active participant in group discussions and neat handwriting."),
        (None, "SIS-2026-003", 3, "Nafis Rahman", "নাফিস রহমান", "male", c1.id, "Abdur Rahim", "01912-223344", "Good", "Improving steadily in English grammar and comprehension."),
        (None, "SIS-2026-004", 4, "Tasnim Jahan", "তাসনিম জাহান", "female", c1.id, "Shahadat Hossain", "01712-334455", "Excellent", "Top performer in Arabic and Islamic Studies."),
        (None, "SIS-2026-005", 5, "Mehedi Hasan", "মেহেদী হাসান", "male", c1.id, "Faruk Ahmed", "01612-445566", "Needs Attention", "Needs extra practice in Mathematics problem solving."),
        (None, "SIS-2026-006", 1, "Sadia Islam", "সাদিয়া ইসলাম", "female", c2.id, "Nazmul Huda", "01815-556677", "Excellent", "Remarkable discipline and academic leadership."),
        (None, "SIS-2026-007", 2, "Rafiul Karim", "রাফিউল করিম", "male", c2.id, "Anwar Hossain", "01715-667788", "Good", "Very attentive in science experiments."),
        (None, "SIS-2026-008", 3, "Jannatul Ferdous", "জান্নাতুল ফেরদৌস", "female", c2.id, "Habibur Rahman", "01915-778899", "Good", "Regular attendance and well-behaved."),
        (None, "SIS-2026-009", 4, "Saad Ibne Omar", "সাদ ইবনে ওমর", "male", c2.id, "Omar Faruq", "01816-889900", "Excellent", "Completed 10 Paras in Hifz alongside academic studies."),
        (None, "SIS-2026-010", 1, "Fariha Tabassum", "ফারিহা তাবাসসুম", "female", c3.id, "Tariqul Islam", "01716-990011", "Excellent", "Outstanding essay writing and presentation skills."),
        (None, "SIS-2026-011", 2, "Tawhidul Islam", "তাওহীদুল ইসলাম", "male", c3.id, "Delwar Hossain", "01616-101112", "Good", "Good teamwork and improving in Bangla literature."),
        (None, "SIS-2026-012", 1, "Arman Chowdhury", "আরমান চৌধুরী", "male", c4.id, "Saiful Chowdhury", "01817-121314", "Excellent", "Strong preparation for upcoming JSC assessment."),
        (None, "SIS-2026-013", 2, "Maliha Rahman", "মালিহা রহমান", "female", c4.id, "Ashraful Rahman", "01917-131415", "Good", "Consistent attendance and respectful attitude."),
        (None, "SIS-2026-014", 3, "Yusuf Ali", "ইউসুফ আলী", "male", c4.id, "Mokhlesur Rahman", "01717-141516", "Needs Attention", "Advised to attend afternoon revision clinic."),
    ]
    students: list[Student] = []
    for idx, row in enumerate(student_seeds):
        uid, code, roll, name_en, name_bn, gender, cid, gname, gphone, astatus, note = row
        s = Student(
            user_id=uid,
            student_code=code,
            roll_number=roll,
            full_name=name_en,
            full_name_bn=name_bn,
            gender=gender,
            date_of_birth=date(2014 - (idx % 4), (idx % 12) + 1, 10 + (idx % 15)),
            blood_group=["O+", "A+", "B+", "AB+"][idx % 4],
            class_id=cid,
            guardian_name=gname,
            guardian_phone=gphone,
            address="Joydebpur, Gazipur",
            admission_date=date(2024, 1, 5),
            academic_status=astatus,
            progress_note=note,
        )
        students.append(s)
    db.add_all(students)
    db.flush()

    # 5. Attendance for the last 7 school days
    today = date.today()
    for day_offset in range(6, -1, -1):
        d = today - timedelta(days=day_offset)
        for i, stu in enumerate(students):
            if day_offset == 0 and i in (4, 13):
                status = "absent"
                remarks = "Guardian informed via phone"
            elif day_offset == 0 and i == 7:
                status = "late"
                remarks = "Traffic delay"
            elif (i + day_offset) % 11 == 0:
                status = "absent"
                remarks = "Fever / Medical leave"
            elif (i + day_offset) % 9 == 0:
                status = "late"
                remarks = "Arrived 10 min late"
            else:
                status = "present"
                remarks = ""
            db.add(
                Attendance(
                    student_id=stu.id,
                    class_id=stu.class_id,
                    date=d,
                    status=status,
                    remarks=remarks,
                    marked_by_id=teacher_user.id,
                )
            )

    # 6. Progress Updates
    progress_rows = [
        (students[0].id, t1.id, t1.full_name, "Academic", 5, "Solved all Olympiad practice sheets ahead of schedule."),
        (students[0].id, t4.id, t4.full_name, "Quran/Hifz", 5, "Excellent Tajweed accuracy during Surah Yasin revision."),
        (students[1].id, t1.id, t1.full_name, "Behavior", 5, "Helped classmates organize study notes respectfully."),
        (students[4].id, t2.id, t2.full_name, "Academic", 3, "Recommended daily 20-minute fraction practice at home."),
        (students[5].id, t2.id, t2.full_name, "Academic", 5, "Scored highest in Class 6 weekly Math quiz."),
    ]
    for sid, tid, aname, cat, rating, note in progress_rows:
        db.add(
            ProgressUpdate(
                student_id=sid,
                teacher_id=tid,
                author_name=aname,
                category=cat,
                rating=rating,
                note=note,
            )
        )

    # 7. Exams & Results
    ex_mid_c5 = Exam(
        name_en="Mid-Term Examination 2026",
        name_bn="মধ্য-বার্ষিক পরীক্ষা ২০২৬",
        term="Mid-Term",
        academic_year="2026",
        class_id=c1.id,
        exam_date=date(2026, 6, 15),
        is_published=True,
    )
    ex_annual_c5 = Exam(
        name_en="Second Term Assessment 2026",
        name_bn="দ্বিতীয় সাময়িক মূল্যায়ন ২০২৬",
        term="Second Term",
        academic_year="2026",
        class_id=c1.id,
        exam_date=date(2026, 10, 20),
        is_published=True,
    )
    ex_mid_c6 = Exam(
        name_en="Mid-Term Examination 2026",
        name_bn="মধ্য-বার্ষিক পরীক্ষা ২০২৬",
        term="Mid-Term",
        academic_year="2026",
        class_id=c2.id,
        exam_date=date(2026, 6, 15),
        is_published=True,
    )
    db.add_all([ex_mid_c5, ex_annual_c5, ex_mid_c6])
    db.flush()

    subjects = ["Bangla", "English", "Mathematics", "Islamic Studies", "General Science"]
    marks_matrix = {
        0: [88, 91, 95, 96, 89],
        1: [92, 87, 84, 94, 90],
        2: [76, 72, 78, 86, 74],
        3: [85, 88, 80, 97, 84],
        4: [62, 58, 52, 75, 64],
    }
    for idx in range(5):
        stu = students[idx]
        for s_idx, subj in enumerate(subjects):
            m = float(marks_matrix[idx][s_idx])
            grade, gpa = calculate_grade_and_gpa(m, 100.0)
            db.add(
                ExamResult(
                    exam_id=ex_mid_c5.id,
                    student_id=stu.id,
                    subject=subj,
                    marks_obtained=m,
                    total_marks=100.0,
                    grade=grade,
                    gpa=gpa,
                    remarks="Well done" if m >= 80 else "Keep practicing",
                    entered_by_id=teacher_user.id,
                )
            )
            m2 = min(100.0, m + 3.0 if idx != 4 else m + 5.0)
            g2, gpa2 = calculate_grade_and_gpa(m2, 100.0)
            db.add(
                ExamResult(
                    exam_id=ex_annual_c5.id,
                    student_id=stu.id,
                    subject=subj,
                    marks_obtained=m2,
                    total_marks=100.0,
                    grade=g2,
                    gpa=gpa2,
                    remarks="Improved" if m2 > m else "Consistent",
                    entered_by_id=teacher_user.id,
                )
            )

    # Class 6 Mid-Term Results
    for idx in range(5, 9):
        stu = students[idx]
        for s_idx, subj in enumerate(subjects):
            m = float(74 + ((idx * 7 + s_idx * 5) % 23))
            grade, gpa = calculate_grade_and_gpa(m, 100.0)
            db.add(
                ExamResult(
                    exam_id=ex_mid_c6.id,
                    student_id=stu.id,
                    subject=subj,
                    marks_obtained=m,
                    total_marks=100.0,
                    grade=grade,
                    gpa=gpa,
                    entered_by_id=teacher_user.id,
                )
            )

    # 8. Fee Invoices & Payments
    methods = ["bkash", "nagad", "rocket", "card"]
    class_fee_map = {c1.id: 1500.0, c2.id: 1700.0, c3.id: 1900.0, c4.id: 2100.0}
    for i, stu in enumerate(students):
        fee_amt = class_fee_map.get(stu.class_id, 1500.0)
        # Paid November Invoice
        inv_nov = FeeInvoice(
            invoice_no=f"INV-2026-11-{i+1:03d}",
            student_id=stu.id,
            title_en="Monthly Tuition Fee - November 2026",
            title_bn="মাসিক বেতন - নভেম্বর ২০২৬",
            fee_type="tuition",
            month_label="Nov 2026",
            amount=fee_amt,
            due_date=date(2026, 11, 15),
            status="paid",
        )
        db.add(inv_nov)
        db.flush()
        pm = methods[i % len(methods)]
        rcp_no = f"SEMS-RCP-202611-{1000+i}"
        db.add(
            Payment(
                receipt_no=rcp_no,
                transaction_id=f"{pm[:3].upper()}-261110-{1000+i}AB",
                invoice_id=inv_nov.id,
                student_id=stu.id,
                amount=fee_amt,
                method=pm,
                payer_phone=stu.guardian_phone,
                gateway_mode="demo",
                paid_at=datetime.utcnow() - timedelta(days=20 - (i % 10)),
            )
        )
        # December invoice: half paid, half unpaid for live payment demo!
        is_dec_paid = i % 3 == 0 and i != 0  # Keep student demo account (idx 0) unpaid so user can test paying!
        inv_dec = FeeInvoice(
            invoice_no=f"INV-2026-12-{i+1:03d}",
            student_id=stu.id,
            title_en="Monthly Tuition Fee - December 2026",
            title_bn="মাসিক বেতন - ডিসেম্বর ২০২৬",
            fee_type="tuition",
            month_label="Dec 2026",
            amount=fee_amt,
            due_date=date(2026, 12, 31),
            status="paid" if is_dec_paid else "unpaid",
        )
        db.add(inv_dec)
        db.flush()
        if is_dec_paid:
            db.add(
                Payment(
                    receipt_no=f"SEMS-RCP-202612-{2000+i}",
                    transaction_id=f"BKA-261205-{2000+i}CD",
                    invoice_id=inv_dec.id,
                    student_id=stu.id,
                    amount=fee_amt,
                    method="bkash",
                    payer_phone=stu.guardian_phone,
                    gateway_mode="demo",
                    paid_at=datetime.utcnow() - timedelta(days=5),
                )
            )

    # Extra Exam Fee for demo student
    db.add(
        FeeInvoice(
            invoice_no="INV-2026-EX-001",
            student_id=students[0].id,
            title_en="Annual Exam Fee 2026",
            title_bn="বার্ষিক পরীক্ষার ফি ২০২৬",
            fee_type="exam",
            month_label="Dec 2026",
            amount=800.0,
            due_date=date(2026, 12, 30),
            status="unpaid",
        )
    )

    # 9. Financial Transactions (Income & Expense Ledger)
    ledger_entries = [
        ("income", "Tuition Fees", "November 2026 Tuition Collections", 24200.0, "LED-INC-1101", date.today() - timedelta(days=25)),
        ("income", "Admission Fees", "New Student Admissions (Batch 2026)", 18000.0, "LED-INC-1102", date.today() - timedelta(days=18)),
        ("income", "Exam Fees", "Second Term Exam Fees Collection", 11200.0, "LED-INC-1103", date.today() - timedelta(days=12)),
        ("income", "Tuition Fees", "Early December Tuition Collections", 7600.0, "LED-INC-1201", date.today() - timedelta(days=4)),
        ("expense", "Staff Salaries", "Teachers & Staff Salaries (Nov)", 28500.0, "LED-EXP-1101", date.today() - timedelta(days=22)),
        ("expense", "Utilities", "Electricity, Water & High-Speed Internet", 5400.0, "LED-EXP-1102", date.today() - timedelta(days=14)),
        ("expense", "Maintenance", "Classroom Fan & Projector Servicing", 3200.0, "LED-EXP-1103", date.today() - timedelta(days=9)),
        ("expense", "Stationery", "Exam Answer Scripts & Lab Materials", 4100.0, "LED-EXP-1201", date.today() - timedelta(days=3)),
    ]
    for etype, cat, desc, amt, ref, edate in ledger_entries:
        db.add(
            FinancialTransaction(
                entry_type=etype,
                category=cat,
                description=desc,
                amount=amt,
                reference_no=ref,
                entry_date=edate,
                recorded_by="Accounts Office",
            )
        )

    # 10. Notices
    notices = [
        (
            "Winter Vacation & Result Publication Schedule",
            "শীতকালীন ছুটি ও ফলাফল প্রকাশের সময়সূচি",
            "Annual result sheets will be published online on December 30, 2026. Guardians can download digital transcripts directly from their student profile.",
            "বার্ষিক পরীক্ষার ফলাফল আগামী ৩০ ডিসেম্বর ২০২৬ অনলাইনে প্রকাশিত হবে। অভিভাবকরা শিক্ষার্থী প্রোফাইল থেকে সরাসরি ডিজিটাল মার্কশিট ডাউনলোড করতে পারবেন।",
            "all",
            "important",
            True,
        ),
        (
            "Automated Online Fee Payment Now Live",
            "অনলাইন অটো পেমেন্ট সিস্টেম চালু হয়েছে",
            "Parents can now pay monthly tuition and exam fees from home using bKash, Nagad, Rocket, or Card and receive an instant digital receipt.",
            "অভিভাবকরা এখন ঘরে বসেই বিকাশ, নগদ, রকেট বা কার্ডের মাধ্যমে মাসিক বেতন ও পরীক্ষার ফি পরিশোধ করে তাৎক্ষণিক ডিজিটাল রসিদ সংগ্রহ করতে পারবেন।",
            "parents",
            "urgent",
            True,
        ),
        (
            "Monthly Faculty Coordination Meeting",
            "মাসিক শিক্ষক সমন্বয় সভা",
            "All class teachers are requested to attend the coordination meeting on Thursday at 2:30 PM in the Principal's conference room.",
            "সকল শ্রেণি শিক্ষককে বৃহস্পতিবার দুপুর ২:৩০ মিনিটে প্রধান শিক্ষকের কনফারেন্স রুমে সমন্বয় সভায় উপস্থিত থাকার অনুরোধ করা হলো।",
            "teachers",
            "normal",
            False,
        ),
    ]
    for t_en, t_bn, c_en, c_bn, aud, prio, pinned in notices:
        db.add(
            Notice(
                title_en=t_en,
                title_bn=t_bn,
                content_en=c_en,
                content_bn=c_bn,
                audience=aud,
                priority=prio,
                author_name="Principal Office",
                is_pinned=pinned,
            )
        )

    # 11. Teacher Activity Logs
    logs = [
        (t1.id, t1.full_name, "Attendance Marked", "Marked daily attendance for Class 5 (Section A) — 5 students.", 1),
        (t1.id, t1.full_name, "Marks Updated", "Entered Second Term Mathematics & Arabic scores for Class 5.", 4),
        (t2.id, t2.full_name, "Progress Note Added", "Updated academic progress note for Sadia Islam (Class 6).", 9),
        (t4.id, t4.full_name, "Hifz Progress", "Recorded Surah Yasin Tajweed milestone for Abdullah Al Fahim.", 15),
    ]
    for tid, tname, action, details, hrs_ago in logs:
        db.add(
            TeacherActivityLog(
                teacher_id=tid,
                teacher_name=tname,
                action=action,
                details=details,
                created_at=datetime.utcnow() - timedelta(hours=hrs_ago),
            )
        )

    db.commit()
