// services/student.js
const StudentModel = require('../models/student');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'supersecretkey';

async function generateReferralCode(base) {
  let clean = base.replace(/\s+/g, '').toUpperCase();
  if (clean.length < 4) clean = clean.padEnd(4, 'X'); // ensure min length

  let referral_code = `Crackr.ai${clean}`;
  let note = '';

  while (await StudentModel.checkReferralExists(referral_code)) {
    const random = Math.floor(100 + Math.random() * 900);
    referral_code = `Crackr.ai${clean}${random}`;
    note = 'Your requested code was taken, so we generated a unique one.';
  }
  return { referral_code, note };
}

const StudentService = {
  async createReferralCode(customCode, referred_by = null) {
    if (referred_by) {
      const exists = await StudentModel.checkReferralExists(referred_by);
      if (!exists) throw new Error('Invalid referral code');
    }

    const { referral_code, note } = await generateReferralCode(customCode);
    const student_id = await StudentModel.createReferral(referral_code, referred_by || null);
    return { student_id, referral_code, note };
  },

  async completeSignup(referral_code, details) {
    const exists = await StudentModel.checkReferralExists(referral_code);
    if (!exists) throw new Error('Invalid referral code');

    const updated = await StudentModel.updateDetails(referral_code, details);
    if (!updated) throw new Error('Failed to update signup details');

    return { message: 'Signup completed successfully' };
  },

  // 🔥 Direct signup without referral also works
async signup(details, customCode = null, referred_by = null) {
  if (referred_by) {
    const exists = await StudentModel.checkReferralExists(referred_by);
    if (!exists) throw new Error('Invalid referral code');
  }

  const base = customCode || details.first_name || 'USER';
  const { referral_code, note } = await generateReferralCode(base);

  const student_id = await StudentModel.createStudent(details, referral_code, referred_by);
  const profile = await StudentModel.getById(student_id);

  // 🔥 create JWT token
  const token = jwt.sign(
    { student_id: student_id, email: profile.email },
    SECRET,
    { expiresIn: '7d' }
  );

  return { student_id, referral_code, note, profile, token };
}
};

module.exports = StudentService;
