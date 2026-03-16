const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Hotel = sequelize.define('Hotel', {
  id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:        { type: DataTypes.STRING, allowNull: false },
  location:    { type: DataTypes.STRING, allowNull: false },
  city:        { type: DataTypes.STRING, allowNull: false },
  price:       { type: DataTypes.FLOAT, allowNull: false },
  rating:      { type: DataTypes.FLOAT, defaultValue: 0.0 },
  image:       { type: DataTypes.STRING, allowNull: true },
  category:    { type: DataTypes.ENUM('Villas', 'Hotels', 'Apartments'), defaultValue: 'Hotels' },
  description: { type: DataTypes.TEXT, allowNull: true },
  beds:        { type: DataTypes.INTEGER, defaultValue: 1 },
  baths:       { type: DataTypes.INTEGER, defaultValue: 1 },
  isPopular:   { type: DataTypes.BOOLEAN, defaultValue: false },
  isBestToday: { type: DataTypes.BOOLEAN, defaultValue: false },
  originalPrice: { type: DataTypes.FLOAT, allowNull: true },
}, {
  tableName: 'hotels',
  timestamps: true,
});

module.exports = { Hotel };
