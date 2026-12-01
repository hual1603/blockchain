const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET, JWT_EXPIRATION } = require("../config/jwt");

/* ============================================================
   🚀 TẠO ADMIN MẶC ĐỊNH (Được gọi sau khi sync DB xong)
===============================================================*/
const ensureDefaultAdmin = async () => {
  try {
    const admin = await User.findOne({ where: { username: "admin" } });
    if (!admin) {
      const hash = await bcrypt.hash("admin", 10);
      await User.create({
        username: "admin",
        email: "admin@local",
        passwordHash: hash,
        role: "admin"
      });
      console.log("✔ Admin created automatically → login: admin / admin");
    }
  } catch (err) {
    console.error("Error creating default admin:", err.message);
  }
};

exports.ensureDefaultAdmin = ensureDefaultAdmin;

/* ============================================================
   🔥 REGISTER USERS
===============================================================*/
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password || password.length < 6) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ username, email và password (tối thiểu 6 ký tự)." });
    }

    const existUser = await User.findOne({ where: { username } });
    if (existUser) return res.status(409).json({ message: "Tên đăng nhập đã tồn tại." });

    const existEmail = await User.findOne({ where: { email } });
    if (existEmail) return res.status(409).json({ message: "Email đã tồn tại." });

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      passwordHash: hash,
      role: "user"
    });

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    return res.status(201).json({
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Lỗi server khi đăng ký." });
  }
};

/* ============================================================
   🔥 LOGIN USERS
===============================================================*/
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Thiếu username hoặc password." });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu." });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu." });

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Lỗi server khi đăng nhập." });
  }
};
