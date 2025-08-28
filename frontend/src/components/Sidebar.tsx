import { useState } from "react";
import { 
  Menu, X, Home, FileText, Calculator, PieChart, BookOpen, Clock, 
  CreditCard, StickyNote, History, User, ChevronDown, ChevronRight 
} from 'lucide-react';
import LogoComponent from './Logo';

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  onMenuSelect: (menuId: string) => void;
  selectedMenu: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
};

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  onMenuSelect, 
  selectedMenu, 
  isCollapsed, 
  onToggleCollapse 
}) => {
  const [isTestsOpen, setIsTestsOpen] = useState(false); // ✅ controls submenu open/close

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && !isCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out lg:static lg:z-auto ${
        isCollapsed ? 'w-16' : 'w-64'
      } ${
        isOpen || !isCollapsed ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`} style={{ backgroundColor: '#0F0F0F' }}>
        <div className="flex flex-col h-full">
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            {!isCollapsed && <LogoComponent />}
            <button 
              onClick={isCollapsed ? onToggleCollapse : onClose} 
              className="text-white hover:bg-gray-800 p-1 rounded-md transition-colors lg:hidden"
            >
              {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
            </button>
            <button 
              onClick={onToggleCollapse}
              className="hidden lg:block text-white hover:bg-gray-800 p-1 rounded-md transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {/* Normal menu items */}
              {[
                { id: 'home', icon: Home, label: 'Home' },
                { id: 'my-stats', icon: PieChart, label: 'My Stats' },
                { id: 'action-plan', icon: FileText, label: 'Action Plan' },
                { id: 'jee-simulator', icon: Calculator, label: 'JEE Simulator' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onMenuSelect(item.id)}
                    className={`flex items-center w-full text-left p-3 rounded-lg transition-colors ${
                      selectedMenu === item.id 
                        ? 'bg-gray-700 text-white' 
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : 'space-x-3'}`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && <span>{item.label}</span>}
                  </button>
                );
              })}

              {/* ✅ Tests with submenu */}
              <div>
                <button
                  onClick={() => setIsTestsOpen(!isTestsOpen)}
                  className={`flex items-center justify-between w-full text-left p-3 rounded-lg transition-colors ${
                    selectedMenu === 'tests' 
                      ? 'bg-gray-700 text-white' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && <span>Tests</span>}
                  </div>
                  {!isCollapsed && (
                    isTestsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
                  )}
                </button>

                {/* Submenu items */}
                {isTestsOpen && !isCollapsed && (
                  <div className="ml-8 mt-1 space-y-1">
                    <button
                      onClick={() => onMenuSelect('daily-tests')}
                      className={`block w-full text-left p-2 rounded-lg text-sm ${
                        selectedMenu === 'daily-tests'
                          ? 'bg-gray-700 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      Daily Tests
                    </button>
                    <button
                      onClick={() => onMenuSelect('full-length-tests')}
                      className={`block w-full text-left p-2 rounded-lg text-sm ${
                        selectedMenu === 'full-length-tests'
                          ? 'bg-gray-700 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      Full Length Tests
                    </button>
                  </div>
                )}
              </div>

              {/* Rest of menu */}
              {[
                { id: 'tracker', icon: Clock, label: 'Tracker' },
                { id: 'quick-cards', icon: CreditCard, label: 'Quick Cards' },
                { id: 'smart-notes', icon: StickyNote, label: 'Smart Notes' },
                { id: 'history', icon: History, label: 'History' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onMenuSelect(item.id)}
                    className={`flex items-center w-full text-left p-3 rounded-lg transition-colors ${
                      selectedMenu === item.id 
                        ? 'bg-gray-700 text-white' 
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : 'space-x-3'}`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </nav>
          
          {/* Profile Section */}
          <div className="p-4 border-t border-gray-700">
            <button
              onClick={() => onMenuSelect('profile')}
              className={`flex items-center w-full text-left p-3 rounded-lg transition-colors ${
                selectedMenu === 'profile' 
                  ? 'bg-gray-700 text-white' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              } ${isCollapsed ? 'justify-center' : 'space-x-3'}`}
              title={isCollapsed ? 'Profile' : undefined}
            >
              <User className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>Profile</span>}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
