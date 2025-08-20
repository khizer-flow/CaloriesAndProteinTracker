require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const User = require('./models/User');
const Food = require('./models/Food');
const Exercise = require('./models/Exercise');
const auth = require('./middleware/auth');
const { computeNutrition } = require('./utils/nutrition');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => { console.error('Mongo error', err); process.exit(1); });

// Helper: simple totals
function sumTotals(rows) {
  return rows.reduce((acc, r) => {
    acc.calories += r.calories || 0;
    acc.protein  += r.protein  || 0;
    acc.cost     += r.cost     || 0;
    return acc;
  }, { calories: 0, protein: 0, cost: 0 });
}

/** Authentication Routes */
// Register
app.post('/api/auth/register', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, targetCalories, targetProtein } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Create user
    const user = new User({ 
      name, 
      email, 
      password,
      targetCalories: targetCalories || 2800,
      targetProtein: targetProtein || 125
    });
    await user.save();

    // Create token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetCalories: user.targetCalories,
        targetProtein: user.targetProtein
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetCalories: user.targetCalories,
        targetProtein: user.targetProtein
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user
app.get('/api/auth/me', auth, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      targetCalories: req.user.targetCalories,
      targetProtein: req.user.targetProtein
    }
  });
});

/** Foods */
// Add a food (server computes calories/protein/cost OR accepts custom values)
app.post('/api/foods', auth, async (req, res) => {
  try {
    const { date, name, amount, unit, customCalories, customProtein, customCost } = req.body;
    if (!date || !name || !amount || !unit) return res.status(400).json({ error: 'Missing fields' });

    let calories, protein, cost, source;

    // Check if user provided custom values
    if (customCalories !== undefined && customProtein !== undefined) {
      // User provided custom nutrition values
      calories = Number(customCalories) || 0;
      protein = Number(customProtein) || 0;
      cost = Number(customCost) || 0;
      source = 'custom';
    } else {
      // Use automatic calculation
      const comp = await computeNutrition({ name, amount, unit });
      if (!comp) {
        return res.status(422).json({ 
          error: 'Could not find this food in our database. Please enter custom calories and protein values, or try a different food name.'
        });
      }
      calories = comp.calories;
      protein = comp.protein;
      cost = comp.cost;
      source = comp.source;
    }

    const doc = await Food.create({
      user: req.user._id,
      date, name, amount, unit,
      calories, protein, cost, source
    });
    
    // Return response with source information for frontend alerts
    res.json({ ...doc.toObject(), isCustom: source === 'custom' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// List foods by date
app.get('/api/foods', auth, async (req, res) => {
  try {
    const { date } = req.query;
    const q = { user: req.user._id };
    if (date) q.date = date;
    const rows = await Food.find(q).sort({ createdAt: -1 });
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a food
app.delete('/api/foods/:id', auth, async (req, res) => {
  try {
    const food = await Food.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!food) {
      return res.status(404).json({ error: 'Food not found' });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Totals
app.get('/api/foods/totals', auth, async (req, res) => {
  try {
    const { date } = req.query;
    const rows = await Food.find({ user: req.user._id, date });
    res.json(sumTotals(rows));
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

/** Exercises */
// Upsert activity for date
app.put('/api/exercises', auth, async (req, res) => {
  try {
    const { date, activity } = req.body;
    if (!date) return res.status(400).json({ error: 'Missing date' });
    const doc = await Exercise.findOneAndUpdate(
      { user: req.user._id, date }, 
      { user: req.user._id, date, activity }, 
      { new: true, upsert: true }
    );
    res.json(doc);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get week (array of docs for [start,end])
app.get('/api/exercises', auth, async (req, res) => {
  try {
    const { start, end } = req.query; // 'YYYY-MM-DD'
    if (!start || !end) return res.status(400).json({ error: 'Missing start/end' });
    const rows = await Exercise.find({ 
      user: req.user._id, 
      date: { $gte: start, $lte: end } 
    }).sort({ date: 1 });
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
