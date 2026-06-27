import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Bell, ChevronDown } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [pendingQuestionsCount, setPendingQuestionsCount] = useState(0);

  const isInternal = user && ['admin', 'manager', 'purchasing_staff', 'technician'].includes(user.role);

  useEffect(() => {
    let intervalId;
    
    const fetchPendingRequests = async () => {
      try {
        const { data } = await api.get('/buy-requests/pending-count');
        const pendingCount = data.count;
        
        setPendingRequestsCount(prev => {
          if (pendingCount > prev && prev !== 0 && user && ['purchasing_staff', 'manager', 'admin'].includes(user.role)) {
            toast.success('🔔 Có yêu cầu liên hệ mua xe mới từ khách hàng!', { duration: 5000 });
          }
          return pendingCount;
        });
      } catch (error) {}

      try {
        const { data } = await api.get('/car-questions/pending-count');
        const pendingQCount = data.count;
        
        setPendingQuestionsCount(prev => {
          if (pendingQCount > prev && prev !== 0 && user && ['purchasing_staff', 'manager', 'admin'].includes(user.role)) {
            toast.success('💬 Có câu hỏi mới từ khách hàng!', { duration: 5000 });
          }
          return pendingQCount;
        });
      } catch (error) {}
    };

    if (user && ['purchasing_staff', 'manager', 'admin'].includes(user.role)) {
      fetchPendingRequests();
      intervalId = setInterval(fetchPendingRequests, 5000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    if (user) {
      const fetchNotifications = async () => {
        try {
          const { data } = await api.get('/system/notifications');
          setNotifications(data);
        } catch (err) {
          console.error('Failed to fetch notifications', err);
        }
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white text-gray-800 border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 xl:px-8 flex justify-between items-center text-sm font-medium">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          {/* Car Icon SVG - Side Profile */}
          <svg width="52" height="32" viewBox="0 0 52 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Car Body */}
            <path d="M4 21H48V24H4V21Z" fill="#0096ff" />
            {/* Car Roof / Cabin */}
            <path d="M13 21L16 13H36L39 21H13Z" fill="#0096ff" />
            {/* Windshield highlight */}
            <path d="M18 14.5L16.5 20H25V14.5H18Z" fill="#e6f4ff" opacity="0.5" />
            <path d="M27 14.5V20H35.5L34 14.5H27Z" fill="#e6f4ff" opacity="0.5" />
            {/* Front bumper */}
            <path d="M39 21H46C47.1 21 48 21.9 48 23V24H39V21Z" fill="#0078cc" />
            {/* Rear bumper */}
            <path d="M4 21H13V24H4V23C4 21.9 4.9 21 4 21Z" fill="#0078cc" />
            {/* Front wheel */}
            <circle cx="40" cy="24.5" r="3.5" fill="#1a1a2e" />
            <circle cx="40" cy="24.5" r="1.8" fill="#cbd5e1" />
            <circle cx="40" cy="24.5" r="0.8" fill="#1a1a2e" />
            {/* Rear wheel */}
            <circle cx="13" cy="24.5" r="3.5" fill="#1a1a2e" />
            <circle cx="13" cy="24.5" r="1.8" fill="#cbd5e1" />
            <circle cx="13" cy="24.5" r="0.8" fill="#1a1a2e" />
            {/* Speed lines */}
            <line x1="1" y1="19" x2="8" y2="19" stroke="#0096ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            <line x1="1" y1="22" x2="6" y2="22" stroke="#0096ff" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
          </svg>
          {/* Brand Text */}
          <div className="flex flex-col leading-none">
            <span className="text-xl font-extrabold text-[#0096ff] tracking-tight group-hover:text-blue-700 transition-colors">STORE</span>
            <span className="text-[11px] font-bold text-gray-400 tracking-[0.2em] uppercase">Car</span>
          </div>
        </Link>

        {/* Center Links */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-6 text-[#3f4b53]">
          <Link to="/buy-car" className="hover:text-[#0096ff] whitespace-nowrap font-medium">Mua xe</Link>
          <Link to="/sell-car" className="hover:text-[#0096ff] whitespace-nowrap font-medium">Bán xe</Link>
          <div className="relative group whitespace-nowrap">
            <div className="flex items-center gap-1 cursor-pointer text-[#3f4b53] hover:bg-gray-100 px-3 py-2 rounded-lg font-medium transition-colors">
              Khám phá <ChevronDown size={16} className="text-gray-500 group-hover:-rotate-180 transition-transform duration-200" />
            </div>
            
            {/* Simple Dropdown Menu */}
            <div className="absolute top-full left-0 pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="bg-white rounded-lg shadow-[0_4px_24px_rgba(0,0,0,0.1)] border border-gray-100 py-2 w-[260px] flex flex-col">
                <Link to="/info/tong-hop-xe" className="px-5 py-3 text-[14.5px] text-gray-700 hover:bg-gray-50 hover:text-[#0096ff] transition-colors text-left block font-medium">
                  Tổng hợp xe trên thị trường
                </Link>
                <Link to="/info/bang-gia-xe" className="px-5 py-3 text-[14.5px] text-gray-700 hover:bg-gray-50 hover:text-[#0096ff] transition-colors text-left block font-medium">
                  Bảng giá xe ô tô cũ
                </Link>
                <Link to="/info/noi-ban-xe" className="px-5 py-3 text-[14.5px] text-gray-700 hover:bg-gray-50 hover:text-[#0096ff] transition-colors text-left block font-medium">
                  Nơi bán xe giá tốt
                </Link>
                <Link to="/info/tin-tuc" className="px-5 py-3 text-[14.5px] text-gray-700 hover:bg-gray-50 hover:text-[#0096ff] transition-colors text-left block font-medium">
                  Bài viết - tin tức
                </Link>
                <Link to="/info/kiem-dinh" className="px-5 py-3 text-[14.5px] text-gray-700 hover:bg-gray-50 hover:text-[#0096ff] transition-colors text-left block font-medium">
                  Kiểm định 223 điểm
                </Link>
              </div>
            </div>
          </div>
          <Link to="/about" className="hover:text-[#0096ff] whitespace-nowrap font-medium">Giới thiệu</Link>

          {/* Quick Access for Internal Staff */}
          {isInternal && (
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4 ml-2">
              <Link to="/internal/post-car" className="hidden lg:flex items-center gap-1.5 text-[13px] font-bold bg-gradient-to-r from-orange-400 to-red-500 text-white px-3 py-1.5 rounded-full hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap">
                🔥 Đăng xe
              </Link>
              <Link to="/internal/manage-cars" className="hidden lg:flex items-center gap-1.5 text-[13px] font-bold bg-white text-gray-700 border border-gray-200 px-3 py-1.5 rounded-full hover:bg-gray-50 transition-all whitespace-nowrap">
                📋 Quản lý
              </Link>
              <Link to="/internal/buy-requests" className="hidden lg:flex items-center gap-1.5 text-[13px] font-bold bg-[#ffebf0] text-red-600 px-3 py-1.5 rounded-full hover:bg-red-50 transition-all relative whitespace-nowrap">
                🚨 Yêu cầu
                {pendingRequestsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] text-white items-center justify-center font-bold">{pendingRequestsCount}</span>
                  </span>
                )}
              </Link>
              <Link to="/internal/qna" className="hidden lg:flex items-center gap-1.5 text-[13px] font-bold bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-all relative whitespace-nowrap">
                💬 Hỏi đáp
                {pendingQuestionsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500 text-[10px] text-white items-center justify-center font-bold">{pendingQuestionsCount}</span>
                  </span>
                )}
              </Link>
            </div>
          )}
        </div>

        {/* Right Links */}
        <div className="flex items-center gap-5">
          {user ? (
            <div className="flex items-center gap-4">
              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-600 transition border border-gray-200"
                >
                  <Bell size={20} />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </button>
                
                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                    <div className="absolute top-12 right-0 mt-2 bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-gray-100 w-80 z-50 transform origin-top-right transition-all flex flex-col">
                      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800">Thông báo</h3>
                        <span className="text-xs bg-blue-50 text-[#0096ff] px-2 py-1 rounded font-semibold">{notifications.length} mới</span>
                      </div>
                      <div className="max-h-[350px] overflow-y-auto no-scrollbar p-2 flex flex-col gap-1">
                        {notifications.length === 0 ? (
                          <div className="text-center py-8 text-gray-500 text-sm">Không có thông báo mới</div>
                        ) : (
                          notifications.map((notif) => (
                            <Link 
                              key={notif.id} 
                              to={notif.link}
                              onClick={() => setShowNotifications(false)}
                              className="p-3 hover:bg-gray-50 rounded-xl transition flex flex-col gap-1 text-left"
                            >
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${notif.type === 'warning' ? 'bg-orange-500' : notif.type === 'success' ? 'bg-green-500' : notif.type === 'error' ? 'bg-red-500' : 'bg-[#0096ff]'}`}></span>
                                <span className="text-sm font-bold text-gray-800 leading-tight">{notif.title}</span>
                              </div>
                              <span className="text-xs text-gray-600 pl-4">{notif.message}</span>
                              <span className="text-[10px] text-gray-400 pl-4 mt-1">{new Date(notif.time).toLocaleString('vi-VN')}</span>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="w-[42px] h-[42px] rounded-full bg-[#0096ff] text-white flex items-center justify-center hover:bg-blue-600 transition shadow-sm"
                >
                  <User size={22} strokeWidth={2} />
                </button>

              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                  ></div>
                  <div className="absolute top-14 right-0 mt-1 bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-gray-100 p-5 w-72 z-50 transform origin-top-right transition-all flex flex-col gap-4">
                    <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
                      <div className="w-12 h-12 rounded-full bg-[#e6f4ff] text-[#0096ff] flex items-center justify-center font-bold text-lg">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-base font-bold text-gray-800 leading-tight mb-1">
                          {user.name || 'Khách hàng'}
                        </span>
                        <span className="text-xs text-[#0096ff] font-semibold bg-blue-50 px-2 py-0.5 rounded w-max">
                          {user.role === 'customer' ? 'Khách hàng' : user.role.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 py-1">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500 font-medium">Số điện thoại:</span>
                        <span className="font-semibold text-gray-800">{user.phone || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500 font-medium">Email:</span>
                        <span className="font-semibold text-gray-800 truncate max-w-[140px]" title={user.email}>{user.email}</span>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4 flex justify-between items-center mt-1">
                      <Link
                        to={user.role === 'customer' ? '/customer/dashboard' : '/dashboard'}
                        className="text-[#0096ff] hover:text-blue-700 text-sm font-semibold transition"
                        onClick={() => setShowDropdown(false)}
                      >
                        Xem chi tiết
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="text-white text-sm font-semibold px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition shadow-sm"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                </>
              )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2 font-semibold text-sm">
                <User size={16} /> Đăng nhập
              </Link>
            </div>
          )}

          <div className="hidden sm:flex flex-col text-right border-l pl-5 border-gray-200">
            <span className="text-[11px] text-gray-500 leading-none mb-1">Hotline:</span>
            <span className="text-[#0096ff] font-bold text-base leading-none">0836304231</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;