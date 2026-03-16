const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:         { type: DataTypes.STRING, allowNull: false },
  email:        { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  phone:        { type: DataTypes.STRING, allowNull: true },
  password:     { type: DataTypes.STRING, allowNull: true },
  isVerified:   { type: DataTypes.BOOLEAN, defaultValue: false },
  authProvider: { type: DataTypes.ENUM('local', 'google', 'apple', 'facebook'), defaultValue: 'local' },
  googleId:     { type: DataTypes.STRING, allowNull: true },
  appleId:      { type: DataTypes.STRING, allowNull: true },
  facebookId:   { type: DataTypes.STRING, allowNull: true },
  rememberToken:{ type: DataTypes.STRING, allowNull: true },
  otp:          { type: DataTypes.STRING, allowNull: true },
  otpExpiry:    { type: DataTypes.DATE,   allowNull: true },
  resetToken:   { type: DataTypes.STRING, allowNull: true },
  resetExpiry:  { type: DataTypes.DATE,   allowNull: true },
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) user.password = await bcrypt.hash(user.password, 12);
    },
    beforeUpdate: async (user) => {
      if (user.changed('password') && user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },
  },
});

User.prototype.comparePassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = { User };