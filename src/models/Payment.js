const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    payment_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    payment_method: {
        type: DataTypes.ENUM('cash', 'bank_transfer', 'check', 'pos'),
        allowNull: false
    },
    reference_number: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.ENUM('pending', 'verified', 'rejected'),
        defaultValue: 'pending'
    },
    receipt_url: {
        type: DataTypes.STRING
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    timestamps: true,
    tableName: 'payments'
});

module.exports = Payment;
