import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './layouts/LandingPage';
import Dashboard from './layouts/dashboard';
 // You'll need to create this

const App = () => (
  <BrowserRouter>
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={<Dashboard />} />
      
      {/* Fallback route */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  </BrowserRouter>
);

export default App;