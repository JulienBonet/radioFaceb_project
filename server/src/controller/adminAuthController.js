import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../../db/db.js';
import { adminAuthSchema } from '../validation/adminAuthSchema.js';

export const loginAdmin = async (req, res) => {
  try {
    const parsed = adminAuthSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation error',
        details: parsed.error.flatten(),
      });
    }

    const { name, password } = parsed.data;

    const [users] = await db.query(
      'SELECT * FROM user WHERE name = ? AND is_admin = 1',
      [name]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = users[0];

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = jwt.sign(
      { id: user.id, is_admin: user.is_admin },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        is_admin: user.is_admin,
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({
      message: 'Internal server error',
    });
  }
};
