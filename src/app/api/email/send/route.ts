import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// メール送信設定
const createTransporter = () => {
  // 本番環境では環境変数から設定を読み込む
  const transporter = nodemailer.createTransport({
    // Gmail SMTP設定例
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'your-app-password',
    },
  });

  return transporter;
};

// POST /api/email/send - メール送信
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, text, html, attachments } = body;

    // 入力検証
    if (!to || !subject || (!text && !html)) {
      return NextResponse.json(
        { error: 'Missing required fields: to, subject, and text/html' },
        { status: 400 }
      );
    }

    // 開発環境での擬似送信
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Email would be sent in production:');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Content: ${text || html}`);
      console.log(`Attachments: ${attachments ? attachments.length : 0} files`);

      // 開発環境では常に成功を返す
      return NextResponse.json({
        success: true,
        messageId: `dev-${Date.now()}`,
        message: 'Email simulated in development mode',
      });
    }

    // 本番環境での実際のメール送信
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@rental-system.com',
      to,
      subject,
      text,
      html,
      attachments,
    };

    const result = await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      message: 'Email sent successfully',
    });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      {
        error: 'Failed to send email',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
