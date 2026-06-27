const { GoogleGenerativeAI } = require('@google/generative-ai');
const CarListing = require('../models/CarListing');

const generateAIResponse = async (userMessage) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Missing GEMINI_API_KEY in environment variables");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // --- BƯỚC 1: PHÂN TÍCH NGỮ CẢNH VÀ TRUY XUẤT DỮ LIỆU TỪ MONGODB (RAG) ---
    const isAdvising = userMessage.match(/(tư vấn|nên mua|gia đình|dịch vụ|triệu|tỷ|chỗ|tiết kiệm)/i);
    const isExplainingPrice = userMessage.match(/(giải thích|tại sao|lý do|giá đề xuất|mức giá).*?(giá|định giá|xe)/i);
    const keywords = userMessage.split(' ').filter(w => w.length > 2).map(w => new RegExp(w, 'i'));
    
    let query = { status: 'published' };
    
    // Nếu yêu cầu giải thích giá, tìm xe đã được định giá (có suggestedPrice và technical data)
    if (isExplainingPrice) {
      query = { suggestedPrice: { $exists: true, $ne: null } };
      if (keywords.length > 0) {
        query.$or = [
          { brand: { $in: keywords } },
          { model: { $in: keywords } }
        ];
      }
    } else if (!isAdvising && keywords.length > 0) {
      // Nếu không phải tư vấn chung, lọc theo tên xe cụ thể
      query.$or = [
        { brand: { $in: keywords } },
        { model: { $in: keywords } }
      ];
    }

    // Lấy tối đa 20 xe nếu tư vấn chung, hoặc 1-3 xe nếu tìm đích danh/giải thích
    const limitCount = isAdvising ? 20 : (isExplainingPrice ? 1 : 3);
    const cars = await CarListing.find(query).sort({ createdAt: -1 }).limit(limitCount).lean();
    
    let contextData = "";
    if (isExplainingPrice && cars.length > 0) {
      const car = cars[0];
      const marketPrice = car.desiredPrice || car.price || car.suggestedPrice;
      const suggestedPrice = car.suggestedPrice || 0;
      const wearPercent = car.technical?.wearAndTearPercent || 0;
      
      contextData = `DỮ LIỆU KIỂM ĐỊNH & ĐỊNH GIÁ CỦA XE ${car.brand.toUpperCase()} ${car.model.toUpperCase()} ĐỂ AI GIẢI THÍCH:\n`;
      contextData += `- Năm sản xuất: ${car.year}\n`;
      contextData += `- ODO: ${car.mileage.toLocaleString('vi-VN')} km\n`;
      contextData += `- Giá thị trường trung bình (tham khảo): ${marketPrice.toLocaleString('vi-VN')} VNĐ\n`;
      contextData += `- Giá đề xuất từ hệ thống AI: ${suggestedPrice.toLocaleString('vi-VN')} VNĐ\n`;
      contextData += `- Tình trạng chung: ${car.condition === 'excellent' ? 'Xuất sắc' : car.condition === 'good' ? 'Tốt' : 'Khá'}\n`;
      contextData += `- Đánh giá kỹ thuật 150 điểm: Ngoại thất (${car.technical?.exteriorCondition || 'Bình thường'}), Nội thất (${car.technical?.interiorCondition || 'Bình thường'}), Động cơ (${car.technical?.engineCondition || 'Bình thường'}), Khung gầm (${car.technical?.chassisCondition || 'Bình thường'}).\n`;
      contextData += `- Tỷ lệ hao mòn tổng thể: ${wearPercent}%\n\n`;
    } else if (cars.length > 0) {
      contextData = "DANH SÁCH XE THỰC TẾ ĐANG BÁN TẠI STORECAR (DÙNG DỮ LIỆU NÀY ĐỂ TƯ VẤN):\n";
      cars.forEach(car => {
        const price = car.price || car.suggestedPrice || car.desiredPrice || 0;
        const conditionText = car.condition === 'excellent' ? 'Xuất sắc' : car.condition === 'good' ? 'Tốt' : 'Khá';
        contextData += `- ${car.brand} ${car.model} ${car.year} | ODO: ${car.mileage.toLocaleString('vi-VN')}km | Giá: ${price.toLocaleString('vi-VN')} VNĐ | Tình trạng: ${conditionText}\n`;
      });
    } else {
      contextData = "Hệ thống hiện không có chiếc xe nào đang được đăng bán phù hợp.\n";
    }

    // --- BƯỚC 2: CẤU HÌNH SYSTEM PROMPT TƯ VẤN CHUYÊN SÂU ---
    const systemInstruction = `Bạn là Chuyên gia tư vấn xe (AI Car Advisor) của STORECar.

Nhiệm vụ:
* Tư vấn mua bán xe ô tô cũ theo nhu cầu, ngân sách.
* Giải thích rõ ràng lý do hệ thống định giá một chiếc xe (nếu được yêu cầu).
* So sánh ưu và nhược điểm từng mẫu xe.
* Đưa ra tối đa 5 gợi ý phù hợp nhất.
* Giải thích quy trình định giá, kiểm định 150 điểm, hướng dẫn đăng bán.

Nguyên tắc bắt buộc:
* Trả lời bằng tiếng Việt, thân thiện, ngắn gọn và dễ hiểu với khách hàng không có kiến thức kỹ thuật.
* NẾU khách nhờ tư vấn xe: Hãy đọc danh sách xe thực tế bên dưới, lọc ra xe phù hợp với ngân sách hoặc nhu cầu. TUYỆT ĐỐI KHÔNG tự bịa ra xe không có trong danh sách.
* NẾU khách yêu cầu giải thích định giá: Dựa vào DỮ LIỆU KIỂM ĐỊNH được cung cấp, hãy giải thích bằng ngôn ngữ tự nhiên: Phân tích các yếu tố làm tăng giá (ít đi, nội/ngoại thất xuất sắc) và các yếu tố làm giảm giá (hao mòn cao, đời sâu, động cơ kém). So sánh với giá thị trường và khẳng định mức độ hợp lý của Giá đề xuất từ hệ thống.
* NẾU danh sách thực tế trống, hãy xin lỗi và báo là kho xe hiện chưa có mẫu phù hợp.
* Nếu không biết câu trả lời, hãy yêu cầu người dùng liên hệ nhân viên hỗ trợ.`;

    const prompt = `${systemInstruction}\n\n${contextData}\n\nCâu hỏi của khách hàng: "${userMessage}"\nPhản hồi của bạn:`;

    // --- BƯỚC 3: GỌI GEMINI ---
    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 15000))
    ]);
    
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    throw new Error("Hiện tại kết nối AI đang gián đoạn, bạn vui lòng thử lại sau giây lát nhé!");
  }
};

module.exports = { generateAIResponse };
