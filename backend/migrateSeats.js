const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car_valuation';

// Danh sách các mẫu xe 7 chỗ phổ biến
const seatsMap = {
    'fortuner': 7,
    'everest': 7,
    'santa fe': 7,
    'innova': 7,
    'xpander': 7,
    'cr-v': 7,
    'sorento': 7,
    'carnival': 7,
    'sedona': 7,
    'cx-8': 7,
    'outlander': 7,
    'pajero': 7,
    'land cruiser': 7,
    'prado': 7,
    'mu-x': 7,
    'terra': 7,
    'trailblazer': 7,
    'cx-9': 7,
    'palisade': 7,
    'explorer': 7,
    'everest': 7,
    'carens': 7,
    'veloz': 7,
    'avanza': 7,
    'ertiga': 7,
    'xl7': 7,
    'mux': 7
};

async function migrate() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Đã kết nối MongoDB');
        
        const CarListing = require('./models/CarListing');
        
        const cars = await CarListing.find({});
        let updated = 0;
        let sevenSeaters = 0;
        
        for (const car of cars) {
            let seats = 5; // Mặc định là 5 chỗ (Sedan, Hatchback, CUV 5 chỗ, Bán tải)
            const modelName = car.model.toLowerCase();
            
            for (const [key, val] of Object.entries(seatsMap)) {
                if (modelName.includes(key)) {
                    seats = val;
                    break;
                }
            }
            
            car.seats = seats;
            await car.save();
            updated++;
            if (seats === 7) sevenSeaters++;
        }
        
        console.log(`Đã cập nhật thành công ${updated} xe (trong đó có ${sevenSeaters} xe 7 chỗ).`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

migrate();
