const { Document, Buyer } = require('../models');

exports.uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'لم يتم رفع أي ملف' });
        }

        const { buyer_id, document_type, notes } = req.body;

        // In a real app, file_url would come from Firebase/S3
        // Here we use the local path from Multer
        const file_url = req.file.path;

        const document = await Document.create({
            buyer_id,
            document_type,
            file_url,
            file_name: req.file.originalname,
            notes
        });

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: 'فشل في رفع المستند', error: error.message });
    }
};

exports.getBuyerDocuments = async (req, res) => {
    try {
        const documents = await Document.findAll({
            where: { buyer_id: req.params.buyerId }
        });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في جلب المستندات' });
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        const deleted = await Document.destroy({ where: { id: req.params.id } });
        if (!deleted) return res.status(404).json({ message: 'المستند غير موجود' });

        // Should also delete file from storage

        res.json({ message: 'تم حذف المستند' });
    } catch (error) {
        res.status(500).json({ message: 'فشل في الحذف' });
    }
};
