HMS – Frontend Developer Documentation

Project: Hospital Management System (HMS)
Frontend: React.js
Backend: Node.js + Express.js
Database: MongoDB + Mongoose
Authentication: JWT (JSON Web Token)

1. Project Overview

HMS (Hospital Management System) একটি Role-Based Hospital Management Application।

Frontend React Application থেকে Backend Express REST API-এর মাধ্যমে সমস্ত ডেটা আদান-প্রদান করা হবে।

Base API URL

Development:

text
http://localhost:5000/api


Production:

text
https://your-domain.com/api


React .env configuration:

env
VITE_API_URL=http://localhost:5000/api


Frontend-এ API URL ব্যবহার:

javascript
const API_URL = import.meta.env.VITE_API_URL;

2. Authentication System

এই প্রজেক্টে JWT-based authentication ব্যবহার করা হয়েছে।

Login সফল হলে Backend একটি JWT Token পাঠাবে।

Frontend-এ Token সংরক্ষণ:

javascript
sessionStorage.setItem("hms_token", token);


প্রতিটি protected API request-এর সঙ্গে Authorization Header পাঠাতে হবে।

Authorization Header
http
Authorization: Bearer YOUR_JWT_TOKEN


Example:

javascript
const token = sessionStorage.getItem("hms_token");

