const { Buyer, Plot, Document } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

exports.createBuyer = async (req, res) => {
    try {
        const buyerData = { ...req.body };

        // Handle file uploads
        if (req.files) {
            if (req.files.profile_photo) buyerData.profile_photo = req.files.profile_photo[0].path;
            if (req.files.national_id_front) buyerData.national_id_front = req.files.national_id_front[0].path;
            if (req.files.national_id_back) buyerData.national_id_back = req.files.national_id_back[0].path;
            if (req.files.residence_card_front) buyerData.residence_card_front = req.files.residence_card_front[0].path;
            if (req.files.residence_card_back) buyerData.residence_card_back = req.files.residence_card_back[0].path;
        }

        const buyer = await Buyer.create(buyerData);

        // Link Plot if provided
        if (req.body.plot_number) {
            const plot = await Plot.findOne({ where: { plot_number: req.body.plot_number } });
            if (plot) {
                await plot.update({
                    buyer_id: buyer.id,
                    status: 'sold'
                });
            }
        }

        res.status(201).json(buyer);
    } catch (error) {
        res.status(400).json({ message: 'فشل في إضافة المشتري', error: error.message });
    }
};

exports.getAllBuyers = async (req, res) => {
    try {
        const { search, plot_number, date_from, date_to, has_plot } = req.query;
        let whereClause = {};
        let plotWhereClause = {};

        // Text search
        if (search) {
            whereClause[Op.or] = [
                { full_name: { [Op.like]: `%${search}%` } },
                { national_id: { [Op.like]: `%${search}%` } },
                { phone_number: { [Op.like]: `%${search}%` } }
            ];
        }

        // Filter by plot number
        if (plot_number) {
            whereClause.plot_number = { [Op.like]: `%${plot_number}%` };
        }

        // Filter by registration date range
        if (date_from || date_to) {
            whereClause.registration_date = {};
            if (date_from) whereClause.registration_date[Op.gte] = new Date(date_from);
            if (date_to) whereClause.registration_date[Op.lte] = new Date(date_to + 'T23:59:59');
        }

        const buyers = await Buyer.findAll({
            where: whereClause,
            include: [
                { model: Plot, attributes: ['id', 'plot_number', 'status'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Filter by has_plot on the application side (simpler than complex subquery)
        let result = buyers;
        if (has_plot === 'true') {
            result = buyers.filter(b => b.Plots && b.Plots.length > 0);
        } else if (has_plot === 'false') {
            result = buyers.filter(b => !b.Plots || b.Plots.length === 0);
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب البيانات', error: error.message });
    }
};

exports.getBuyerById = async (req, res) => {
    try {
        const buyer = await Buyer.findByPk(req.params.id, {
            include: [Plot, Document]
        });

        if (!buyer) {
            return res.status(404).json({ message: 'المشتري غير موجود' });
        }

        res.json(buyer);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الخادم', error: error.message });
    }
};

exports.updateBuyer = async (req, res) => {
    try {
        console.log(`Updating Buyer ID: ${req.params.id}`);
        const updateData = { ...req.body };

        // Handle file uploads for update
        if (req.files) {
            if (req.files.profile_photo) updateData.profile_photo = req.files.profile_photo[0].path;
            if (req.files.national_id_front) updateData.national_id_front = req.files.national_id_front[0].path;
            if (req.files.national_id_back) updateData.national_id_back = req.files.national_id_back[0].path;
            if (req.files.residence_card_front) updateData.residence_card_front = req.files.residence_card_front[0].path;
            if (req.files.residence_card_back) updateData.residence_card_back = req.files.residence_card_back[0].path;
        }

        const [updated] = await Buyer.update(updateData, {
            where: { id: req.params.id }
        });

        // Handle Plot Linking Update
        if (req.body.plot_number) {
            const currentPlots = await Plot.findAll({ where: { buyer_id: req.params.id } });
            const isSamePlot = currentPlots.some(p => p.plot_number === req.body.plot_number);

            if (!isSamePlot) {
                await Plot.update({ buyer_id: null, status: 'available' }, { where: { buyer_id: req.params.id } });
                const newPlot = await Plot.findOne({ where: { plot_number: req.body.plot_number } });
                if (newPlot) {
                    await newPlot.update({ buyer_id: req.params.id, status: 'sold' });
                }
            }
        }

        const updatedBuyer = await Buyer.findByPk(req.params.id, {
            include: [Plot, Document]
        });

        if (!updatedBuyer) {
            return res.status(404).json({ message: 'المشتري غير موجود' });
        }

        res.json(updatedBuyer);
    } catch (error) {
        console.error('Update Error:', error);
        res.status(400).json({ message: 'فشل في التحديث', error: error.message });
    }
};

exports.deleteBuyer = async (req, res) => {
    try {
        const deleted = await Buyer.destroy({
            where: { id: req.params.id }
        });

        if (!deleted) {
            return res.status(404).json({ message: 'المشتري غير موجود' });
        }

        res.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        res.status(500).json({ message: 'فشل في الحذف', error: error.message });
    }
};

// ─── Analytics Endpoints ─────────────────────────────────────────────────────

exports.getBuyerStats = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const [total, thisMonth, thisYear] = await Promise.all([
            Buyer.count(),
            Buyer.count({ where: { createdAt: { [Op.gte]: startOfMonth } } }),
            Buyer.count({ where: { createdAt: { [Op.gte]: startOfYear } } })
        ]);

        res.json({ total, thisMonth, thisYear });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب الإحصائيات', error: error.message });
    }
};

exports.getSalesByMonth = async (req, res) => {
    try {
        // Get all buyers from last 12 months
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
        twelveMonthsAgo.setDate(1);
        twelveMonthsAgo.setHours(0, 0, 0, 0);

        const buyers = await Buyer.findAll({
            where: { createdAt: { [Op.gte]: twelveMonthsAgo } },
            attributes: ['createdAt']
        });

        // Group by month manually (works with all DBs including SQLite)
        const monthMap = {};
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthMap[key] = 0;
        }

        buyers.forEach(b => {
            const d = new Date(b.createdAt);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (key in monthMap) monthMap[key]++;
        });

        const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

        const result = Object.entries(monthMap).map(([key, count]) => {
            const [year, month] = key.split('-');
            return {
                month: `${arabicMonths[parseInt(month) - 1]} ${year}`,
                count
            };
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب بيانات المبيعات', error: error.message });
    }
};
