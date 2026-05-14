const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const fromEmail = process.env.SMTP_USER || 'noreply@jaycloud.com';
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

async function sendVerificationEmail(email, token) {
  try {
    const verifyUrl = `${clientUrl}/verify/${token}`;
    
    await transporter.sendMail({
      from: `JAY Cloud <${fromEmail}>`,
      to: email,
      subject: 'Verify your JAY Cloud account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0F172A; color: #F8FAFC; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1E293B; border-radius: 16px; padding: 40px; }
            .logo { font-size: 28px; font-weight: 700; margin-bottom: 30px; }
            .logo span { color: #6366F1; }
            h1 { font-size: 24px; margin-bottom: 20px; color: #F8FAFC; }
            p { color: #94A3B8; line-height: 1.6; margin-bottom: 20px; }
            .button { display: inline-block; background: linear-gradient(135deg, #6366F1, #8B5CF6); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #334155; color: #64748B; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">JAY<span>Cloud</span></div>
            <h1>Welcome to JAY Cloud!</h1>
            <p>Thank you for signing up. Please verify your email address to activate your account.</p>
            <a href="${verifyUrl}" class="button">Verify Email Address</a>
            <p>Or copy this link into your browser:</p>
            <p style="word-break: break-all; font-size: 12px;">${verifyUrl}</p>
            <p>This link expires in 24 hours.</p>
            <div class="footer">
              <p>If you didn't create an account with JAY Cloud, please ignore this email.</p>
              <p>&copy; 2024 JAY Cloud. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    });
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send verification email:', error.message);
  }
}

async function sendPasswordResetEmail(email, token) {
  try {
    const resetUrl = `${clientUrl}/reset-password?token=${token}`;
    
    await transporter.sendMail({
      from: `JAY Cloud <${fromEmail}>`,
      to: email,
      subject: 'Reset your JAY Cloud password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0F172A; color: #F8FAFC; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1E293B; border-radius: 16px; padding: 40px; }
            .logo { font-size: 28px; font-weight: 700; margin-bottom: 30px; }
            .logo span { color: #6366F1; }
            h1 { font-size: 24px; margin-bottom: 20px; color: #F8FAFC; }
            p { color: #94A3B8; line-height: 1.6; margin-bottom: 20px; }
            .button { display: inline-block; background: linear-gradient(135deg, #6366F1, #8B5CF6); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #334155; color: #64748B; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">JAY<span>Cloud</span></div>
            <h1>Password Reset Request</h1>
            <p>We received a request to reset your password. Click the button below to set a new password.</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <p>Or copy this link into your browser:</p>
            <p style="word-break: break-all; font-size: 12px;">${resetUrl}</p>
            <p>This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
            <div class="footer">
              <p>&copy; 2024 JAY Cloud. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    });
    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send password reset email:', error.message);
  }
}

async function sendApprovalEmail(email, tier) {
  try {
    const loginUrl = clientUrl;
    
    await transporter.sendMail({
      from: `JAY Cloud <${fromEmail}>`,
      to: email,
      subject: 'Your JAY Cloud account is now active!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0F172A; color: #F8FAFC; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1E293B; border-radius: 16px; padding: 40px; }
            .logo { font-size: 28px; font-weight: 700; margin-bottom: 30px; }
            .logo span { color: #6366F1; }
            h1 { font-size: 24px; margin-bottom: 20px; color: #F8FAFC; }
            p { color: #94A3B8; line-height: 1.6; margin-bottom: 20px; }
            .button { display: inline-block; background: linear-gradient(135deg, #6366F1, #8B5CF6); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
            .tier { background: #334155; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .tier h2 { color: #10B981; margin: 0 0 10px 0; }
            .tier p { margin: 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #334155; color: #64748B; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">JAY<span>Cloud</span></div>
            <h1>Account Approved! 🎉</h1>
            <p>Great news! Your JAY Cloud account has been approved and is now active.</p>
            <div class="tier">
              <h2>${tier === 'paid' ? 'Premium Account' : 'Free Account'} Activated</h2>
              <p>${tier === 'paid' ? 'You now have access to premium storage features.' : 'You have 15 GB of free cloud storage.'}</p>
            </div>
            <a href="${loginUrl}" class="button">Start Using JAY Cloud</a>
            <div class="footer">
              <p>&copy; 2024 JAY Cloud. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    });
    console.log(`Approval email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send approval email:', error.message);
  }
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendApprovalEmail };
