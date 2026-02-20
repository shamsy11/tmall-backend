const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Plot = sequelize.define('Plot', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    plot_number: {
        type: DataTypes.STRING,
        allowNull: false
    },
    section: {
        type: DataTypes.STRING,
        comment: 'Block A, B, C etc.'
    },
    area_sqm: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    total_price: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('available', 'reserved', 'sold'),
        defaultValue: 'available'
    },
    location_description: {
        type: DataTypes.TEXT
    },
    // Foreign Key will be added in associations
}, {
    timestamps: true,
    tableName: 'plots'
});

module.exports = Plot;
