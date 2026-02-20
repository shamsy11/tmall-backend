/**
 * Script to seed Alpha plots: A1 to A50
 * Run with: node scripts/seedAlphaPlots.js
 */
require('dotenv').config();
const { Plot, sequelize } = require('../src/models');

async function seedAlphaPlots() {
    await sequelize.authenticate();
    console.log('Database connected...');

    let created = 0;
    let skipped = 0;

    for (let i = 1; i <= 50; i++) {
        const plotNumber = `A${i}`;
        const exists = await Plot.findOne({ where: { plot_number: plotNumber } });
        if (!exists) {
            await Plot.create({
                plot_number: plotNumber,
                area_sqm: 200,
                total_price: 50000000,
                status: 'available',
                location_description: `قطعة رقم ${plotNumber}`
            });
            created++;
            console.log(`✅ Created: ${plotNumber}`);
        } else {
            skipped++;
            console.log(`⏭️  Already exists: ${plotNumber}`);
        }
    }

    console.log(`\n✅ Done! Created ${created} plots, skipped ${skipped} existing.`);
    process.exit(0);
}

seedAlphaPlots().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});
