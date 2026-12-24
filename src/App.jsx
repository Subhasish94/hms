import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import DashboardLayout from "./layouts/DashboardLayout";
import ResourcePage from "./components/ResourcePage";
import Dashboard from "./pages/common/Dashboard";
import { QrAttendance, Icu, Reports, Profile } from "./pages/common/Special";
import Security from "./pages/admin/Security";
import { PublicLayout, Home, DoctorsPage, About, Contact, FaqPage } from "./pages/public/Public";
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} /><Route path="/about" element={<About />} /><Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/active-doctors" element={<DoctorsPage active />} /><Route path="/contact" element={<Contact />} /><Route path="/faq" element={<FaqPage />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} /><Route path="r/:name" element={<ResourcePage />} />
        <Route path="qr" element={<ProtectedRoute roles={["admin", "superadmin", "manager"]}><QrAttendance /></ProtectedRoute>} />
        <Route path="icu" element={<ProtectedRoute roles={["admin", "superadmin", "doctor", "manager"]}><Icu /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute roles={["admin", "superadmin", "manager"]}><Reports /></ProtectedRoute>} />
        <Route path="security" element={<ProtectedRoute roles={["admin", "superadmin"]}><Security /></ProtectedRoute>} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
