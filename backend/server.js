
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'your-secret-key-change-in-production';
const MONGODB_URI = 'mongodb://localhost:27017/reminderapp';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));


const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  theme: { type: String, default: 'light' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);


const reminderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  dateTime: { type: Date, required: true },
  category: { type: String, default: 'General' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['pending', 'completed', 'missed'], default: 'pending' },
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const Reminder = mongoose.model('Reminder', reminderSchema);


const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};


const handleSignup = async (req, res) => {
  try {
    const { name, email, password } = req.body;


    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        theme: user.theme
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};


app.post('/api/auth/signup', handleSignup);


app.post('/api/auth/register', handleSignup);


app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;


    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }


    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

 
    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        theme: user.theme
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});


app.get('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

app.put('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const { name, theme } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, theme },
      { new: true }
    ).select('-password');
    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});


app.get('/api/reminders', authenticateToken, async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user.userId })
      .sort({ dateTime: 1 });
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reminders', error: error.message });
  }
});


app.get('/api/reminders/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    res.json(reminder);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reminder', error: error.message });
  }
});

app.post('/api/reminders', authenticateToken, async (req, res) => {
  try {
    const { title, description, dateTime, category, priority } = req.body;
    
    const reminder = new Reminder({
      userId: req.user.userId,
      title,
      description,
      dateTime,
      category,
      priority
    });

    await reminder.save();
    res.status(201).json({ message: 'Reminder created', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Error creating reminder', error: error.message });
  }
});


app.put('/api/reminders/:id', authenticateToken, async (req, res) => {
  try {
    const { title, description, dateTime, category, priority, status } = req.body;
    
    const updateData = { title, description, dateTime, category, priority, status };
    
    if (status === 'completed' && req.body.status === 'completed') {
      updateData.completedAt = new Date();
    }

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      updateData,
      { new: true }
    );

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    res.json({ message: 'Reminder updated', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Error updating reminder', error: error.message });
  }
});


app.delete('/api/reminders/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    res.json({ message: 'Reminder deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting reminder', error: error.message });
  }
});


app.patch('/api/reminders/:id/complete', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status: 'completed', completedAt: new Date() },
      { new: true }
    );

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    res.json({ message: 'Reminder marked as completed', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Error completing reminder', error: error.message });
  }
});


app.get('/api/statistics', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const totalReminders = await Reminder.countDocuments({ userId });
    const completedReminders = await Reminder.countDocuments({ userId, status: 'completed' });
    const missedReminders = await Reminder.countDocuments({ userId, status: 'missed' });
    const pendingReminders = await Reminder.countDocuments({ userId, status: 'pending' });

   
    const categoryStats = await Reminder.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

 
    const priorityStats = await Reminder.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);


    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = await Reminder.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      total: totalReminders,
      completed: completedReminders,
      missed: missedReminders,
      pending: pendingReminders,
      completionRate: totalReminders > 0 ? ((completedReminders / totalReminders) * 100).toFixed(1) : 0,
      categoryStats,
      priorityStats,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});


app.get('/api/history', authenticateToken, async (req, res) => {
  try {
    const history = await Reminder.find({
      userId: req.user.userId,
      status: { $in: ['completed', 'missed'] }
    }).sort({ completedAt: -1, dateTime: -1 }).limit(100);

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history', error: error.message });
  }
});

app.post('/api/reminders/update-missed', authenticateToken, async (req, res) => {
  try {
    const now = new Date();
    const result = await Reminder.updateMany(
      {
        userId: req.user.userId,
        status: 'pending',
        dateTime: { $lt: now }
      },
      { status: 'missed' }
    );

    res.json({ message: 'Missed reminders updated', count: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ message: 'Error updating missed reminders', error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Backend is accessible at: http://0.0.0.0:${PORT}`);
});