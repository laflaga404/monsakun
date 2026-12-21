const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/user.repository");

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const generateToken = (user) => {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const registerStudent = async ({ name, email, password, grade_id, role, teacher_code } = {}) => {
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    throw createHttpError(400, "Nama, email, dan password wajib diisi");
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedName.length > 100 || normalizedEmail.length > 150) {
    throw createHttpError(400, "Nama atau email terlalu panjang");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw createHttpError(400, "Format email tidak valid");
  }

  if (password.length < 6) {
    throw createHttpError(400, "Password minimal 6 karakter");
  }

  // Guru jadi admin, jadi wajib punya kode guru yang disimpan di server
  const isTeacher = role === "teacher";
  if (isTeacher && (!process.env.TEACHER_CODE || teacher_code !== process.env.TEACHER_CODE)) {
    throw createHttpError(403, "Kode guru salah atau belum diatur");
  }

  const existingUser = await userRepository.findByEmail(normalizedEmail);
  if (existingUser) {
    throw createHttpError(409, "Email sudah terdaftar");
  }

  let validatedGradeId = null;
  if (!isTeacher && grade_id !== undefined && grade_id !== null && grade_id !== "") {
    const parsedGradeId = Number(grade_id);
    if (!Number.isInteger(parsedGradeId) || parsedGradeId <= 0) {
      throw createHttpError(400, "Kelas (grade_id) tidak valid");
    }

    const grade = await userRepository.findGradeById(parsedGradeId);
    if (!grade) {
      throw createHttpError(400, "Kelas (grade_id) tidak valid");
    }
    validatedGradeId = grade.id;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  let createdUser;

  try {
    createdUser = await userRepository.createUser({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      role: isTeacher ? "admin" : "student",
      gradeId: validatedGradeId,
    });
  } catch (error) {
    // The unique constraint remains the final guard against concurrent duplicates.
    if (error.code === "23505") {
      throw createHttpError(409, "Email sudah terdaftar");
    }
    throw error;
  }

  const userProfile = await userRepository.findById(createdUser.id);
  const token = generateToken(userProfile);
  return { token, user: userProfile };
};

const loginUser = async ({ email, password } = {}) => {
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw createHttpError(400, "Email dan password wajib diisi");
  }

  const user = await userRepository.findByEmail(email.trim().toLowerCase());
  if (!user) {
    throw createHttpError(401, "Email atau password salah");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw createHttpError(401, "Email atau password salah");
  }

  const token = generateToken(user);
  const { password_hash, ...safeUser } = user;
  return { token, user: safeUser };
};

const getCurrentUser = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw createHttpError(404, "Pengguna tidak ditemukan");
  }
  return user;
};

module.exports = {
  registerStudent,
  loginUser,
  getCurrentUser,
};
