import DashboardContent from '@/components/screens/dashboard';
import Sidebar from '@/components/Sidebar';
 // Adjust path to your Sidebar component
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [userData, setUserData] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState('home');
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    const storedToken = localStorage.getItem('crackr_token');
    const storedUserData = localStorage.getItem('crackr_user_data');

    if (!storedToken || !storedUserData) {
      // User is not authenticated, redirect to home
      navigate('/');
      return;
    }

    try {
      const parsedUserData = JSON.parse(storedUserData);
      setUserData(parsedUserData);
      
      // Set global token for API calls
      (window as any).crackr_token = storedToken;
    } catch (error) {
      console.error('Error parsing stored user data:', error);
      // Clear invalid data and redirect
      localStorage.removeItem('crackr_token');
      localStorage.removeItem('crackr_user_data');
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    // Clear stored data
    localStorage.removeItem('crackr_token');
    localStorage.removeItem('crackr_user_data');
    delete (window as any).crackr_token;
    
    // Redirect to home
    navigate('/');
  };

  const handleMenuSelect = (menuId: string) => {
    setSelectedMenu(menuId);
    // Handle logout specifically
    if (menuId === 'logout') {
      handleLogout();
      return;
    }
    // Close sidebar on mobile after selection
    setSidebarOpen(false);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  const handleToggleCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Expose sidebar controls to window for DashboardContent to use
  useEffect(() => {
    (window as any).closeSidebar = () => {
      setSidebarOpen(false);
      setSidebarCollapsed(true);
    };
    
    return () => {
      delete (window as any).closeSidebar;
    };
  }, []);

  // Show loading state while checking authentication
  if (!userData) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-white rounded-full animate-bounce"></div>
          <div className="w-4 h-4 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-4 h-4 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen bg-black flex overflow-hidden hide-scrollbar">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={handleSidebarClose}
        onMenuSelect={handleMenuSelect}
        selectedMenu={selectedMenu}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main Content Area - Takes remaining width */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile menu button */}
        <div className="lg:hidden p-4 bg-black border-b border-gray-700 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white hover:bg-gray-800 p-2 rounded-md transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Dashboard Content - Takes remaining height */}
        <DashboardContent
          userData={userData}
          sidebarCollapsed={sidebarCollapsed}
          selectedMenu={selectedMenu}
        />
      </div>
    </div>
  );
};

export default Dashboard;