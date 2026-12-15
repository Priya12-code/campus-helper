const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    subject: { type: String, required: true, trim: true },
    startTime: { type: String, required: true }, // example: "09:00"
    endTime: { type: String, required: true },   // example: "10:00"
    room: { type: String, default: '', trim: true },
    teacher: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);