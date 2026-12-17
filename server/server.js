require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');
const notesRoutes = require('./routes/notes');
const complaintsRoutes = require('./routes/complaints');
const noticesRoutes = require('./routes/notices');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/notices', noticesRoutes);


app.get('/', (req, res) => {
  res.send('Campus Helper API is running 🚀');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});