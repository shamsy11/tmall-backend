const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

exports.register = async (req, res) => {
    try {
        const { full_name, email, password, role } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'البريد الإلكتروني مسجل بالفعل' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            full_name,
            email,
            password: password_hash,
            role: role || 'staff'
        });

        res.status(201).json({ message: 'تم إنشاء الحساب بنجاح', userId: user.id });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الخادم', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        console.log('Login Request Body:', req.body);
        const { email, password, passcode } = req.body;

        // Check for Passcode Login (Simple Mode)
        if (passcode) {
            if (passcode === '1099RR') {
                // Return a generic admin token/user for the passcode
                // Ideally, fetch a specific user or create a temporary session
                // For this request: "replace login with code 1099RR"

                // Find or Create a default admin user for this flow
                let user = await User.findOne({ where: { email: 'admin@tmall.com' } });
                if (!user) {
                    // Create default admin if not exists
                    const salt = await bcrypt.genSalt(10);
                    const hash = await bcrypt.hash('password123', salt);
                    user = await User.create({
                        full_name: 'مدير النظام',
                        email: 'admin@tmall.com',
                        password: hash,
                        role: 'admin'
                    });
                }

                // If no user found, return a dummy user structure but signed token
                const payload = {
                    id: user ? user.id : 'passcode-admin-id',
                    role: 'admin'
                };

                const token = jwt.sign(
                    payload,
                    process.env.JWT_SECRET || 'secret_key',
                    { expiresIn: '24h' }
                );

                return res.json({
                    token,
                    user: {
                        id: payload.id,
                        full_name: 'مدير النظام',
                        email: 'admin@tmall.com',
                        role: 'admin'
                    }
                });
            } else {
                return res.status(400).json({ message: 'رمز الدخول غير صحيح' });
            }
        }

        // Check user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'بيانات الدخول غير صحيحة' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'بيانات الدخول غير صحيحة' });
        }

        // Create JWT
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الخادم', error: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'خطأ في الخادم' });
    }
};