const response = await fetch(`${API_URL}/patients`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

3. Authentication API Endpoints
3.1 User Login

POST /auth/login

Request Body:

json
{
  "email": "admin@example.com",
  "password": "12345678"
}


Success Response:

json
{
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "name": "Admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}


Possible Error Responses:

Status	Description
400	Email and password required
401	Invalid credentials
403	IP temporarily blocked
429	Too many failed attempts
3.2 Get Logged-in User

GET /auth/me

Authentication Required: Yes

Response:

json
{
  "id": "USER_ID",
  "name": "Admin",
  "email": "admin@example.com",
  "role": "admin"
}

3.3 Change Password

POST /auth/change-password

Authentication Required: Yes

Request Body:

json
{
  "current": "oldpassword",
  "next": "newpassword123"
}


Success Response:

json
{
  "ok": true
}

3.4 Logout

Backend logout endpoint বর্তমানে নেই।

Frontend থেকে Token সরিয়ে Logout করতে হবে:

javascript
sessionStorage.removeItem("hms_token");

4. Public API Endpoints

এই API-গুলো Login ছাড়াই ব্যবহার করা যাবে।

Method	Endpoint	Description
GET	/public/doctors	Get all doctors
GET	/public/departments	Get all departments
POST	/public/messages	Submit contact message
4.1 Get Doctors
http
GET /api/public/doctors

4.2 Get Departments
http
GET /api/public/departments

4.3 Submit Contact Message
http
POST /api/public/messages


Request Body:

json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "message": "I need an appointment."
}


Validation:

Name: Maximum 100 characters
Email: Maximum 150 characters
Message: Maximum 2000 characters
Rate limit: 10 requests per hour
5. Dashboard API
Get Dashboard Statistics

GET /stats

Authentication Required: Yes

Allowed Roles:

Admin
Manager
Receptionist
Doctor

Response:

json
{
  "patients": 150,
  "doctors": 25,
  "staff": 40,
  "appointments": 80,
  "revenue": 150000,
  "pendingPayments": 25000,
  "bedsFree": 20,
  "bedsOccupied": 30,
  "icuOccupancy": 75,
  "lowStock": 5
}

Dashboard Fields
Field	Description
patients	Total patients
doctors	Total doctors
staff	Total staff
appointments	Total appointments
revenue	Paid invoice amount after discounts
pendingPayments	Unpaid invoice amount
bedsFree	Available beds
bedsOccupied	Occupied beds
icuOccupancy	ICU occupancy percentage
lowStock	Medicines with stock below 20
6. Generic CRUD API

এই প্রজেক্টে Dynamic Resource-Based CRUD API ব্যবহার করা হয়েছে।

প্রতিটি Resource-এর জন্য আলাদা API তৈরি করার প্রয়োজন নেই।

Available Operations
Method	Endpoint	Description
GET	/:resource	Get all records
GET	/:resource/:id	Get single record
POST	/:resource	Create record
PUT	/:resource/:id	Update record
DELETE	/:resource/:id	Delete record

সব CRUD endpoint-এর জন্য JWT Authentication প্রয়োজন।

Example: Patients API

Get All Patients:

http
GET /api/patients


Get Single Patient:

http
GET /api/patients/P123


Create Patient:

http
POST /api/patients


Request Body:

json
{
  "name": "Rahul Sharma",
  "age": 28,
  "gender": "Male",
  "phone": "9876543210",
  "email": "rahul@example.com"
}


Update Patient:

http
PUT /api/patients/P123


Delete Patient:

http
DELETE /api/patients/P123


একই পদ্ধতিতে অন্যান্য Resource-এর CRUD Operations ব্যবহার করতে হবে।

7. Available Resources

নিচের Resource নামগুলো Generic CRUD API-তে ব্যবহার করা যাবে।

Resource	Description
patients	Patient Management
doctors	Doctor Management
appointments	Appointment Management
prescriptions	Prescription Management
medicines	Medicine Management
invoices	Invoice Management
invoiceItems	Invoice Items
beds	Bed Management
departments	Department Management
staff	Staff Management
attendance	Staff Attendance
payroll	Payroll Management
notifications	Notifications
suppliers	Supplier Management
labReports	Laboratory Reports
pharmacySales	Pharmacy Sales
icuVitals	ICU Vitals
shifts	Staff Shifts
leaves	Staff Leave Management
salaryStructures	Salary Structures
doctorSchedules	Doctor Schedules
auditLogs	Audit Logs
loginAttempts	Login Attempts
blockedIps	Blocked IP Management
8. Attendance API
Staff QR Code Scan

POST /attendance/scan

Allowed Roles:

Admin
Manager

Request Body:

json
{
  "code": "HMS-STAFF:STAFF_ID"
}


Response Example:

json
{
  "message": "Rahul checked in at 09:00"
}


একই দিনে Open Attendance Record থাকলে পরবর্তী Scan-এ Check-out হবে।

Attendance Status:

Present
Late
9. Security Management API

এই API-গুলো শুধু Admin ব্যবহার করতে পারবে।

9.1 Get Blocked IPs

GET /security/blocked

9.2 Get Login Attempts

GET /security/attempts

সর্বশেষ 200টি Login Attempt পাওয়া যাবে।

9.3 Block IP Address

POST /security/block

Request Body:

json
{
  "ip": "192.168.1.100",
  "reason": "Suspicious activity",
  "hours": 24
}


hours: 0 দিলে Permanent Block Record তৈরি হবে।

9.4 Whitelist IP

POST /security/whitelist

Request Body:

json
{
  "ip": "192.168.1.100"
}

9.5 Remove Blocked IP Record

DELETE /security/block/:id

Example:

http
DELETE /api/security/block/BI123

10. Role-Based Permissions

Frontend-এ User Role অনুযায়ী Menu, Button এবং Action Control করতে হবে।

Backend-এও Permission যাচাই করা হয়।

Available Roles
superadmin
admin
doctor
receptionist
manager
patient
Permission Codes
Code	Permission
c	Create
u	Update
d	Delete
Empty string	View only
Missing role	No access
Role Permission Summary
Resource	Admin	Doctor	Receptionist	Manager	Patient
patients	CRUD	View	CRU	View	View
doctors	CRUD	View	View	View	View
appointments	CRUD	U	CRUD	No	C
prescriptions	CRUD	CRUD	No	No	View
medicines	CRUD	No	No	CRUD	No
invoices	CRUD	No	CRU	View	View
beds	CRUD	View	U	View	No
departments	CRUD	View	View	CRUD	View
staff	CRUD	No	No	CRUD	No
attendance	CRU	No	No	CRU	No
payroll	CRUD	No	No	View	No
labReports	CRUD	CRUD	No	No	View
pharmacySales	CRUD	No	C	View	View

Note: উপরের Summary-তে CRUD মানে Create, Read, Update, Delete। Backend configuration-এ যে Role-এর Permission দেওয়া নেই, তার Access নেই। superadmin-কে Backend admin হিসেবে বিবেচনা করে।

Frontend-এ Permission অনুযায়ী UI Control করলেও Backend Authorization-ই চূড়ান্ত নিরাপত্তা নিশ্চিত করবে।

11. React Repository Integration

এই প্রজেক্টে Centralized Repository Pattern ব্যবহার করা হয়েছে।

File:

text
src/repositories/baseRepository.js


Repository Import:

javascript
import { createRepository } from "./baseRepository.js";

Example: Patient Repository
javascript
const patientRepository = createRepository("patients");

// Get all patients
const patients = await patientRepository.getAll();

// Get single patient
const patient = await patientRepository.getById("P123");

// Create patient
const newPatient = await patientRepository.create({
  name: "Rahul Sharma",
  age: 28,
  gender: "Male",
});

// Update patient
const updatedPatient = await patientRepository.update(
  "P123",
  {
    age: 29,
  }
);

// Delete patient
await patientRepository.remove("P123");

Other Repository Examples
javascript
const doctorRepository = createRepository("doctors");

const appointmentRepository = createRepository("appointments");

const medicineRepository = createRepository("medicines");

const invoiceRepository = createRepository("invoices");

const staffRepository = createRepository("staff");

const attendanceRepository = createRepository("attendance");

const payrollRepository = createRepository("payroll");

12. Standard API Error Handling

Frontend Developer-দের নিচের HTTP Status Code সম্পর্কে ধারণা থাকা প্রয়োজন।

Status Code	Meaning
200	Request successful
201	Record created
400	Invalid request
401	Authentication required / Invalid token
403	Permission denied / Access blocked
404	Resource or record not found
429	Too many requests
500	Internal server error

Example Error Response:

json
{
  "error": "Forbidden"
}


Frontend Error Handling:

javascript
try {
  const patients = await patientRepository.getAll();

  console.log(patients);

} catch (error) {
  console.error(error.message);

  if (error.status === 401) {
    sessionStorage.removeItem("hms_token");

    window.location.href = "/login";
  }

  if (error.status === 403) {
    alert("You do not have permission.");
  }
}

13. Important Frontend Development Rules
প্রতিটি Protected API Request-এ JWT Token পাঠাতে হবে।
Login Successful হলে Token Session Storage-এ রাখতে হবে।
Logout করার সময় Token Remove করতে হবে।
User Role অনুযায়ী Sidebar এবং Navigation Menu দেখাতে হবে।
Permission না থাকলে Create, Edit এবং Delete Button Hide বা Disable করতে হবে।
API থেকে পাওয়া _id-এর পরিবর্তে Frontend Repository-এর id ব্যবহার করা যাবে।
Loading State এবং Error State অবশ্যই Handle করতে হবে।
Form Submit করার আগে Basic Validation করতে হবে।
API Response অনুযায়ী Success এবং Error Notification দেখাতে হবে।
Backend Authorization কখনো Frontend-এর Role Check দিয়ে Replace করা যাবে না।
14. Suggested Frontend Folder Structure
text
src/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── forms/
│   └── tables/
│
├── pages/
│   ├── auth/
│   ├── dashboard/
│   ├── patients/
│   ├── doctors/
│   ├── appointments/
│   ├── prescriptions/
│   ├── pharmacy/
│   ├── invoices/
│   ├── beds/
│   ├── staff/
│   ├── attendance/
│   ├── payroll/
│   ├── laboratory/
│   └── security/
│
├── repositories/
│   └── baseRepository.js
│
├── services/
│   └── auth.js
│
├── context/
│   └── AuthContext.jsx
│
├── hooks/
│
├── routes/
│
├── utils/
│
└── App.jsx

15. Important Backend Limitations

Frontend Integration করার সময় কয়েকটি বিষয় মনে রাখতে হবে:

Generic CRUD API বর্তমানে Pagination এবং Search Query implement করেনি।
Public API-তে Doctors এবং Departments-এর জন্য শুধু GET Endpoint আছে।
Logout-এর জন্য Backend Endpoint নেই।
/auth/me ব্যবহার করে Current User Information পাওয়া যাবে।
Pharmacy Sales Create করলে Medicine Stock কমে যায়।
Payroll Create এবং Update করলে Net Salary Backend Calculate করে।
Patient-created Appointments-এর Status Backend থেকে Pending সেট করা হয়।
API-এর কিছু Resource Role Configuration-এ View-only অথবা No Access রয়েছে।
16. Final Integration Checklist
API Base URL Configure করা হয়েছে।
Login এবং JWT Authentication কাজ করছে।
Protected Routes Configure করা হয়েছে।
AuthContext তৈরি করা হয়েছে।
Role-Based Sidebar তৈরি করা হয়েছে।
Dashboard API Connected।
Patient CRUD Connected।
Doctor এবং Department API Connected।
Appointment Management Connected।
Prescription Management Connected।
Pharmacy Management Connected।
Invoice Management Connected।
Bed Management Connected।
Staff এবং Attendance Connected।
Payroll Connected।
Laboratory Reports Connected।
Security Management Connected।
Error Handling এবং Loading States Implemented।

Documentation Status: Backend source code অনুযায়ী প্রস্তুত।

Development Instruction: Frontend Developer-রা এই Documentation অনুসরণ করে React Application-এর প্রতিটি Module Backend API-এর সঙ্গে Integrate করবে। নতুন API বা Backend Feature যুক্ত হলে Documentation Update করতে হবে।



%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%


HMS – Frontend Developer Documentation

Project: Hospital Management System (HMS)
Frontend: React.js
Backend: Node.js + Express.js
Database: MongoDB + Mongoose
Authentication: JWT (JSON Web Token)
API Architecture: REST API

1. Project Overview

The Hospital Management System (HMS) is a role-based hospital management application designed to manage hospital operations through a centralized platform.

The React frontend communicates with the Express backend through REST API endpoints.

Base API URL

Development:

text
http://localhost:5000/api


Production:

text
https://your-domain.com/api

Environment Configuration

Create or update the frontend .env file:

env
VITE_API_URL=http://localhost:5000/api


Access the API URL in React:

javascript
const API_URL = import.meta.env.VITE_API_URL;

2. Authentication System

The application uses JWT-based authentication.

After successful login, the backend generates a JWT token that must be included in every protected API request.

Store Authentication Token
javascript
sessionStorage.setItem("hms_token", token);

Authorization Header

All protected API requests must include:

http
Authorization: Bearer YOUR_JWT_TOKEN

Example API Request
javascript
const token = sessionStorage.getItem("hms_token");

const response = await fetch(`${API_URL}/patients`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

3. Authentication API Endpoints
3.1 User Login

Method: POST
Endpoint: /auth/login
Authentication: Not required

Request Body:

json
{
  "email": "admin@example.com",
  "password": "12345678"
}


Success Response:

json
{
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "name": "Admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}


Possible Error Responses:

Status	Description
400	Email and password are required
401	Invalid credentials
403	IP address temporarily blocked
429	Too many failed login attempts

The login system includes failed-attempt tracking, temporary account/IP restrictions, and IP whitelisting.

3.2 Get Current User

Method: GET
Endpoint: /auth/me
Authentication: Required

Returns the currently authenticated user's information.

3.3 Change Password

Method: POST
Endpoint: /auth/change-password
Authentication: Required

Request Body:

json
{
  "current": "oldpassword",
  "next": "newpassword123"
}


Success Response:

json
{
  "ok": true
}


The new password must contain at least 8 characters.

3.4 Logout

There is currently no backend logout endpoint.

Frontend logout should remove the stored JWT token:

javascript
sessionStorage.removeItem("hms_token");

4. Public API Endpoints

These endpoints do not require authentication.

Method	Endpoint	Description
GET	/public/doctors	Get all doctors
GET	/public/departments	Get all departments
POST	/public/messages	Submit contact message
4.1 Get All Doctors
http
GET /api/public/doctors

4.2 Get All Departments
http
GET /api/public/departments

4.3 Submit Contact Message
http
POST /api/public/messages


Request Body:

json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "message": "I need an appointment."
}


Validation Rules:

Name: Maximum 100 characters.
Email: Maximum 150 characters.
Message: Maximum 2000 characters.
Rate limit: 10 requests per hour.
5. Dashboard API
Get Dashboard Statistics

Method: GET
Endpoint: /stats
Authentication: Required

Allowed Roles:

Admin
Manager
Receptionist
Doctor

Example Response:

json
{
  "patients": 150,
  "doctors": 25,
  "staff": 40,
  "appointments": 80,
  "revenue": 150000,
  "pendingPayments": 25000,
  "bedsFree": 20,
  "bedsOccupied": 30,
  "icuOccupancy": 75,
  "lowStock": 5
}

Response Fields
Field	Description
patients	Total number of patients
doctors	Total number of doctors
staff	Total number of staff members
appointments	Total appointments
revenue	Paid invoice amount after discounts
pendingPayments	Total unpaid invoice amount
bedsFree	Number of available beds
bedsOccupied	Number of occupied beds
icuOccupancy	ICU occupancy percentage
lowStock	Number of medicines with stock below 20
6. Generic CRUD API

The backend provides a dynamic resource-based CRUD API.

A single set of endpoints handles operations for all configured resources.

Available CRUD Operations
Method	Endpoint	Description
GET	/:resource	Get all records
GET	/:resource/:id	Get a single record
POST	/:resource	Create a new record
PUT	/:resource/:id	Update an existing record
DELETE	/:resource/:id	Delete a record

All CRUD endpoints require authentication and resource-specific permissions.

Example: Patient Management
Get All Patients
http
GET /api/patients

Get Patient by ID
http
GET /api/patients/P123

Create Patient
http
POST /api/patients


Request Body:

json
{
  "name": "Rahul Sharma",
  "age": 28,
  "gender": "Male",
  "phone": "9876543210",
  "email": "rahul@example.com"
}

Update Patient
http
PUT /api/patients/P123


Request Body:

json
{
  "age": 29,
  "phone": "9876543211"
}

Delete Patient
http
DELETE /api/patients/P123


The same CRUD structure applies to other configured resources.

7. Available Resources

The following resources are available through the generic CRUD API.

Resource	Description
patients	Patient Management
doctors	Doctor Management
appointments	Appointment Management
prescriptions	Prescription Management
medicines	Medicine Management
invoices	Invoice Management
invoiceItems	Invoice Items
beds	Bed Management
departments	Department Management
staff	Staff Management
attendance	Staff Attendance
payroll	Payroll Management
notifications	Notifications
suppliers	Supplier Management
labReports	Laboratory Reports
pharmacySales	Pharmacy Sales
icuVitals	ICU Vitals
shifts	Staff Shifts
leaves	Staff Leave Management
salaryStructures	Salary Structures
doctorSchedules	Doctor Schedules
auditLogs	Audit Logs
loginAttempts	Login Attempts
blockedIps	Blocked IP Management
8. Attendance API
Staff QR Code Scan

Method: POST
Endpoint: /attendance/scan
Authentication: Required

Allowed Roles:

Admin
Manager

Request Body:

json
{
  "code": "HMS-STAFF:STAFF_ID"
}


Example Response:

json
{
  "message": "Rahul checked in at 09:00"
}

Attendance Logic
First scan creates a check-in record.
A subsequent scan checks out the staff member if an open attendance record exists for that date.
Check-in after 09:15 is marked as Late.
Otherwise, attendance is marked as Present.
9. Security Management API

All security management endpoints require Admin privileges.

9.1 Get Blocked IP Addresses

Method: GET

http
GET /api/security/blocked


Returns blocked and whitelisted IP records.

9.2 Get Recent Login Attempts

Method: GET

http
GET /api/security/attempts


Returns the latest 200 login attempt records.

9.3 Block an IP Address

Method: POST

http
POST /api/security/block


Request Body:

json
{
  "ip": "192.168.1.100",
  "reason": "Suspicious activity",
  "hours": 24
}


Setting hours to 0 creates a permanent block record.

9.4 Whitelist an IP Address

Method: POST

http
POST /api/security/whitelist


Request Body:

json
{
  "ip": "192.168.1.100"
}

9.5 Remove a Blocked IP Record

Method: DELETE

http
DELETE /api/security/block/BI123

10. Role-Based Access Control (RBAC)

The application uses role-based permissions to control access to resources and operations.

Available Roles
superadmin
admin
doctor
receptionist
manager
patient
Permission Codes
Code	Permission
c	Create
u	Update
d	Delete
Empty string	View only
Missing role	No access
Resource Permission Matrix
Resource	Admin	Doctor	Receptionist	Manager	Patient
patients	CRUD	R	CRU	R	R
doctors	CRUD	R	R	R	R
appointments	CRUD	RU	CRUD	—	CR
prescriptions	CRUD	CRUD	—	—	R
medicines	CRUD	—	—	CRUD	—
invoices	CRUD	R	CRU	R	R
beds	CRUD	R	RU	R	—
departments	CRUD	R	R	CRUD	R
staff	CRUD	—	—	CRUD	—
attendance	CRU	—	—	CRU	—
payroll	CRUD	—	—	R	—
labReports	CRUD	CRUD	—	—	R

Legend:

C = Create
R = Read
U = Update
D = Delete
— = No access

The matrix represents the configured permissions. Some resources not listed above have their own specific permissions.

Important RBAC Rules
The superadmin role is normalized to admin by the backend.
Permissions are enforced on the backend.
Frontend role checks are only for controlling UI visibility.
Hiding buttons does not replace backend authorization.
Users should only access records within their authorized data scope.
11. React Repository Integration

The frontend uses a centralized Repository Pattern to communicate with the backend.

File:

text
src/repositories/baseRepository.js


Import:

javascript
import { createRepository } from "./baseRepository.js";

Example: Patient Repository
javascript
const patientRepository = createRepository("patients");

// Get all patients
const patients = await patientRepository.getAll();

// Get a single patient
const patient = await patientRepository.getById("P123");

// Create a patient
const newPatient = await patientRepository.create({
  name: "Rahul Sharma",
  age: 28,
  gender: "Male",
});

// Update a patient
const updatedPatient = await patientRepository.update(
  "P123",
  {
    age: 29,
  }
);

// Delete a patient
await patientRepository.remove("P123");

Other Repository Examples
javascript
const doctorRepository = createRepository("doctors");

const appointmentRepository = createRepository("appointments");

const medicineRepository = createRepository("medicines");

const invoiceRepository = createRepository("invoices");

const staffRepository = createRepository("staff");

const attendanceRepository = createRepository("attendance");

const payrollRepository = createRepository("payroll");

Repository Methods
Method	Description
getAll()	Fetch all records
getById(id)	Fetch a single record
create(data)	Create a new record
update(id, data)	Update an existing record
remove(id)	Delete a record

The repository automatically attaches the JWT token and normalizes MongoDB _id into frontend id.

12. API Error Handling

Frontend developers should handle the following HTTP status codes.

Status	Meaning
200	Request successful
201	Record created successfully
400	Invalid request
401	Authentication required or invalid token
403	Permission denied or access blocked
404	Resource or record not found
429	Too many requests
500	Internal server error
Example Error Response
json
{
  "error": "Forbidden"
}

React Error Handling Example
javascript
try {
  const patients = await patientRepository.getAll();

  console.log(patients);

} catch (error) {
  console.error(error.message);

  if (error.status === 401) {
    sessionStorage.removeItem("hms_token");

    window.location.href = "/login";
  }

  if (error.status === 403) {
    alert("You do not have permission.");
  }
}

13. Frontend Development Guidelines

Follow these guidelines when integrating the React frontend with the backend.

Include the JWT token in every protected API request.
Store the authentication token after successful login.
Remove the token during logout.
Use /auth/me to retrieve the current authenticated user.
Display navigation menus according to user roles.
Hide or disable Create, Edit, and Delete buttons when permissions are unavailable.
Use the normalized id field returned by the repository.
Implement loading states for API requests.
Display meaningful error and success notifications.
Validate form inputs before submitting requests.
Handle expired authentication tokens.
Never rely exclusively on frontend permission checks for security.
14. Suggested Frontend Folder Structure
text
src/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── forms/
│   └── tables/
│
├── pages/
│   ├── auth/
│   ├── dashboard/
│   ├── patients/
│   ├── doctors/
│   ├── appointments/
│   ├── prescriptions/
│   ├── pharmacy/
│   ├── invoices/
│   ├── beds/
│   ├── staff/
│   ├── attendance/
│   ├── payroll/
│   ├── laboratory/
│   └── security/
│
├── repositories/
│   └── baseRepository.js
│
├── services/
│   └── auth.js
│
├── context/
│   └── AuthContext.jsx
│
├── hooks/
│
├── routes/
│
├── utils/
│
└── App.jsx

15. Important Backend Limitations

The following implementation details should be considered during frontend development.

Generic CRUD endpoints currently do not implement pagination or search parameters.
Public Doctors and Departments endpoints currently support GET operations only.
There is no dedicated backend logout endpoint.
/auth/me returns the authenticated user's information from the JWT.
Creating a Pharmacy Sale automatically decreases medicine stock.
Payroll net salary is calculated by the backend during creation and update.
Patient-created appointments are automatically assigned the Pending status.
Some resources have view-only permissions or no access for certain roles.
Generic CRUD responses currently return records without a dedicated pagination structure.
16. Frontend Integration Checklist
Authentication
Configure API Base URL.
Implement Login functionality.
Store JWT token.
Implement AuthContext.
Implement Protected Routes.
Implement Logout.
Handle expired tokens.
Dashboard
Connect Dashboard Statistics API.
Display patient statistics.
Display appointment statistics.
Display revenue statistics.
Display bed availability.
Display low-stock medicines.
Hospital Management
Patient Management.
Doctor Management.
Appointment Management.
Prescription Management.
Department Management.
Bed Management.
ICU Vitals.
Pharmacy and Billing
Medicine Management.
Pharmacy Sales.
Supplier Management.
Invoice Management.
Invoice Items.
Staff Management
Staff Management.
Attendance Management.
QR Code Attendance Scanning.
Shift Management.
Leave Management.
Payroll Management.
Salary Structures.
Other Modules
Laboratory Reports.
Doctor Schedules.
Notifications.
Security Management.
Login Attempt Monitoring.
Blocked IP Management.
Final Testing
Test all API endpoints.
Test role-based access.
Test form validation.
Test loading and error states.
Test CRUD operations.
Test responsive layouts.
17. Final Development Instructions

The frontend development team should follow this documentation when connecting the React application to the HMS backend.

Development Requirements:

Use the existing API endpoints.
Use the centralized repository for CRUD operations.
Maintain consistent component architecture.
Follow the backend role-based permission system.
Avoid duplicating backend business logic in React.
Handle all API errors appropriately.
Maintain a responsive and user-friendly interface.
Test each module before deployment.

Documentation Version: 1.0
Project: Hospital Management System
Audience: React Frontend Developers
Purpose: Backend API Integration and Frontend Development Guide

Note: This documentation reflects the supplied backend implementation. Any future backend endpoint, permission, or response-format changes should also be reflected in this document.