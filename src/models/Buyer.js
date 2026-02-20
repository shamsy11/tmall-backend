const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Buyer = sequelize.define('Buyer', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    full_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    national_id: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: false // Removed unique constraint as it might be null now
    },
    phone_number: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true
    },
    plot_number: {
        type: DataTypes.STRING
    },
    area: {
        type: DataTypes.FLOAT
    },
    price: {
        type: DataTypes.DECIMAL(15, 2)
    },
    address: {
        type: DataTypes.TEXT
    },
    profile_photo: {
        type: DataTypes.STRING
    },
    national_id_front: {
        type: DataTypes.STRING
    },
    national_id_back: {
        type: DataTypes.STRING
    },
    residence_card_front: {
        type: DataTypes.STRING
    },
    residence_card_back: {
        type: DataTypes.STRING
    },
    mother_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    residence_card_number: {
        type: DataTypes.STRING,
        allowNull: true
    },
    property_type: {
        type: DataTypes.STRING,
        allowNull: true
    },
    district: {
        type: DataTypes.STRING,
        allowNull: true
    },
    registration_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    // Service Installments Configuration
    service_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true
    },
    service_duration: {
        type: DataTypes.STRING,
        allowNull: true
    },
    service_steps: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    timestamps: true,
    tableName: 'buyers'
});

module.exports = Buyer;
