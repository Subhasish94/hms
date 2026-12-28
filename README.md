# City Care Hospital Management System
Run: `npm install` then `npm run dev`.
Demo logins (password Demo@123): patient@demo.com, doctor@demo.com, reception@demo.com, manager@demo.com, admin@demo.com, superadmin@demo.com
Includes: public website (home, about, doctors, available doctors, contact, FAQ); role dashboards with collapsible sidebar, dark/light theme, charts;
CRUD modules (patients, doctors, appointments, prescriptions, pharmacy, billing, beds, departments, staff, attendance, payroll, notifications) with search, pagination, CSV/PDF export, per-record PDFs;
QR attendance, simulated ICU monitor, reports, change password, login rate limiting + IP/device block (demo only).
Architecture: pages -> services/repositories (src/repositories/baseRepository.js, localStorage). Swap for an API repository later.
Module rules live in src/config/resources.js. Frontend permissions are demo only; enforce real security on the backend.
