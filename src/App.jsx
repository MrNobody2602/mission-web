import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegistrationForm from "./components/RegistrationForm";
import { ToastProvider } from "./components/ToastNotification";
import { AuthProvider } from "./context/AuthContext";
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./components/admin/AdminLogin";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminDelegates from "./components/admin/AdminDelegates";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import AdminVolunteerRegister from "./components/admin/AdminVolunteerRegister";
import AdminVolunteers from "./components/admin/AdminVolunteers";
import AdminMeals from "./components/admin/AdminMeals";
import AdminChurches from "./components/admin/AdminChurches";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RegistrationForm />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="delegates" element={<AdminDelegates />} />
              <Route path="meals" element={<AdminMeals />} />
              <Route
                path="volunteers/register"
                element={<AdminVolunteerRegister />}
              />
              <Route path="volunteers" element={<AdminVolunteers />} />
              <Route path="churches" element={<AdminChurches />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
