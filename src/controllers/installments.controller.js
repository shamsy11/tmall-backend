const { Installment, Buyer } = require('../models');
const { Op } = require('sequelize');

// Generate installments for a buyer based on their service installment config
exports.generateInstallments = async (req, res) => {
    const { buyerId } = req.params;
    try {
        const buyer = await Buyer.findByPk(buyerId);
        if (!buyer) return res.status(404).json({ message: 'المشتري غير موجود' });

        const { service_total_amount, service_steps, service_duration } = buyer;

        // Use provided values or fallback to buyer's saved config
        const totalAmount = parseFloat(req.body.amount || service_total_amount);
        const steps = parseInt(req.body.steps || service_steps);
        const durationStr = req.body.duration || service_duration;

        if (!totalAmount || !steps) {
            return res.status(400).json({ message: 'يجب تحديد المبلغ الكلي وعدد الأقساط' });
        }

        // Delete existing installments for this buyer before regenerating
        await Installment.destroy({ where: { buyer_id: buyerId } });

        const installmentAmount = Math.round((totalAmount / steps) * 100) / 100;

        // Parse duration to determine interval between installments
        // duration examples: "12 شهر", "6 شهر", "24 شهر"
        let monthsInterval = 1; // Default: monthly
        if (durationStr) {
            const match = String(durationStr).match(/(\d+)/);
            if (match) {
                const totalMonths = parseInt(match[1]);
                monthsInterval = Math.max(1, Math.round(totalMonths / steps));
            }
        }

        const installments = [];
        const startDate = new Date();
        startDate.setDate(1); // Start from 1st of current month

        for (let i = 0; i < steps; i++) {
            const dueDate = new Date(startDate);
            dueDate.setMonth(dueDate.getMonth() + (i + 1) * monthsInterval);

            // Last installment gets any rounding remainder
            const amount = i === steps - 1
                ? Math.round((totalAmount - installmentAmount * (steps - 1)) * 100) / 100
                : installmentAmount;

            installments.push({
                buyer_id: buyerId,
                installment_number: i + 1,
                amount,
                due_date: dueDate.toISOString().split('T')[0],
                status: 'pending'
            });
        }

        const created = await Installment.bulkCreate(installments);
        res.status(201).json({ message: 'تم توليد الأقساط بنجاح', installments: created });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'خطأ في توليد الأقساط', error: error.message });
    }
};

// Get all installments for a specific buyer
exports.getInstallmentsByBuyer = async (req, res) => {
    const { buyerId } = req.params;
    try {
        // Auto-update overdue status
        await Installment.update(
            { status: 'overdue' },
            {
                where: {
                    buyer_id: buyerId,
                    status: 'pending',
                    due_date: { [Op.lt]: new Date().toISOString().split('T')[0] }
                }
            }
        );

        const installments = await Installment.findAll({
            where: { buyer_id: buyerId },
            order: [['installment_number', 'ASC']]
        });
        res.json(installments);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب الأقساط', error: error.message });
    }
};

// Mark an installment as paid
exports.markAsPaid = async (req, res) => {
    const { id } = req.params;
    const { paid_date, notes } = req.body;
    try {
        const installment = await Installment.findByPk(id);
        if (!installment) return res.status(404).json({ message: 'القسط غير موجود' });

        await installment.update({
            status: 'paid',
            paid_date: paid_date || new Date().toISOString().split('T')[0],
            notes: notes || installment.notes
        });

        res.json({ message: 'تم تسجيل الدفع بنجاح', installment });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في تسجيل الدفع', error: error.message });
    }
};

// Mark an installment as pending (undo payment)
exports.markAsPending = async (req, res) => {
    const { id } = req.params;
    try {
        const installment = await Installment.findByPk(id);
        if (!installment) return res.status(404).json({ message: 'القسط غير موجود' });

        const today = new Date().toISOString().split('T')[0];
        const newStatus = installment.due_date < today ? 'overdue' : 'pending';

        await installment.update({ status: newStatus, paid_date: null });
        res.json({ message: 'تم إلغاء الدفع', installment });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في إلغاء الدفع', error: error.message });
    }
};

// Get overdue installments (for notifications)
exports.getOverdueInstallments = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Auto-update overdue status globally
        await Installment.update(
            { status: 'overdue' },
            {
                where: {
                    status: 'pending',
                    due_date: { [Op.lt]: today }
                }
            }
        );

        const overdue = await Installment.findAll({
            where: { status: 'overdue' },
            include: [{ model: Buyer, attributes: ['full_name', 'phone_number', 'plot_number'] }],
            order: [['due_date', 'ASC']]
        });
        res.json(overdue);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب الأقساط المتأخرة', error: error.message });
    }
};

// Get upcoming installments within next 7 days (for notifications)
exports.getUpcomingInstallments = async (req, res) => {
    try {
        const today = new Date();
        const in7Days = new Date();
        in7Days.setDate(today.getDate() + 7);

        const upcoming = await Installment.findAll({
            where: {
                status: 'pending',
                due_date: {
                    [Op.gte]: today.toISOString().split('T')[0],
                    [Op.lte]: in7Days.toISOString().split('T')[0]
                }
            },
            include: [{ model: Buyer, attributes: ['full_name', 'phone_number', 'plot_number'] }],
            order: [['due_date', 'ASC']]
        });
        res.json(upcoming);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب الأقساط القادمة', error: error.message });
    }
};

// Get installment statistics
exports.getInstallmentStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Auto-update overdue status
        await Installment.update(
            { status: 'overdue' },
            { where: { status: 'pending', due_date: { [Op.lt]: today } } }
        );

        const [total, paid, overdue, pending] = await Promise.all([
            Installment.count(),
            Installment.count({ where: { status: 'paid' } }),
            Installment.count({ where: { status: 'overdue' } }),
            Installment.count({ where: { status: 'pending' } })
        ]);

        const [totalAmount, paidAmount, overdueAmount] = await Promise.all([
            Installment.sum('amount'),
            Installment.sum('amount', { where: { status: 'paid' } }),
            Installment.sum('amount', { where: { status: 'overdue' } })
        ]);

        res.json({
            total,
            paid,
            overdue,
            pending,
            totalAmount: totalAmount || 0,
            paidAmount: paidAmount || 0,
            overdueAmount: overdueAmount || 0,
            remainingAmount: (totalAmount || 0) - (paidAmount || 0)
        });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الإحصائيات', error: error.message });
    }
};

// Create a single manual installment
exports.createInstallment = async (req, res) => {
    const { buyer_id, amount, due_date, notes } = req.body;
    try {
        const buyer = await Buyer.findByPk(buyer_id);
        if (!buyer) return res.status(404).json({ message: 'المشتري غير موجود' });

        // Find the next installment number
        const lastInstallment = await Installment.findOne({
            where: { buyer_id },
            order: [['installment_number', 'DESC']]
        });
        const nextNumber = lastInstallment ? lastInstallment.installment_number + 1 : 1;

        const installment = await Installment.create({
            buyer_id,
            amount,
            due_date,
            notes,
            installment_number: nextNumber,
            status: 'pending'
        });

        res.status(201).json({ message: 'تم إضافة القسط بنجاح', installment });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في إضافة القسط', error: error.message });
    }
};
