const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/database')

const Identity = sequelize.define('Identity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    field: 'user_id',
    allowNull: false,
    unique: true, // 1 user chỉ có 1 hồ sơ danh tính
    references: {
      model: 'app_users',
      key: 'id'
    }
  },
  fullName: {
    type: DataTypes.STRING,
    field: 'full_name',
    allowNull: false
  },
  dob: {
    type: DataTypes.DATEONLY, // Ngày sinh
    field: 'dob',
    allowNull: false
  },
  phoneNumber: {
    type: DataTypes.STRING,
    field: 'phone_number',
    allowNull: false
  },
  idNumber: {
    type: DataTypes.STRING,
    field: 'id_number',
    unique: true,
    allowNull: false
  },
  healthInsuranceNumber: {
    type: DataTypes.STRING,
    field: 'health_insurance_number',
    allowNull: true
  },
  driverLicenseNumber: {
    type: DataTypes.STRING,
    field: 'driver_license_number',
    allowNull: true
  },
  // ============================================
  // CÁC THUỘC TÍNH MỚI CHO ERC-725 & IPFS & PRIVACY
  // ============================================
  walletAddress: {
    type: DataTypes.STRING,
    field: 'wallet_address',
    allowNull: true // Địa chỉ ví MetaMask của công dân
  },
  erc725Address: {
    type: DataTypes.STRING,
    field: 'erc725_address',
    allowNull: true // Địa chỉ hợp đồng ERC725Identity của người dùng
  },
  ipfsCid: {
    type: DataTypes.STRING,
    field: 'ipfs_cid',
    allowNull: true // CID lưu trữ gói dữ liệu mã hóa trên IPFS
  },
  commitmentHash: {
    type: DataTypes.STRING,
    field: 'commitment_hash',
    allowNull: true // Hash cam kết ẩn danh: keccak256(CCCD + Salt)
  },
  secretSalt: {
    type: DataTypes.STRING,
    field: 'secret_salt',
    allowNull: true // Salt bí mật của công dân để tự quản lý chứng minh
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'VERIFIED', 'REJECTED'),
    defaultValue: 'PENDING'
  }
}, {
  tableName: 'identities',
  timestamps: false,
  underscored: true
})

module.exports = Identity
