const express = require('express');
const router = express.Router();
const StudentController = require('../controllers/student');
const auth = require('../middleware/auth');

// Public routes
router.post('/create-referral', StudentController.createReferral);
router.put('/signup/:referral_code', StudentController.completeSignup);
router.post('/signup', StudentController.signup);

// Protected routes
router.get('/profile/:student_id', auth, async (req, res) => {
  const StudentModel = require('../models/student');
  try {
    const profile = await StudentModel.getById(req.params.student_id);
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
