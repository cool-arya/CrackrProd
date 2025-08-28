// models/student.js
const pool = require('../config/db');

const StudentModel = {
  // Create blank student with referral only
  async createReferral(referral_code, referred_by = null) {
    const [result] = await pool.query(
      `INSERT INTO student_master (referral_code, referred_by) VALUES (?, ?)`,
      [referral_code, referred_by]
    );
    return result.insertId;
  },

  // Create full student record
  async createStudent(details, referral_code, referred_by = null) {
    const {
      first_name,
      last_name,
      phone,
      gender,
      email,
      caste,
      desired_rank,
      desired_college,
      city,
      target_jee_mains_year
    } = details;

    const [result] = await pool.query(
      `INSERT INTO student_master
       (first_name, last_name, phone, gender, email, caste, desired_rank, desired_college, city, target_jee_mains_year, referral_code, referred_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [
        first_name,
        last_name,
        phone,
        gender,
        email,
        caste,
        desired_rank,
        desired_college,
        city,
        target_jee_mains_year,
        referral_code,
        referred_by
      ]
    );
    return result.insertId;
  },

  async checkReferralExists(referral_code) {
    const [rows] = await pool.query(
      `SELECT student_id FROM student_master WHERE referral_code = ?`,
      [referral_code]
    );
    return rows.length > 0;
  },

  async updateDetails(referral_code, details) {
    const {
      first_name,
      last_name,
      phone,
      gender,
      email,
      caste,
      desired_rank,
      desired_college,
      city,
      target_jee_mains_year
    } = details;

    const [result] = await pool.query(
      `UPDATE student_master SET 
        first_name=?, last_name=?, phone=?, gender=?, email=?, caste=?, 
        desired_rank=?, desired_college=?, city=?, target_jee_mains_year=?,
        updated_at=CURRENT_TIMESTAMP
       WHERE referral_code=?`,
      [
        first_name,
        last_name,
        phone,
        gender,
        email,
        caste,
        desired_rank,
        desired_college,
        city,
        target_jee_mains_year,
        referral_code
      ]
    );
    return result.affectedRows > 0;
  },

  async getById(student_id) {
    const [rows] = await pool.query(
      `SELECT * FROM student_master WHERE student_id=? LIMIT 1`,
      [student_id]
    );
    return rows[0] || null;
  }
};

module.exports = StudentModel;
