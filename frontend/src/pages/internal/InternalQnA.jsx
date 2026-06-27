import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageCircle, Search, Reply, ExternalLink, ShieldCheck, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

const InternalQnA = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyTexts, setReplyTexts] = useState({});

  useEffect(() => {
    loadQuestions();
    const interval = setInterval(loadQuestions, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, []);

  const loadQuestions = async () => {
    try {
      const { data } = await api.get('/car-questions/internal');
      setQuestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReplyChange = (id, text) => {
    setReplyTexts(prev => ({ ...prev, [id]: text }));
  };

  const handleReplySubmit = async (questionId) => {
    const text = replyTexts[questionId];
    if (!text || !text.trim()) return;

    try {
      const { data } = await api.post(`/car-questions/${questionId}/reply`, { text });
      setQuestions(prev => prev.map(q => q._id === questionId ? data : q));
      setReplyTexts(prev => ({ ...prev, [questionId]: '' }));
      toast.success('Đã gửi phản hồi');
    } catch (err) {
      toast.error('Lỗi khi gửi phản hồi');
    }
  };

  if (loading) return <div className="p-10 text-center font-bold text-gray-500">Đang tải câu hỏi...</div>;

  return (
    <div className="bg-[#f3f7f9] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-[#0096ff] rounded-2xl flex items-center justify-center text-white shadow-lg">
            <MessageCircle size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-800">Quản lý Hỏi đáp</h1>
            <p className="text-sm text-gray-500 font-medium mt-1">Trả lời thắc mắc của khách hàng về xe đang bán</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          {questions.length === 0 ? (
             <div className="text-center py-10 text-gray-500 font-medium">Chưa có câu hỏi nào từ khách hàng.</div>
          ) : (
            <div className="space-y-6">
              {questions.map(q => (
                <div key={q._id} className="border border-gray-200 rounded-2xl p-5 hover:border-blue-200 transition">
                   <div className="flex flex-col md:flex-row gap-6">
                     
                     {/* Cột trái: Thông tin xe */}
                     <div className="md:w-1/3 bg-gray-50 rounded-xl p-4 flex gap-4 items-center">
                        {q.carId ? (
                          <>
                            <img src={q.carId.image || q.carId.images?.[0]} alt="car" className="w-20 h-20 object-cover rounded-lg shadow-sm" />
                            <div>
                              <div className="font-bold text-gray-800 line-clamp-1">{q.carId.brand} {q.carId.model} {q.carId.year}</div>
                              <div className="text-[#0096ff] font-black text-sm mt-1">{q.carId.price?.toLocaleString()} đ</div>
                              <Link to={`/buy-car/${q.carId._id}`} target="_blank" className="text-xs text-gray-500 hover:text-blue-500 font-medium flex items-center gap-1 mt-2">
                                Xem trang chi tiết <ExternalLink size={12}/>
                              </Link>
                            </div>
                          </>
                        ) : (
                          <div className="text-red-500 text-sm font-bold">Xe đã bị xóa khỏi hệ thống</div>
                        )}
                     </div>

                     {/* Cột phải: Khung chat */}
                     <div className="md:w-2/3 flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                           <div className="font-bold text-gray-800 flex items-center gap-2">
                             {q.authorName} 
                             <span className="text-xs text-gray-400 font-normal">{new Date(q.createdAt).toLocaleString('vi-VN')}</span>
                           </div>
                           {q.status === 'unanswered' ? (
                             <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><Clock size={12}/> Chờ trả lời</span>
                           ) : (
                             <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Đã trả lời</span>
                           )}
                        </div>
                        
                        <div className="text-gray-700 bg-gray-50 p-4 rounded-xl text-sm mb-4">
                          {q.text}
                        </div>

                        {/* Các câu trả lời */}
                        {q.replies && q.replies.length > 0 && (
                          <div className="space-y-3 mb-4 pl-4 border-l-2 border-blue-200">
                             {q.replies.map(reply => (
                               <div key={reply._id} className="bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold bg-[#0096ff] text-white px-2 py-0.5 rounded-full flex items-center gap-1"><ShieldCheck size={12}/> Quản trị viên</span>
                                      <span className="text-sm font-black text-gray-800">{reply.authorName}</span>
                                    </div>
                                    <span className="text-xs text-gray-400">{new Date(reply.createdAt).toLocaleString('vi-VN')}</span>
                                  </div>
                                  <div className="text-sm text-gray-700 mt-1">{reply.text}</div>
                               </div>
                             ))}
                          </div>
                        )}

                        {/* Ô nhập trả lời */}
                        <div className="mt-auto flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Nhập câu trả lời của bạn..." 
                            className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm focus:border-[#0096ff] outline-none"
                            value={replyTexts[q._id] || ''}
                            onChange={(e) => handleReplyChange(q._id, e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleReplySubmit(q._id)}
                          />
                          <button 
                            onClick={() => handleReplySubmit(q._id)}
                            className="bg-[#0096ff] hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition flex items-center gap-1"
                          >
                            <Reply size={16}/> Gửi
                          </button>
                        </div>
                     </div>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternalQnA;
