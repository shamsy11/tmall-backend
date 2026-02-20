const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const { sequelize } = require('./src/models');
require('dotenv').config();

// Import Routes
const authRoutes = require('./src/routes/auth.routes');
const buyerRoutes = require('./src/routes/buyers.routes');
const plotRoutes = require('./src/routes/plots.routes');
const paymentRoutes = require('./src/routes/payments.routes');
const documentRoutes = require('./src/routes/documents.routes');
const installmentRoutes = require('./src/routes/installments.routes');

const app = express();

// Middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging Middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    console.log('Headers:', JSON.stringify(req.headers['content-type']));
    next();
});

// Serve Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/buyers', buyerRoutes);
app.use('/api/plots', plotRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/installments', installmentRoutes);

// Database Connection & Sync
sequelize.authenticate()
    .then(() => {
        console.log('Database connected...');
        // Sync models (force: false to avoid dropping tables)
        // Sync models
        return sequelize.sync();
    })
    .then(() => {
        console.log('Database synced');
    })
    .catch(err => console.log('Error: ' + err));

// Root Endpoint
app.get('/', (req, res) => {
    res.send({ message: 'T-MALL API is running...' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`
    🚀 SERVER RESTARTED SUCCESSFULLY!
    ✅ Cloud/Local Logic Loaded
    Server running on port ${PORT}
    `);
});
