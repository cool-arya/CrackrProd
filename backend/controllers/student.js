// controllers/student.js
const StudentService = require('../services/student');

const StudentController = {
  async createReferral(req, res) {
    try {
      const { customCode, referred_by } = req.body;
      const result = await StudentService.createReferralCode(customCode, referred_by || null);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  async completeSignup(req, res) {
    try {
      const { referral_code } = req.params;
      const details = req.body;
      const result = await StudentService.completeSignup(referral_code, details);
      res.json(result);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  // 🔥 Direct signup
 async signup(req, res) {
  try {
    const { customCode, referred_by, ...details } = req.body;
    const result = await StudentService.signup(details, customCode, referred_by);
    res.status(201).json(result); // result includes token now
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
};

module.exports = StudentController;
