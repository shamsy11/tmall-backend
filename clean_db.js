const { Sequelize } = require('sequelize');
const { Plot, Installment, Buyer, Payment, Document } = require('./src/models');
require('dotenv').config();

async function cleanOrphans() {
    try {
        console.log('Cleaning orphan records (Extended)...');

        // 1. Fix Plots
        const plots = await Plot.findAll({ where: { status: ['sold', 'reserved'] } });
        for (const plot of plots) {
            if (plot.buyer_id) {
                const buyer = await Buyer.findByPk(plot.buyer_id);
                if (!buyer) {
                    console.log(`Found orphan plot ${plot.plot_number} (buyer_id: ${plot.buyer_id}). Resetting...`);
                    await plot.update({ buyer_id: null, status: 'available' });
                }
            }
        }

        // 2. Fix Installments
        const installments = await Installment.findAll();
        for (const inst of installments) {
            if (inst.buyer_id) {
                const buyer = await Buyer.findByPk(inst.buyer_id);
                if (!buyer) {
                    console.log(`Found orphan installment ${inst.id}. Deleting...`);
                    await inst.destroy();
                }
            }
        }

        // 3. Fix Payments
        const payments = await Payment.findAll();
        for (const p of payments) {
            if (p.buyer_id) {
                const buyer = await Buyer.findByPk(p.buyer_id);
                if (!buyer) {
                    console.log(`Found orphan payment ${p.id} (buyer_id: ${p.buyer_id}). Deleting...`);
                    await p.destroy();
                }
            }
            if (p.plot_id) {
                const plot = await Plot.findByPk(p.plot_id);
                if (!plot) {
                    console.log(`Found orphan payment ${p.id} (plot_id: ${p.plot_id}). Setting null...`);
                    await p.update({ plot_id: null });
                }
            }
        }

        // 4. Fix Documents
        const docs = await Document.findAll();
        for (const d of docs) {
            if (d.buyer_id) {
                const buyer = await Buyer.findByPk(d.buyer_id);
                if (!buyer) {
                    console.log(`Found orphan document ${d.id} (buyer_id: ${d.buyer_id}). Deleting...`);
                    await d.destroy();
                }
            }
        }

        console.log('Cleanup finished.');
    } catch (e) {
        console.error('Error cleaning DB:', e);
    }
}

cleanOrphans();
