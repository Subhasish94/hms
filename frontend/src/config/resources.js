const f = (k, l, t = "text", x = {}) => ({ k, l, t, ...x });
const S = (opts) => ({ t: "select", opts });
export const normRole = (r) => (r === "superadmin" ? "admin" : r);
// roles: letters c=create u=update d=delete; "" = view only; missing = no access
export const RESOURCES = {
  patients: { title: "Patients", icon: "Users", owner: "id", roles: { admin: "cud", doctor: "", receptionist: "cu", manager: "", patient: "" }, pdf: "Patient Record", fields: [
    f("name", "Name", "text", { list: 1, req: 1 }), f("age", "Age", "number", { list: 1 }), f("gender", "Gender", "select", { list: 1, opts: ["Male", "Female", "Other"] }), f("phone", "Phone", "tel", { list: 1 }), f("allergies", "Allergies"), f("diagnosis", "Diagnosis", "text", { list: 1 })] },
  doctors: { title: "Doctors", icon: "Stethoscope", roles: { admin: "cud", doctor: "", receptionist: "", manager: "", patient: "" }, pdf: "Doctor Profile", fields: [
    f("name", "Name", "text", { list: 1, req: 1 }), f("department", "Department", "select", { list: 1, ref: "departments", opts: [] }), f("qualification", "Qualification"), f("experience", "Experience (yrs)", "number", { list: 1 }), f("fee", "Consultation fee", "number", { list: 1 }), f("status", "Status", "select", { list: 1, opts: ["Available", "Unavailable"] }), f("phone", "Phone", "tel")] },
  appointments: { title: "Appointments", icon: "CalendarDays", owner: "patientId", doctorField: "doctorId", roles: { admin: "cud", doctor: "u", receptionist: "cud", patient: "c" }, pdf: "Appointment Slip", fields: [
    f("patientId", "Patient", "ref", { list: 1, ref: "patients", req: 1 }), f("doctorId", "Doctor", "ref", { list: 1, ref: "doctors", req: 1 }), f("date", "Date", "date", { list: 1, req: 1 }), f("time", "Time", "time", { list: 1, req: 1 }), f("type", "Type", "select", { list: 1, opts: ["Online", "Walk-in"] }), f("status", "Status", "select", { list: 1, opts: ["Pending", "Approved", "Completed", "Cancelled"], d: "Pending" })] },
  prescriptions: { title: "Prescriptions", icon: "FileText", owner: "patientId", doctorField: "doctorId", roles: { admin: "cud", doctor: "cud", patient: "" }, pdf: "Prescription", fields: [
    f("patientId", "Patient", "ref", { list: 1, ref: "patients", req: 1 }), f("doctorId", "Doctor", "ref", { list: 1, ref: "doctors", req: 1 }), f("diagnosis", "Diagnosis", "text", { list: 1 }), f("medicine", "Medicine", "text", { list: 1, req: 1 }), f("dosage", "Dosage"), f("frequency", "Frequency", "text", { list: 1 }), f("duration", "Duration"), f("followUp", "Follow-up date", "date")] },
  medicines: { title: "Pharmacy", icon: "Pill", roles: { admin: "cud", manager: "cud" }, pdf: "Medicine Stock", fields: [
    f("name", "Brand name", "text", { list: 1, req: 1 }), f("generic", "Generic name"), f("category", "Category", "select", { list: 1, opts: ["Tablet", "Syrup", "Injection", "Inhaler"] }), f("batch", "Batch no."), f("expiry", "Expiry", "date", { list: 1 }), f("stock", "Stock", "number", { list: 1 }), f("buyPrice", "Purchase price", "number"), f("sellPrice", "Selling price", "number", { list: 1 }), f("supplier", "Supplier", "text", { list: 1 })] },
  invoices: { title: "Billing", icon: "Receipt", owner: "patientId", roles: { admin: "cud", receptionist: "cu", manager: "", patient: "" }, pdf: "Invoice", fields: [
    f("patientId", "Patient", "ref", { list: 1, ref: "patients", req: 1 }), f("description", "Description", "text", { list: 1 }), f("amount", "Amount", "number", { list: 1, req: 1 }), f("discount", "Discount", "number"), f("method", "Payment method", "select", { opts: ["Cash", "Card", "UPI"] }), f("status", "Status", "select", { list: 1, opts: ["Paid", "Unpaid", "Partial"] }), f("date", "Date", "date", { list: 1 })] },
  beds: { title: "Beds & Wards", icon: "BedDouble", roles: { admin: "cud", doctor: "", receptionist: "u", manager: "" }, pdf: "Bed Allocation", fields: [
    f("type", "Type", "select", { list: 1, opts: ["General", "Private", "Emergency", "ICU"] }), f("ward", "Ward", "text", { list: 1 }), f("status", "Status", "select", { list: 1, opts: ["Available", "Occupied"] }), f("patientId", "Patient", "ref", { list: 1, ref: "patients" })] },
  departments: { title: "Departments", icon: "Building2", roles: { admin: "cud", manager: "cud" }, pdf: "Department", fields: [
    f("name", "Name", "text", { list: 1, req: 1 }), f("head", "Head of department", "text", { list: 1 }), f("beds", "Beds", "number", { list: 1 }), f("status", "Status", "select", { list: 1, opts: ["Active", "Inactive"] })] },
  staff: { title: "Staff", icon: "UserCog", roles: { admin: "cud", manager: "cud" }, pdf: "Staff Profile", fields: [
    f("name", "Name", "text", { list: 1, req: 1 }), f("designation", "Designation", "text", { list: 1 }), f("department", "Department", "text", { list: 1 }), f("phone", "Phone", "tel"), f("shift", "Shift", "select", { list: 1, opts: ["Morning", "Evening", "Night"] }), f("status", "Status", "select", { list: 1, opts: ["Active", "Inactive", "On leave"] })] },
  attendance: { title: "Attendance", icon: "ClipboardCheck", roles: { admin: "cu", manager: "cu" }, pdf: "Attendance", fields: [
    f("staffId", "Staff", "ref", { list: 1, ref: "staff", req: 1 }), f("date", "Date", "date", { list: 1 }), f("checkIn", "Check-in", "time", { list: 1 }), f("checkOut", "Check-out", "time", { list: 1 }), f("status", "Status", "select", { list: 1, opts: ["Present", "Late", "Absent"] })] },
  payroll: { title: "Payroll", icon: "Wallet", roles: { admin: "cud", manager: "" }, pdf: "Salary Slip", compute: (v) => ({ net: ["basic", "allowances", "bonus", "overtime"].reduce((s, k) => s + Number(v[k] || 0), 0) - Number(v.deductions || 0) }), fields: [
    f("staffId", "Staff", "ref", { list: 1, ref: "staff", req: 1 }), f("month", "Month", "text", { list: 1 }), f("basic", "Basic", "number", { list: 1 }), f("allowances", "Allowances", "number"), f("bonus", "Bonus", "number"), f("overtime", "Overtime", "number"), f("deductions", "Deductions", "number"), f("net", "Net salary", "number", { list: 1, ro: 1 }), f("status", "Status", "select", { list: 1, opts: ["Paid", "Unpaid"] })] },
  notifications: { title: "Notifications", icon: "Bell", roles: { admin: "cd", doctor: "", receptionist: "", manager: "" }, pdf: "Notification", fields: [
    f("title", "Title", "text", { list: 1, req: 1 }), f("message", "Message", "text", { list: 1 }), f("date", "Date", "date", { list: 1 }), f("status", "Status", "select", { list: 1, opts: ["New", "Read"] })] },
};
export const SPECIAL = [
  { path: "", label: "Dashboard", icon: "LayoutDashboard", roles: ["admin", "doctor", "receptionist", "manager", "patient"] },
  { path: "qr", label: "QR Attendance", icon: "QrCode", roles: ["admin", "manager"] },
  { path: "icu", label: "ICU Monitor", icon: "Activity", roles: ["admin", "doctor", "manager"] },
  { path: "reports", label: "Reports", icon: "BarChart3", roles: ["admin", "manager"] },
  { path: "security", label: "Security", icon: "ShieldCheck", roles: ["admin"] },
  { path: "profile", label: "My Profile", icon: "UserCircle", roles: ["admin", "doctor", "receptionist", "manager", "patient"] },
];
