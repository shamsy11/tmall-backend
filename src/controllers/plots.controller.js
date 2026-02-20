const { Plot, Buyer } = require('../models');
const { Op } = require('sequelize');

exports.createPlot = async (req, res) => {
    try {
        const plot = await Plot.create(req.body);
        res.status(201).json(plot);
    } catch (error) {
        res.status(400).json({ message: 'فشل في إضافة القطعة', error: error.message });
    }
};

exports.getAllPlots = async (req, res) => {
    try {
        const { section, status } = req.query;
        let whereClause = {};

        if (section && section !== 'all') whereClause.section = section;
        if (status && status !== 'all') whereClause.status = status;

        const plots = await Plot.findAll({
            where: whereClause,
            include: [{ model: Buyer, attributes: ['id', 'full_name', 'phone_number'] }],
            order: [['plot_number', 'ASC']]
        });

        res.json(plots);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب البيانات', error: error.message });
    }
};

exports.getPlotStats = async (req, res) => {
    try {
        const total = await Plot.count();
        const available = await Plot.count({ where: { status: 'available' } });
        const reserved = await Plot.count({ where: { status: 'reserved' } });
        const sold = await Plot.count({ where: { status: 'sold' } });

        res.json({ total, available, reserved, sold });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب الإحصائيات' });
    }
};

exports.updatePlot = async (req, res) => {
    try {
        const [updated] = await Plot.update(req.body, {
            where: { id: req.params.id }
        });
        if (!updated) return res.status(404).json({ message: 'القطعة غير موجودة' });
        const plot = await Plot.findByPk(req.params.id, {
            include: [{ model: Buyer, attributes: ['id', 'full_name'] }]
        });
        res.json(plot);
    } catch (error) {
        res.status(400).json({ message: 'فشل في التحديث', error: error.message });
    }
};

// PATCH /:id/status — quick status update
exports.updatePlotStatus = async (req, res) => {
    try {
        const { status, buyer_id } = req.body;
        const validStatuses = ['available', 'reserved', 'sold'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'حالة غير صحيحة' });
        }

        const updateData = { status };
        // If marking available, clear buyer link
        if (status === 'available') updateData.buyer_id = null;
        // If linking to buyer, set buyer_id
        if (buyer_id) updateData.buyer_id = buyer_id;

        const [updated] = await Plot.update(updateData, { where: { id: req.params.id } });
        if (!updated) return res.status(404).json({ message: 'القطعة غير موجودة' });

        const plot = await Plot.findByPk(req.params.id, {
            include: [{ model: Buyer, attributes: ['id', 'full_name'] }]
        });
        res.json(plot);
    } catch (error) {
        res.status(400).json({ message: 'فشل في تحديث الحالة', error: error.message });
    }
};

// POST /seed — seed 1000 plots (runs only if plots count < 1000)
exports.seedPlots = async (req, res) => {
    try {
        const existingCount = await Plot.count();
        if (existingCount >= 1000) {
            return res.json({ message: 'القطع موجودة بالفعل', count: existingCount });
        }

        // Get existing plot numbers to avoid duplicates
        const existingPlots = await Plot.findAll({ attributes: ['plot_number'] });
        const existingNumbers = new Set(existingPlots.map(p => String(p.plot_number)));

        // Find buyer linked to plot 8
        const buyer8 = await Buyer.findOne({ where: { plot_number: '8' } });

        const plotsToCreate = [];
        for (let i = 1; i <= 1000; i++) {
            if (existingNumbers.has(String(i))) continue;

            const isSold = i === 8 && buyer8;
            plotsToCreate.push({
                plot_number: String(i),
                area_sqm: 200,
                total_price: 50000000,
                status: isSold ? 'sold' : 'available',
                buyer_id: isSold ? buyer8.id : null,
                location_description: `قطعة رقم ${i}`
            });
        }

        await Plot.bulkCreate(plotsToCreate);

        const finalCount = await Plot.count();
        res.json({
            message: `تم إنشاء ${plotsToCreate.length} قطعة بنجاح`,
            total: finalCount
        });
    } catch (error) {
        res.status(500).json({ message: 'فشل في البذر', error: error.message });
    }
};
