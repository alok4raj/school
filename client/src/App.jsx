import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import SearchPage from './pages/SearchPage';
import SchoolDetail from './pages/SchoolDetail';
import MapPage from './pages/MapPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentsPage from './pages/StudentsPage';
import TeachersPage from './pages/TeachersPage';

function LoadingFallback() {
  return (
    <div className="loading-container" style={{ minHeight: '100vh' }}>
      <div className="spinner" />
      <span>Loading...</span>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Router>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<SearchPage />} />
            <Route path="/school/:id" element={<SchoolDetail />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
          </Routes>
        </AuthProvider>
      </Router>
    </Suspense>
  );
}

export default App;
