/**
 * Email Service - Use Resend or SendGrid in production
 * For development, we'll log emails to console
 */

interface EmailOptions {
  to: string
  subject: string
  html: string
}

/**
 * Send email verification
 */
export async function sendVerificationEmail(email: string, verificationLink: string) {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 Welcome to EduPilot AI!</h1>
          </div>
          <div class="content">
            <h2>Verify Your Email Address</h2>
            <p>Thank you for signing up! Please click the button below to verify your email address and activate your account.</p>
            <a href="${verificationLink}" class="button">Verify Email</a>
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${verificationLink}</p>
            <p style="margin-top: 30px; color: #666;">If you didn't create an account, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} EduPilot AI. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({
    to: email,
    subject: '🎓 Verify your EduPilot AI account',
    html,
  })
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(email: string, resetLink: string) {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset</h1>
          </div>
          <div class="content">
            <h2>Reset Your Password</h2>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            <a href="${resetLink}" class="button">Reset Password</a>
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${resetLink}</p>
            <p style="margin-top: 30px; color: #666;">This link will expire in 1 hour.</p>
            <p style="color: #666;">If you didn't request a password reset, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} EduPilot AI. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({
    to: email,
    subject: '🔐 Reset your EduPilot AI password',
    html,
  })
}

/**
 * Send welcome email
 */
export async function sendWelcomeEmail(email: string, displayName: string) {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .feature { margin: 15px 0; padding: 15px; background: white; border-radius: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to EduPilot AI!</h1>
          </div>
          <div class="content">
            <h2>Hi ${displayName}!</h2>
            <p>Your account has been successfully created. Welcome to the future of AI-powered teaching!</p>
            
            <h3>🚀 Get Started:</h3>
            <div class="feature">
              <strong>📚 Create Your First Class</strong><br/>
              Set up your classes and start managing students
            </div>
            <div class="feature">
              <strong>📝 Generate Assessments</strong><br/>
              Use AI to create customized tests and quizzes
            </div>
            <div class="feature">
              <strong>📊 Track Performance</strong><br/>
              Monitor student progress with advanced analytics
            </div>
            <div class="feature">
              <strong>🤖 AI Teaching Assistant</strong><br/>
              Get personalized recommendations for your teaching
            </div>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">Go to Dashboard</a>
            
            <p style="margin-top: 30px;">Need help? Contact us at support@edupilot.com</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} EduPilot AI. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  return sendEmail({
    to: email,
    subject: '🎉 Welcome to EduPilot AI - Let\'s Get Started!',
    html,
  })
}

/**
 * Core email sending function
 */
async function sendEmail(options: EmailOptions) {
  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.log('📧 EMAIL (Development Mode):')
    console.log('To:', options.to)
    console.log('Subject:', options.subject)
    console.log('Content preview:', options.html.substring(0, 200) + '...')
    return { success: true, mode: 'development' }
  }

  // In production, use Resend
  try {
    // TODO: Uncomment when you have Resend API key
    /*
    const { Resend } = require('resend')
    const resend = new Resend(process.env.EMAIL_SERVICE_API_KEY)
    
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'noreply@edupilot.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
    })

    if (error) {
      console.error('Email send error:', error)
      throw error
    }

    return { success: true, messageId: data?.id }
    */

    // Temporary: Log in production until Resend is configured
    console.log('📧 EMAIL (Production - Resend not configured yet):')
    console.log('To:', options.to)
    console.log('Subject:', options.subject)
    return { success: true, mode: 'mock-production' }
  } catch (error) {
    console.error('Failed to send email:', error)
    throw error
  }
}
