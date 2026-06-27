import React, { useState, useEffect, useCallback } from 'react';
import {
  Brain, Database, ArrowLeft, RefreshCw, Trash2,
  CheckCircle, Circle, Filter, ChevronLeft, ChevronRight,
  BarChart2, AlertTriangle, Tag, X, Search
} from 'lucide-react';
import api from '../../services/api';
import toast, { Toaster } from 'react-hot-toast';

/* ─────────────────────────────────────────────
   Badge helpers
───────────────────────────────────────────── */
const conditionBadge = (val) => {
  const map = {
    excellent: { label: 'Xuất sắc', cls: 'bg-emerald-50 text-emerald-700' },
    good:      { label: 'Tốt',      cls: 'bg-blue-50   text-blue-700'    },
    fair:      { label: 'Khá',      cls: 'bg-yellow-50 text-yellow-700'  },
    poor:      { label: 'Kém',      cls: 'bg-red-50    text-red-700'     },
  };
  const m = map[val] || { label: val || '—', cls: 'bg-gray-50 text-gray-500' };
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.cls}`}>{m.label}</span>;
};

const accidentBadge = (val) =>
  val === 'Có'
    ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700">Có tai nạn</span>
    : <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500">Không</span>;

/* ─────────────────────────────────────────────
   Detail Modal
───────────────────────────────────────────── */
const DetailModal = ({ record, onClose }) => {
  if (!record) return null;
  const fields = [
    { label: 'Hãng xe', value: record.brand },
    { label: 'Dòng xe', value: record.model },
    { label: 'Phiên bản', value: record.version || '—' },
    { label: 'Năm SX', value: record.year },
    { label: 'Số km', value: record.km?.toLocaleString() + ' km' },
    { label: 'Tình trạng tổng thể', value: conditionBadge(record.condition) },
    { label: 'Động cơ', value: conditionBadge(record.engineCondition) },
    { label: 'Gầm xe', value: conditionBadge(record.chassisCondition) },
    { label: 'Ngoại thất', value: conditionBadge(record.exteriorCondition) },
    { label: 'Nội thất', value: conditionBadge(record.interiorCondition) },
    { label: 'Tai nạn / Ngập nước', value: accidentBadge(record.accidentFlood) },
    { label: 'Hao mòn (%)', value: `${record.wearPercentage ?? 0}%` },
    { label: 'Giá TT thực tế', value: record.actualPrice?.toLocaleString() + ' ₫' },
    { label: 'Giá thị trường', value: record.marketPrice ? record.marketPrice.toLocaleString() + ' ₫' : '—' },
    { label: 'Giá bán ra', value: record.finalSoldPrice ? record.finalSoldPrice.toLocaleString() + ' ₫' : '—' },
    { label: 'Trạng thái HLuyện', value: record.isTrained
        ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700">✓ Đã huấn luyện</span>
        : <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow-50 text-yellow-700">Chờ huấn luyện</span>
    },
    { label: 'Ngày tạo', value: record.createdAt ? new Date(record.createdAt).toLocaleString('vi-VN') : '—' },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl animate-scaleUp overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Chi tiết bản ghi</h3>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{record._id}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-xl transition">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="px-6 py-4 grid grid-cols-2 gap-x-6 gap-y-3 max-h-[70vh] overflow-y-auto">
          {fields.map((f, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">{f.label}</span>
              <span className="text-sm font-semibold text-gray-800 mt-0.5">{f.value}</span>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-semibold text-gray-700 transition">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
const AIModelManagement = () => {
  // View: null = dashboard, 'training' = quản lý dữ liệu huấn luyện
  const [currentView, setCurrentView] = useState(null);

  // --- Training Data State ---
  const [records, setRecords]     = useState([]);
  const [stats, setStats]         = useState({ totalAll: 0, totalTrained: 0, totalUntrained: 0 });
  const [brandStats, setBrandStats] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading]     = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailRecord, setDetailRecord] = useState(null);

  // Filters
  const [filterBrand, setFilterBrand]     = useState('');
  const [filterYear, setFilterYear]       = useState('');
  const [filterTrained, setFilterTrained] = useState('');
  const [currentPage, setCurrentPage]     = useState(1);

  /* ── Fetch records ── */
  const fetchRecords = useCallback(async (page = 1) => {
    setLoading(true);
    setSelectedIds([]);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (filterBrand)   params.append('brand', filterBrand);
      if (filterYear)    params.append('year', filterYear);
      if (filterTrained !== '') params.append('isTrained', filterTrained);

      const res = await api.get(`/ai-training?${params}`);
      setRecords(res.data.records);
      setPagination(res.data.pagination);
      setStats(res.data.stats);
    } catch (err) {
      toast.error('Lỗi tải dữ liệu: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  }, [filterBrand, filterYear, filterTrained]);

  const fetchBrandStats = useCallback(async () => {
    try {
      const res = await api.get('/ai-training/stats');
      setBrandStats(res.data.byBrand || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    if (currentView === 'training') {
      fetchRecords(currentPage);
      fetchBrandStats();
    }
  }, [currentView, currentPage, fetchRecords, fetchBrandStats]);

  /* ── Actions ── */
  const handleMarkTrained = async (id) => {
    try {
      await api.patch(`/ai-training/${id}/mark-trained`);
      toast.success('Đã gắn nhãn "Đã huấn luyện" thành công');
      fetchRecords(currentPage);
      fetchBrandStats();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleUnmarkTrained = async (id) => {
    try {
      await api.patch(`/ai-training/${id}/unmark-trained`);
      toast.success('Đã bỏ nhãn huấn luyện');
      fetchRecords(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa bản ghi "${label}" khỏi tập dữ liệu huấn luyện?\nHành động này không thể hoàn tác.`)) return;
    try {
      await api.delete(`/ai-training/${id}`);
      toast.success('Đã xóa bản ghi thành công');
      fetchRecords(currentPage);
      fetchBrandStats();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Bạn sắp xóa ${selectedIds.length} bản ghi. Hành động này không thể hoàn tác!`)) return;
    try {
      await api.delete('/ai-training/bulk', { data: { ids: selectedIds } });
      toast.success(`Đã xóa ${selectedIds.length} bản ghi`);
      setSelectedIds([]);
      fetchRecords(currentPage);
      fetchBrandStats();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const toggleSelectId = (id) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleSelectAll = () =>
    setSelectedIds(prev => prev.length === records.length ? [] : records.map(r => r._id));

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRecords(1);
  };

  /* ─────────────────────────────
     VIEW: Training Data Manager
  ───────────────────────────── */
  if (currentView === 'training') {
    return (
      <div className="animate-fadeIn">
        <Toaster position="top-right" />
        <DetailModal record={detailRecord} onClose={() => setDetailRecord(null)} />

        {/* Header */}
        <button
          onClick={() => setCurrentView(null)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition"
        >
          <ArrowLeft size={18} /> Quay lại Quản trị AI
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Database className="text-indigo-600" /> Dữ liệu huấn luyện AI
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Xem, lọc, kiểm duyệt và quản lý tập dữ liệu dùng để huấn luyện mô hình định giá.
            </p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Tổng bản ghi', value: stats.totalAll, color: 'bg-indigo-50 text-indigo-700', icon: <Database size={20}/> },
            { label: 'Đã huấn luyện', value: stats.totalTrained, color: 'bg-green-50 text-green-700', icon: <CheckCircle size={20}/> },
            { label: 'Chờ huấn luyện', value: stats.totalUntrained, color: 'bg-yellow-50 text-yellow-700', icon: <Circle size={20}/> },
          ].map((s, i) => (
            <div key={i} className={`rounded-2xl p-4 flex items-center gap-4 ${s.color} border border-white`}>
              {s.icon}
              <div>
                <p className="text-xs font-semibold opacity-70">{s.label}</p>
                <p className="text-2xl font-bold">{s.value.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Brand stats mini */}
        {brandStats.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <BarChart2 size={14}/> Phân bố theo hãng xe (Top 10)
            </p>
            <div className="flex flex-wrap gap-2">
              {brandStats.map(b => (
                <button
                  key={b._id}
                  onClick={() => { setFilterBrand(b._id); setCurrentPage(1); fetchRecords(1); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 rounded-xl text-xs font-semibold text-gray-700 hover:text-indigo-700 transition"
                >
                  <span>{b._id}</span>
                  <span className="bg-white border border-gray-200 rounded-full px-1.5 text-[10px]">{b.count}</span>
                  <span className="text-green-600 text-[10px]">✓{b.trained}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter bar */}
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3 mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={15}/>
            <input
              type="text"
              placeholder="Hãng xe (VD: Toyota)"
              value={filterBrand}
              onChange={e => setFilterBrand(e.target.value)}
              className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-44"
            />
          </div>
          <input
            type="number"
            placeholder="Năm SX"
            value={filterYear}
            onChange={e => setFilterYear(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-28"
          />
          <select
            value={filterTrained}
            onChange={e => setFilterTrained(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="false">Chờ huấn luyện</option>
            <option value="true">Đã huấn luyện</option>
          </select>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
          >
            <Filter size={14}/> Lọc
          </button>
          <button
            type="button"
            onClick={() => { setFilterBrand(''); setFilterYear(''); setFilterTrained(''); setCurrentPage(1); setTimeout(() => fetchRecords(1), 0); }}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-sm font-semibold transition"
          >
            Xóa lọc
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition"
            >
              <Trash2 size={14}/> Xóa {selectedIds.length} đã chọn
            </button>
          )}
        </form>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <RefreshCw className="animate-spin text-indigo-500" size={32}/>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="px-4 py-3 w-8">
                      <input
                        type="checkbox"
                        checked={records.length > 0 && selectedIds.length === records.length}
                        onChange={toggleSelectAll}
                        className="accent-indigo-600 w-4 h-4"
                      />
                    </th>
                    <th className="px-4 py-3">Xe</th>
                    <th className="px-4 py-3">Năm / Km</th>
                    <th className="px-4 py-3">Tình trạng</th>
                    <th className="px-4 py-3">Tai nạn</th>
                    <th className="px-4 py-3">Giá thực tế</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {records.length > 0 ? records.map(r => (
                    <tr
                      key={r._id}
                      className={`hover:bg-indigo-50/30 transition cursor-pointer ${selectedIds.includes(r._id) ? 'bg-indigo-50/40' : ''}`}
                      onClick={() => setDetailRecord(r)}
                    >
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(r._id)}
                          onChange={() => toggleSelectId(r._id)}
                          className="accent-indigo-600 w-4 h-4"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-gray-800">{r.brand}</span>
                        <span className="text-gray-500 ml-1">{r.model}</span>
                        {r.version && <span className="text-gray-400 text-xs ml-1">({r.version})</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <span className="font-semibold">{r.year}</span>
                        <span className="text-gray-400 text-xs ml-1">/ {(r.km || r.mileage || 0).toLocaleString()} km</span>
                      </td>
                      <td className="px-4 py-3">{conditionBadge(r.condition)}</td>
                      <td className="px-4 py-3">{accidentBadge(r.accidentFlood)}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-700 text-xs">
                        {(r.actualPrice || 0).toLocaleString()} ₫
                      </td>
                      <td className="px-4 py-3">
                        {r.isTrained
                          ? <span className="flex items-center gap-1 text-green-600 text-xs font-bold"><CheckCircle size={13}/> Đã HL</span>
                          : <span className="flex items-center gap-1 text-yellow-600 text-xs font-bold"><Circle size={13}/> Chờ HL</span>
                        }
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-1">
                          {r.isTrained ? (
                            <button
                              title="Bỏ nhãn đã huấn luyện"
                              onClick={() => handleUnmarkTrained(r._id)}
                              className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-600 transition"
                            >
                              <Circle size={15}/>
                            </button>
                          ) : (
                            <button
                              title="Gắn nhãn đã huấn luyện"
                              onClick={() => handleMarkTrained(r._id)}
                              className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition"
                            >
                              <Tag size={15}/>
                            </button>
                          )}
                          <button
                            title="Xóa bản ghi"
                            onClick={() => handleDelete(r._id, `${r.brand} ${r.model} ${r.year}`)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition"
                          >
                            <Trash2 size={15}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="8" className="text-center py-16 text-gray-400">
                        Không có dữ liệu huấn luyện nào thỏa mãn điều kiện lọc.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/60">
                <span className="text-xs text-gray-500">
                  Hiển thị {records.length} / {pagination.total} bản ghi
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => { setCurrentPage(p => p - 1); }}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <ChevronLeft size={16}/>
                  </button>
                  <span className="text-sm font-semibold text-gray-700">
                    {currentPage} / {pagination.totalPages}
                  </span>
                  <button
                    disabled={currentPage >= pagination.totalPages}
                    onClick={() => { setCurrentPage(p => p + 1); }}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <ChevronRight size={16}/>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  /* ─────────────────────────────
     VIEW: AI Dashboard (2 Cards)
  ───────────────────────────── */
  return (
    <div>
      <Toaster position="top-right" />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Brain className="text-indigo-600" size={26}/> Quản trị mô hình AI
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Quản lý tập dữ liệu huấn luyện và cập nhật tham số mô hình định giá AI.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1: Dữ liệu huấn luyện */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition group">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition">
              <Database size={24}/>
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Dữ liệu huấn luyện AI</h3>
              <p className="text-sm text-gray-500">Tập dữ liệu AITrainingData</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Xem, lọc và kiểm duyệt toàn bộ bản ghi dữ liệu xe đã thẩm định dùng để huấn luyện mô hình. Gắn nhãn hoặc xóa bỏ dữ liệu nhiễu.
          </p>
          <div className="bg-indigo-50/60 rounded-xl p-3 mb-5 flex items-center gap-2 text-xs text-indigo-700 font-medium">
            <CheckCircle size={14}/> Các trường: Brand, Year, KM, Condition, EngineCondition, AccidentFlood, ActualPrice, isTrained...
          </div>
          <button
            onClick={() => setCurrentView('training')}
            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full text-center"
          >
            Quản lý dữ liệu huấn luyện
          </button>
        </div>

        {/* Card 2: Cấu hình mô hình định giá */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition group">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-green-100 transition">
              <BarChart2 size={24}/>
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Cập nhật mô hình định giá</h3>
              <p className="text-sm text-gray-500">Pricing Profiles & AI Parameters</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Tinh chỉnh các tham số cốt lõi: hệ số giữ giá (retentionFactor), mức phạt km, bảng khấu hao lũy tiến theo nhóm hãng xe.
          </p>
          <div className="bg-green-50/60 rounded-xl p-3 mb-5 flex items-start gap-2 text-xs text-green-700 font-medium">
            <AlertTriangle size={14} className="shrink-0 mt-0.5"/>
            Thay đổi sẽ áp dụng ngay vào hàm <span className="font-mono bg-white border border-green-200 px-1 rounded">calculateDynamicPrice()</span> cho mọi yêu cầu định giá tiếp theo.
          </div>
          <a
            href="#pricing-profiles"
            onClick={e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('admin:openPricingProfiles')); }}
            className="block text-center text-green-600 bg-green-50 hover:bg-green-100 px-4 py-2.5 rounded-xl text-sm font-semibold transition w-full cursor-not-allowed opacity-60"
          >
            → Xem tại mục "Dữ liệu hệ thống → Bảng giá tham chiếu"
          </a>
        </div>
      </div>

      {/* Info box */}
      <div className="mt-6 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-5 flex gap-4">
        <Brain className="text-indigo-500 shrink-0 mt-0.5" size={22}/>
        <div>
          <p className="font-bold text-gray-800 text-sm mb-1">Về mô hình định giá AI</p>
          <p className="text-xs text-gray-600 leading-relaxed">
            Hệ thống sử dụng mô hình <strong>Rule-based Dynamic Pricing</strong> kết hợp dữ liệu thị trường. 
            Công thức: <span className="font-mono bg-white border border-indigo-100 px-1.5 py-0.5 rounded text-indigo-700 text-[11px]">
              finalPrice = priceNew × depreciationRate × retentionFactor × marketDemand − kmPenalty
            </span>.
            Dữ liệu trong <strong>AITrainingData</strong> là nền tảng để phân tích, đánh giá và cải tiến mô hình trong tương lai.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIModelManagement;
