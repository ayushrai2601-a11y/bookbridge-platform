const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');

function getGoogleClientId() {
  return String(process.env.GOOGLE_CLIENT_ID || '').trim();
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, bio } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: passwordHash,
      role: 'member',
      phone: phone || '',
      address: address || '',
      bio: bio || '',
      isActive: true,
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'Registration successful! Welcome to BookBridge.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'This account is deactivated. Please contact an administrator.' });
    }
    if (!user.password) {
      return res.status(400).json({
        message: 'This account uses Google Sign-In. Please click "Continue with Google" to log in.',
      });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({
      message: 'Signed in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (_req, res) => {
  res.json({ message: 'Logged out successfully.' });
};

exports.getMe = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined && String(req.body.name).trim()) {
      updates.name = String(req.body.name).trim();
    }
    if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
    if (req.body.address !== undefined) updates.address = String(req.body.address).trim();
    if (req.body.bio !== undefined) updates.bio = String(req.body.bio).trim();
    if (req.file) {
      updates.avatar = `/uploads/${req.file.filename}`;
    } else if (req.body.avatar !== undefined) {
      updates.avatar = req.body.avatar;
    }

    const updated = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    res.json({
      message: 'Profile updated successfully.',
      user: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.password) {
      const matches = await bcrypt.compare(currentPassword || '', user.password);
      if (!matches) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(user._id, { $set: { password: hashed } }, { new: true });
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address.' });
    }

    const resetToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          resetPasswordToken: resetToken,
          resetPasswordExpires: expires,
        },
      },
      { new: true }
    );

    res.json({
      message: 'Password reset code generated. Valid for 30 minutes.',
      // Returned in development/demo environment so users can complete the reset flow without SMTP
      demoResetToken: process.env.NODE_ENV === 'production' ? undefined : resetToken,
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+resetPasswordToken +resetPasswordExpires'
    );

    if (!user || !user.resetPasswordToken) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    if (String(user.resetPasswordToken).toUpperCase() !== String(token || '').trim().toUpperCase()) {
      return res.status(400).json({ message: 'Incorrect reset code.' });
    }

    if (new Date(user.resetPasswordExpires) < new Date()) {
      return res.status(400).json({ message: 'Reset code has expired. Please request a new one.' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          password: hashed,
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      },
      { new: true }
    );

    res.json({ message: 'Your password has been reset. You can now log in.' });
  } catch (err) {
    next(err);
  }
};

exports.googleConfig = async (_req, res) => {
  const clientId = getGoogleClientId();
  res.json({
    configured: Boolean(clientId),
    clientId: clientId || '',
  });
};

exports.googleLogin = async (req, res, next) => {
  try {
    const clientId = getGoogleClientId();
    if (!clientId) {
      return res.status(503).json({
        message:
          'Google Sign-In is not configured on this server yet. Set GOOGLE_CLIENT_ID in backend/.env.',
      });
    }

    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({
        message: 'A valid Google ID token credential is required.',
      });
    }

    const oauthClient = new OAuth2Client(clientId);
    let ticket;
    try {
      ticket = await oauthClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
    } catch {
      return res.status(401).json({
        message: 'Google token verification failed. Please sign in with a valid Google account.',
      });
    }

    const payload = ticket.getPayload();
    if (!payload || !payload.email || payload.email_verified !== true) {
      return res.status(403).json({
        message: 'Only verified Google accounts are permitted.',
      });
    }

    const email = String(payload.email).trim().toLowerCase();
    const allowedDomainsRaw = String(process.env.ALLOWED_GOOGLE_DOMAINS || '').trim();
    if (allowedDomainsRaw) {
      const allowedDomains = allowedDomainsRaw
        .split(',')
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean);
      const emailDomain = email.split('@')[1] || '';
      if (allowedDomains.length > 0 && !allowedDomains.includes(emailDomain)) {
        return res.status(403).json({
          message: `Google account domain "${emailDomain}" is not authorized.`,
        });
      }
    }

    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email }],
    });

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          message: 'This account is deactivated. Please contact an administrator.',
        });
      }
      const updates = {};
      if (!user.googleId) updates.googleId = payload.sub;
      if (!user.emailVerified) updates.emailVerified = true;
      if (!user.avatar && payload.picture) updates.avatar = payload.picture;
      if (Object.keys(updates).length > 0) {
        user = await User.findByIdAndUpdate(user._id, { $set: updates }, { new: true });
      }
    } else {
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        role: 'member',
        authProvider: 'google',
        googleId: payload.sub,
        emailVerified: true,
        avatar: payload.picture || '',
        isActive: true,
      });
    }

    const token = signToken(user);
    res.json({
      message: `Signed in securely with Google (${email}).`,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};
