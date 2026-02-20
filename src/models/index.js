const sequelize = require('../config/database');
const User = require('./User');
const Buyer = require('./Buyer');
const Plot = require('./Plot');
const Payment = require('./Payment');
const Document = require('./Document');
const Installment = require('./Installment');

// Associations

// Buyer - Documents (One-to-Many)
Buyer.hasMany(Document, { foreignKey: 'buyer_id', onDelete: 'CASCADE' });
Document.belongsTo(Buyer, { foreignKey: 'buyer_id' });

// Buyer - Plots (One-to-Many)
Buyer.hasMany(Plot, { foreignKey: 'buyer_id', onDelete: 'CASCADE' });
Plot.belongsTo(Buyer, { foreignKey: 'buyer_id' });

// Buyer - Payments (One-to-Many)
Buyer.hasMany(Payment, { foreignKey: 'buyer_id', onDelete: 'CASCADE' });
Payment.belongsTo(Buyer, { foreignKey: 'buyer_id' });

// Plot - Payments (One-to-Many)
Plot.hasMany(Payment, { foreignKey: 'plot_id', onDelete: 'CASCADE' });
Payment.belongsTo(Plot, { foreignKey: 'plot_id' });

// User - Documents (Verification)
User.hasMany(Document, { foreignKey: 'verified_by' });
Document.belongsTo(User, { foreignKey: 'verified_by' });

// User - Payments (Recording)
User.hasMany(Payment, { foreignKey: 'recorded_by' });
Payment.belongsTo(User, { foreignKey: 'recorded_by' });

// Buyer - Installments (One-to-Many)
Buyer.hasMany(Installment, { foreignKey: 'buyer_id', onDelete: 'CASCADE' });
Installment.belongsTo(Buyer, { foreignKey: 'buyer_id' });

module.exports = {
    sequelize,
    User,
    Buyer,
    Plot,
    Payment,
    Document,
    Installment
};
