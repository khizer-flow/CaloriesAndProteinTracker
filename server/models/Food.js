const mongoose = require('mongoose');

const FoodSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },            // 'YYYY-MM-DD' (client local)
  name: { type: String, required: true },            // e.g., "chicken breast"
  amount: { type: Number, required: true },          // amount in unit
  unit: { type: String, enum: ['g','ml','unit'], required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  cost: { type: Number, default: 0 },                // PKR
  source: { type: String, default: 'local' },        // 'local' | 'api'
}, { timestamps: true });

module.exports = mongoose.model('Food', FoodSchema);
