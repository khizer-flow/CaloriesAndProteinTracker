const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // 'YYYY-MM-DD'
  activity: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Exercise', ExerciseSchema);
