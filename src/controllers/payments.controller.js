const { Payment, Buyer, Plot, User } = require('../models');
const { Op, Sequelize } = require('sequelize');

exports.createPayment = async (req, res) => {
    try {
        const payment = await Payment.create({
            ...req.body,
            recorded_by: req.user.id // From Auth Middleware
        });

        // Update Plot status/paid amount logic would go here

        res.status(201).json(payment);
    } catch (error) {
        res.status(400).json({ message: 'فشل في تسجيل الدفعة', error: error.message });
    }
};

exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.findAll({
            include: [
                { model: Buyer, attributes: ['full_name'] },
                { model: Plot, attributes: ['plot_number'] },
                { model: User, attributes: ['full_name'] }
            ],
            order: [['payment_date', 'DESC']]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب البيانات' });
    }
};

exports.getPaymentStats = async (req, res) => {
    try {
        const totalIncome = await Payment.sum('amount', { where: { status: 'verified' } });
        const pendingValue = await Payment.sum('amount', { where: { status: 'pending' } });
        const count = await Payment.count();

        res.json({
            totalIncome: totalIncome || 0,
            pendingValue: pendingValue || 0,
            count
        });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الإحصائيات' });
    }
};
