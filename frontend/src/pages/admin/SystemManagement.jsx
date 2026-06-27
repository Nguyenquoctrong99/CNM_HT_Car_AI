import React, { useState, useEffect } from 'react';
import { 
  Database, TrendingUp, Settings, HardDrive, 
  ArrowLeft, Search, Plus, Edit2, Trash2, 
  Save, Download, RefreshCw, Check, X, 
  AlertTriangle, ShieldAlert
} from 'lucide-react';
import api from '../../services/api';
import toast, { Toaster } from 'react-hot-toast';

const SystemManagement = () => {
  const [currentView, setCurrentView] = useState(null); // null, 'catalog', 'pricing', 'config', 'backup'
  const [loading, setLoading] = useState(false);

  // --- CATALOG STATE ---
  const [catalog, setCatalog] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [catalogForm, setCatalogForm] = useState({
    brand: '',
    model: '',
    version: '',
    priceNew: '',
    yearApplicable: new Date().getFullYear(),
    note: ''
  });

  // --- PRICING PROFILES STATE ---
  const [pricingProfiles, setPricingProfiles] = useState({ groups: {}, defaultProfile: {} });
  const [selectedGroup, setSelectedGroup] = useState('');

  // --- SYSTEM CONFIG STATE ---
  const [sysConfig, setSysConfig] = useState({});

  // --- BACKUP STATE ---
  const [backups, setBackups] = useState([]);

  // Fetch initial stats or details on view change
  useEffect(() => {
    if (currentView === 'catalog') {
      fetchCatalog();
    } else if (currentView === 'pricing') {
      fetchPricingProfiles();
    } else if (currentView === 'config') {
      fetchSysConfig();
    } else if (currentView === 'backup') {
      fetchBackups();
    }
  }, [currentView]);

  // -----------------------------------------------------------------
  // API ACTIONS: CATALOG
  // -----------------------------------------------------------------
  const fetchCatalog = async (query = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/price-list?q=${query}`);
      setCatalog(res.data);
    } catch (err) {
      toast.error('Lỗi khi tải danh mục hãng xe: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCatalog(searchQuery);
  };

  const handleOpenCatalogModal = (record = null) => {
    if (record) {
      setEditingRecord(record);
      setCatalogForm({
        brand: record.brand,
        model: record.model,
        version: record.version || '',
        priceNew: record.priceNew,
        yearApplicable: record.yearApplicable,
        note: record.note || ''
      });
    } else {
      setEditingRecord(null);
      setCatalogForm({
        brand: '',
        model: '',
        version: '',
        priceNew: '',
        yearApplicable: new Date().getFullYear(),
        note: ''
      });
    }
    setShowCatalogModal(true);
  };

  const handleSaveCatalog = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        // Update
        const res = await api.put(`/price-list/${editingRecord._id}`, catalogForm);
        toast.success(`Đã cập nhật ${catalogForm.brand} ${catalogForm.model}`);
      } else {
        // Create
        const res = await api.post('/price-list', catalogForm);
        toast.success(`Đã thêm mới ${catalogForm.brand} ${catalogForm.model}`);
      }
      setShowCatalogModal(false);
      fetchCatalog(searchQuery);
    } catch (err) {
      toast.error('Lỗi khi lưu thông tin: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteCatalog = async (id, brand, model) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa dòng xe ${brand} ${model} khỏi hệ thống?`)) {
      try {
        await api.delete(`/price-list/${id}`);
        toast.success('Đã xóa thành công');
        fetchCatalog(searchQuery);
      } catch (err) {
        toast.error('Lỗi khi xóa dòng xe: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  // -----------------------------------------------------------------
  // API ACTIONS: PRICING PROFILES (AI reference)
  // -----------------------------------------------------------------
  const fetchPricingProfiles = async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/pricing-profiles');
      setPricingProfiles(res.data);
      if (res.data.groups && Object.keys(res.data.groups).length > 0) {
        setSelectedGroup(Object.keys(res.data.groups)[0]);
      }
    } catch (err) {
      toast.error('Lỗi tải bảng giá tham chiếu: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateGroupValue = (field, val) => {
    setPricingProfiles(prev => {
      const updatedGroups = { ...prev.groups };
      updatedGroups[selectedGroup] = {
        ...updatedGroups[selectedGroup],
        [field]: Number(val)
      };
      return { ...prev, groups: updatedGroups };
    });
  };

  const handleUpdateDepreciationRate = (index, val) => {
    setPricingProfiles(prev => {
      const updatedGroups = { ...prev.groups };
      const updatedDep = [...updatedGroups[selectedGroup].depreciation];
      updatedDep[index] = { ...updatedDep[index], rate: Number(val) };
      updatedGroups[selectedGroup] = {
        ...updatedGroups[selectedGroup],
        depreciation: updatedDep
      };
      return { ...prev, groups: updatedGroups };
    });
  };

  const handleSaveProfiles = async () => {
    setLoading(true);
    try {
      await api.post('/system/pricing-profiles', pricingProfiles);
      toast.success('Đã lưu cấu hình AI & Bảng giá tham chiếu thành công');
    } catch (err) {
      toast.error('Lỗi khi cập nhật cấu hình: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------------------
  // API ACTIONS: SYSTEM CONFIG
  // -----------------------------------------------------------------
  const fetchSysConfig = async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/config');
      setSysConfig(res.data);
    } catch (err) {
      toast.error('Lỗi tải cấu hình hệ thống: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/system/config', sysConfig);
      toast.success('Cập nhật cấu hình hệ thống thành công');
    } catch (err) {
      toast.error('Lỗi khi lưu cấu hình: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------------------
  // API ACTIONS: BACKUP & RESTORE
  // -----------------------------------------------------------------
  const fetchBackups = async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/backups');
      setBackups(res.data);
    } catch (err) {
      toast.error('Không thể lấy danh sách sao lưu: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setLoading(true);
    try {
      const res = await api.post('/system/backups');
      toast.success(`Đã tạo bản sao lưu thành công: ${res.data.filename}`);
      fetchBackups();
    } catch (err) {
      toast.error('Lỗi sao lưu hệ thống: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async (filename) => {
    if (window.confirm(`CẢNH BÁO: Bạn sắp khôi phục dữ liệu từ tệp "${filename}". Toàn bộ dữ liệu hiện tại sẽ bị ghi đè! Bạn chắc chắn muốn tiếp tục?`)) {
      setLoading(true);
      try {
        const res = await api.post('/system/backups/restore', { filename });
        toast.success(res.data.message);
      } catch (err) {
        toast.error('Lỗi khôi phục hệ thống: ' + (err.response?.data?.message || err.message));
      } finally {
        setLoading(false);
      }
    }
  };

  const getBackupDownloadUrl = (filename) => {
    const token = localStorage.getItem('token');
    return `http://localhost:5000/api/system/backups/download/${filename}?token=${token}`;
  };

  // -----------------------------------------------------------------
  // RENDERS
  // -----------------------------------------------------------------

  if (currentView === 'catalog') {
    return (
      <div className="animate-fadeIn">
        <Toaster position="top-right" />
        <button 
          onClick={() => setCurrentView(null)} 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition"
        >
          <ArrowLeft size={18} />
          Quay lại hệ thống
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Database className="text-blue-600" />
              Danh mục Hãng & Dòng xe
            </h2>
            <p className="text-gray-500 text-sm mt-1">Quản lý cơ sở dữ liệu các hãng xe, mẫu xe và mức giá niêm yết (lăn bánh mới) trung tâm.</p>
          </div>
          <button 
            onClick={() => handleOpenCatalogModal(null)}
            className="flex items-center gap-2 bg-[#0096ff] hover:bg-[#007cd6] text-white px-4 py-2.5 rounded-xl font-medium transition shadow-sm self-start md:self-auto"
          >
            <Plus size={18} />
            Thêm dòng xe mới
          </button>
        </div>

        {/* Filter bar */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm theo hãng xe, dòng xe, phiên bản..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <button type="submit" className="bg-gray-800 hover:bg-gray-950 text-white px-5 rounded-xl text-sm font-semibold transition">
            Tìm kiếm
          </button>
        </form>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="animate-spin text-blue-500" size={32} />
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Hãng xe</th>
                    <th className="px-6 py-4">Dòng xe</th>
                    <th className="px-6 py-4">Phiên bản</th>
                    <th className="px-6 py-4">Giá niêm yết mới (VND)</th>
                    <th className="px-6 py-4">Năm áp dụng</th>
                    <th className="px-6 py-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {catalog.length > 0 ? (
                    catalog.map(item => (
                      <tr key={item._id} className="hover:bg-gray-50/55 transition">
                        <td className="px-6 py-4 font-semibold text-gray-900">{item.brand}</td>
                        <td className="px-6 py-4">{item.model}</td>
                        <td className="px-6 py-4 text-gray-500">{item.version || '—'}</td>
                        <td className="px-6 py-4 font-mono font-medium text-blue-600">
                          {item.priceNew.toLocaleString()} VNĐ
                        </td>
                        <td className="px-6 py-4">{item.yearApplicable}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleOpenCatalogModal(item)}
                              className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600 transition"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteCatalog(item._id, item.brand, item.model)}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-gray-400">Không tìm thấy bản ghi xe nào thỏa mãn điều kiện.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal Thêm/Sửa */}
        {showCatalogModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-xl animate-scaleUp">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
                <h3 className="text-lg font-bold text-gray-800">
                  {editingRecord ? 'Cập nhật thông số giá' : 'Thêm xe mới vào danh mục'}
                </h3>
                <button onClick={() => setShowCatalogModal(false)} className="p-1 hover:bg-gray-100 rounded-lg transition">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSaveCatalog} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Hãng xe *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="VD: Toyota" 
                      value={catalogForm.brand}
                      onChange={(e) => setCatalogForm({...catalogForm, brand: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Dòng xe *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="VD: Vios" 
                      value={catalogForm.model}
                      onChange={(e) => setCatalogForm({...catalogForm, model: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Phiên bản</label>
                  <input 
                    type="text" 
                    placeholder="VD: 1.5G CVT" 
                    value={catalogForm.version}
                    onChange={(e) => setCatalogForm({...catalogForm, version: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Giá xe mới (VND) *</label>
                    <input 
                      type="number" 
                      required
                      placeholder="VD: 580000000" 
                      value={catalogForm.priceNew}
                      onChange={(e) => setCatalogForm({...catalogForm, priceNew: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Năm áp dụng</label>
                    <input 
                      type="number" 
                      required
                      placeholder="VD: 2025" 
                      value={catalogForm.yearApplicable}
                      onChange={(e) => setCatalogForm({...catalogForm, yearApplicable: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Ghi chú</label>
                  <textarea 
                    placeholder="Nhập thông tin ghi chú hoặc nguồn giá..." 
                    value={catalogForm.note}
                    onChange={(e) => setCatalogForm({...catalogForm, note: e.target.value})}
                    rows="2"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                  <button 
                    type="button" 
                    onClick={() => setShowCatalogModal(false)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-[#0096ff] hover:bg-[#007cd6] text-white rounded-xl text-sm font-semibold transition shadow-sm"
                  >
                    Lưu cấu hình
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentView === 'pricing') {
    const activeGroupDetails = pricingProfiles.groups[selectedGroup] || { brands: [], retentionFactor: 1, kmPenalty: 0, depreciation: [] };
    
    return (
      <div className="animate-fadeIn">
        <Toaster position="top-right" />
        <button 
          onClick={() => setCurrentView(null)} 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition"
        >
          <ArrowLeft size={18} />
          Quay lại hệ thống
        </button>

        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="text-green-600" />
              Bảng giá tham chiếu & Cấu hình AI
            </h2>
            <p className="text-gray-500 text-sm mt-1">Thiết lập các tham số khấu hao theo thời gian, phạt số kilomet và hệ số đặc thù cho từng nhóm hãng xe.</p>
          </div>
          <button 
            onClick={handleSaveProfiles}
            disabled={loading}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium transition shadow-sm shrink-0"
          >
            <Save size={18} />
            Lưu thay đổi AI
          </button>
        </div>

        {loading && pricingProfiles.groups ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="animate-spin text-green-500" size={32} />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Sidebar list groups */}
            <div className="md:col-span-1 bg-gray-50 border border-gray-100 rounded-2xl p-4 flex flex-col gap-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2 block mb-2">NHÓM PHÂN LOẠI AI</span>
              {Object.keys(pricingProfiles.groups).map(key => (
                <button
                  key={key}
                  onClick={() => setSelectedGroup(key)}
                  className={`w-full text-left px-4 py-3 rounded-xl font-medium text-sm transition ${selectedGroup === key ? 'bg-green-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  {key.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Editor Detail */}
            <div className="md:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 uppercase tracking-wide">
                Chi tiết nhóm: {selectedGroup.replace('_', ' ')}
              </h3>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-sm text-gray-600">
                <span className="font-bold text-gray-700 block mb-1">Các hãng áp dụng:</span>
                {activeGroupDetails.brands.join(', ')}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Hệ số giữ giá (Retention Factor)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={activeGroupDetails.retentionFactor}
                    onChange={(e) => handleUpdateGroupValue('retentionFactor', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">Tỉ lệ giá trị giữ được so với mức trung bình hệ thống (VD: 1.15 là giữ giá tốt thêm 15%)</span>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Mức phạt km (M/10k km)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={activeGroupDetails.kmPenalty}
                    onChange={(e) => handleUpdateGroupValue('kmPenalty', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">Số triệu đồng trừ đi trên mỗi 10,000 km xe đã chạy.</span>
                </div>
              </div>

              {/* Depreciation rates table */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Bảng khấu hao lũy tiến theo số năm sử dụng</label>
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Số năm tối đa</th>
                        <th className="px-4 py-3">Phần trăm giá trị còn lại (Rate)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {activeGroupDetails.depreciation.map((d, index) => (
                        <tr key={index} className="hover:bg-gray-50/50 transition">
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {d.maxYears === 0 ? 'Dưới 1 năm' : d.maxYears === 99 ? 'Trên 7 năm' : `Lên tới ${d.maxYears} năm`}
                          </td>
                          <td className="px-4 py-3 flex items-center gap-3">
                            <input 
                              type="number" 
                              step="0.01" 
                              min="0"
                              max="1"
                              value={d.rate}
                              onChange={(e) => handleUpdateDepreciationRate(index, e.target.value)}
                              className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500 w-24 font-mono text-center"
                            />
                            <span className="text-gray-400 text-xs font-medium">= {(d.rate * 100).toFixed(0)}% giá trị gốc</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentView === 'config') {
    return (
      <div className="animate-fadeIn">
        <Toaster position="top-right" />
        <button 
          onClick={() => setCurrentView(null)} 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition"
        >
          <ArrowLeft size={18} />
          Quay lại hệ thống
        </button>

        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Settings className="text-purple-600" />
              Cấu hình hệ thống chung
            </h2>
            <p className="text-gray-500 text-sm mt-1">Cài đặt các tham số máy chủ, thông báo và điều khiển vận hành cốt lõi.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="animate-spin text-purple-500" size={32} />
          </div>
        ) : (
          <form onSubmit={handleSaveConfig} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
            
            {/* Vận hành */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">VẬN HÀNH</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div>
                    <span className="font-bold text-gray-800 text-sm block">Chế độ bảo trì hệ thống</span>
                    <span className="text-xs text-gray-400">Ngăn người dùng truy cập khi đang nâng cấp</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={sysConfig.maintenanceMode || false}
                      onChange={(e) => setSysConfig({ ...sysConfig, maintenanceMode: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div>
                    <span className="font-bold text-gray-800 text-sm block">Cho phép đăng ký tài khoản mới</span>
                    <span className="text-xs text-gray-400">Cho phép công chúng tạo tài khoản Customer</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={sysConfig.allowPublicRegistrations || false}
                      onChange={(e) => setSysConfig({ ...sysConfig, allowPublicRegistrations: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Email SMTP server configuration */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">Cấu hình máy chủ EMAIL (SMTP)</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Máy chủ SMTP</label>
                  <input 
                    type="text" 
                    value={sysConfig.smtpHost || ''}
                    onChange={(e) => setSysConfig({ ...sysConfig, smtpHost: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Cổng SMTP</label>
                  <input 
                    type="number" 
                    value={sysConfig.smtpPort || 587}
                    onChange={(e) => setSysConfig({ ...sysConfig, smtpPort: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Tài khoản gửi thư</label>
                  <input 
                    type="email" 
                    value={sysConfig.smtpUser || ''}
                    onChange={(e) => setSysConfig({ ...sysConfig, smtpUser: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* SMS Provider configuration */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4 uppercase tracking-wider">Cấu hình nhà cung cấp dịch vụ SMS</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div>
                    <span className="font-bold text-gray-800 text-sm block">Kích hoạt gửi SMS OTP</span>
                    <span className="text-xs text-gray-400">Gửi tin nhắn xác thực số điện thoại</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={sysConfig.smsNotifications || false}
                      onChange={(e) => setSysConfig({ ...sysConfig, smsNotifications: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Khóa API SMS (Mock/eSMS/Twilio)</label>
                  <input 
                    type="text" 
                    value={sysConfig.smsApiKey || ''}
                    onChange={(e) => setSysConfig({ ...sysConfig, smsApiKey: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button 
                type="submit" 
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm"
              >
                Lưu cấu hình hệ thống
              </button>
            </div>

          </form>
        )}
      </div>
    );
  }

  if (currentView === 'backup') {
    return (
      <div className="animate-fadeIn">
        <Toaster position="top-right" />
        <button 
          onClick={() => setCurrentView(null)} 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition"
        >
          <ArrowLeft size={18} />
          Quay lại hệ thống
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <HardDrive className="text-gray-700" />
              Quản trị Bộ nhớ & Sao lưu
            </h2>
            <p className="text-gray-500 text-sm mt-1">Xuất bản sao lưu dữ liệu JSON của toàn hệ thống (Users, CarListings, CarPriceLists) và phục hồi khi xảy ra sự cố.</p>
          </div>
          <button 
            onClick={handleCreateBackup}
            disabled={loading}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-950 text-white px-5 py-2.5 rounded-xl font-medium transition shadow-sm shrink-0"
          >
            <Plus size={18} />
            Tạo bản sao lưu ngay
          </button>
        </div>

        {/* Warning card */}
        <div className="bg-red-50/60 border border-red-100 rounded-2xl p-4 flex gap-3 text-red-800 text-sm mb-6">
          <AlertTriangle className="shrink-0 text-red-600" size={20} />
          <div>
            <span className="font-bold block mb-0.5">Chú ý cực kỳ quan trọng</span>
            Hành động **Khôi phục (Restore)** sẽ xóa sạch cơ sở dữ liệu hiện tại của hệ thống và ghi đè hoàn toàn bằng dữ liệu của tệp sao lưu. Vui lòng thực hiện cẩn trọng!
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="animate-spin text-gray-500" size={32} />
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Tên bản sao lưu</th>
                    <th className="px-6 py-4">Ngày tạo</th>
                    <th className="px-6 py-4">Kích thước</th>
                    <th className="px-6 py-4 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {backups.length > 0 ? (
                    backups.map(file => (
                      <tr key={file.filename} className="hover:bg-gray-50/50 transition">
                        <td className="px-6 py-4 font-mono text-gray-900 text-xs font-semibold">{file.filename}</td>
                        <td className="px-6 py-4 text-gray-500">{new Date(file.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4 font-mono">{(file.sizeBytes / 1024).toFixed(2)} KB</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-3">
                            <a 
                              href={getBackupDownloadUrl(file.filename)}
                              className="flex items-center gap-1 text-gray-600 hover:text-blue-600 font-semibold text-xs px-2.5 py-1.5 hover:bg-gray-50 rounded-lg transition"
                            >
                              <Download size={14} />
                              Tải về
                            </a>
                            <button 
                              onClick={() => handleRestoreBackup(file.filename)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold text-xs px-2.5 py-1.5 hover:bg-red-50 rounded-lg transition"
                            >
                              <RefreshCw size={14} />
                              Khôi phục
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-12 text-gray-400">Không tìm thấy bản sao lưu nào. Hãy tạo bản sao lưu đầu tiên!</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- MÀN HÌNH CHÍNH (4 Cards) ---
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản lý hệ thống</h2>
          <p className="text-gray-500 text-sm mt-1">Cấu hình danh mục, từ điển dữ liệu và sao lưu hệ thống.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1 */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <Database size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Danh mục Hãng & Dòng xe</h3>
              <p className="text-sm text-gray-500">Dữ liệu niêm yết lăn bánh xe mới</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6">Cập nhật và thêm mới các hãng xe và dòng xe được hỗ trợ định giá.</p>
          <button 
            onClick={() => setCurrentView('catalog')}
            className="text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full text-center"
          >
            Quản lý danh mục
          </button>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center shrink-0">
              <TrendingUp size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Bảng giá tham chiếu</h3>
              <p className="text-sm text-gray-500">Khấu hao khấu trừ lũy tiến AI</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6">Điều chỉnh biên độ giá, cấu hình Model AI và thiết lập chiết khấu.</p>
          <button 
            onClick={() => setCurrentView('pricing')}
            className="text-green-600 bg-green-50 hover:bg-green-100 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full text-center"
          >
            Điều chỉnh giá trị
          </button>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
              <Settings size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Cấu hình hệ thống</h3>
              <p className="text-sm text-gray-500">Thông báo, Email, SMS</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6">Cài đặt các thông số hoạt động cốt lõi của toàn hệ thống.</p>
          <button 
            onClick={() => setCurrentView('config')}
            className="text-purple-600 bg-purple-50 hover:bg-purple-100 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full text-center"
          >
            Mở Cài đặt chung
          </button>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center shrink-0">
              <HardDrive size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Sao lưu dữ liệu</h3>
              <p className="text-sm text-gray-500">Quản trị bộ nhớ & Bản sao lưu</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6">Xuất dữ liệu hệ thống, sao lưu định kỳ để phòng ngừa sự cố.</p>
          <button 
            onClick={() => setCurrentView('backup')}
            className="text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full text-center"
          >
            Quản lý bộ nhớ
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemManagement;
