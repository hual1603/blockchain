const { sequelize } = require('../config/database')
const User = require('./User')
const Identity = require('./Identity')

// Quan hệ 1 - 1 giữa User (id) và Identity (user_id)
User.hasOne(Identity, { foreignKey: 'user_id', as: 'identity' })
Identity.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

module.exports = { sequelize, User, Identity }
