import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { sendEmail } from '../services/notify.js';
import { recordAudit } from '../services/auditService.js';

const BCRYPT_COST = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const passwordPolicy = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

function signAccessToken(user) {
  return jwt.sign(
    { id: String(user._id), email: user.email, role: user.role, name: user.name },
    env.jwtSecret,
    { expiresIn: env.accessTokenTtl }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role },
    env.jwtRefreshSecret,
    { expiresIn: env.refreshTokenTtl }
  );
}

function setRefreshCookie(res, token) {
  res.cookie('tm_refresh', token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/admin/auth',
  });
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid login credentials format',
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        errors: [],
      });
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const minsLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Account locked due to multiple failed attempts. Try again in ${minsLeft} minute(s).`,
        errors: [],
      });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;
      if (user.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await user.save();
      return res.status(401).json({
        success: false,
        message:
          user.failedAttempts >= MAX_FAILED_ATTEMPTS
            ? 'Account locked for 15 minutes after 5 failed login attempts.'
            : 'Invalid email or password',
        errors: [],
      });
    }

    user.failedAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    await recordAudit({
      req: { user: { id: user._id, email: user.email } },
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
    });

    return res.json({
      success: true,
      data: {
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.tm_refresh;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing',
        errors: [],
      });
    }

    const decoded = jwt.verify(token, env.jwtRefreshSecret);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User inactive or not found',
        errors: [],
      });
    }

    const accessToken = signAccessToken(user);
    return res.json({
      success: true,
      data: { accessToken, user: user.toSafeJSON() },
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
      errors: [],
    });
  }
}

export async function logout(_req, res) {
  res.clearCookie('tm_refresh', { path: '/api/admin/auth' });
  return res.json({ success: true, message: 'Logged out' });
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        errors: [],
      });
    }
    return res.json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: passwordPolicy,
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid password',
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const match = await bcrypt.compare(
      parsed.data.currentPassword,
      user.passwordHash
    );
    if (!match) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
        errors: [],
      });
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, BCRYPT_COST);
    user.mustChangePassword = false;
    await user.save();

    await recordAudit({
      req,
      action: 'CHANGE_PASSWORD',
      entity: 'User',
      entityId: user._id,
    });

    return res.json({
      success: true,
      message: 'Password updated successfully',
      data: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      user.resetPasswordToken = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const resetUrl = `${env.frontendUrl}/admin/reset-password?token=${rawToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Password Reset – TilakMotors Admin',
        html: `<p>Reset your TilakMotors Admin password using this link (valid 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      }).catch(() => {});
    }

    return res.json({
      success: true,
      message:
        'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const schema = z.object({
      token: z.string().min(10),
      newPassword: passwordPolicy,
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid reset request',
        errors: [],
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(parsed.data.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
        errors: [],
      });
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, BCRYPT_COST);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.failedAttempts = 0;
    user.lockUntil = null;
    user.mustChangePassword = false;
    await user.save();

    return res.json({
      success: true,
      message: 'Password reset successful. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}
