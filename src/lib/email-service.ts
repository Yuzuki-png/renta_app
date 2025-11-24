import { getPDFBlob } from './pdf-generator';
import api from '@/lib/api-client';
import jsPDF from 'jspdf';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: string;
    encoding: string;
  }>;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const result = await api.post('/api/email/send', options);
    return (result as { success: boolean }).success;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export async function sendRentalReceiptEmail(
  customerEmail: string,
  customerName: string,
  vehicleInfo: string,
  pdf: jsPDF
): Promise<boolean> {
  try {
    // PDFをBase64に変換
    const pdfBlob = getPDFBlob(pdf);
    const pdfBuffer = await pdfBlob.arrayBuffer();
    const pdfBase64 = Buffer.from(pdfBuffer).toString('base64');

    const emailOptions: EmailOptions = {
      to: customerEmail,
      subject: `レンタカー貸出証明書 - ${vehicleInfo}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">レンタカー貸出手続き完了</h2>
          
          <p>${customerName} 様</p>
          
          <p>この度は、当レンタカーサービスをご利用いただき、誠にありがとうございます。</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #374151;">貸出車両情報</h3>
            <p><strong>車両:</strong> ${vehicleInfo}</p>
            <p><strong>貸出日時:</strong> ${new Date().toLocaleString('ja-JP')}</p>
          </div>
          
          <h3 style="color: #374151;">重要事項</h3>
          <ul style="color: #6b7280;">
            <li>返却時は燃料満タンでお返しください</li>
            <li>事故・故障の際は速やかにご連絡ください</li>
            <li>返却予定時刻を過ぎる場合は事前にご連絡ください</li>
          </ul>
          
          <p style="margin-top: 30px;">添付の貸出証明書を大切に保管してください。</p>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; color: #9ca3af; font-size: 14px;">
            <p>このメールは自動送信されています。</p>
            <p>ご不明な点がございましたら、お気軽にお問い合わせください。</p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `rental-receipt-${Date.now()}.pdf`,
          content: pdfBase64,
          encoding: 'base64',
        },
      ],
    };

    return await sendEmail(emailOptions);
  } catch (error) {
    console.error('Failed to send rental receipt email:', error);
    return false;
  }
}

export async function sendReturnReceiptEmail(
  customerEmail: string,
  customerName: string,
  vehicleInfo: string,
  totalCharges: number,
  pdf: jsPDF
): Promise<boolean> {
  try {
    // PDFをBase64に変換
    const pdfBlob = getPDFBlob(pdf);
    const pdfBuffer = await pdfBlob.arrayBuffer();
    const pdfBase64 = Buffer.from(pdfBuffer).toString('base64');

    const emailOptions: EmailOptions = {
      to: customerEmail,
      subject: `レンタカー返却証明書 - ${vehicleInfo}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #16a34a;">レンタカー返却手続き完了</h2>
          
          <p>${customerName} 様</p>
          
          <p>この度は、当レンタカーサービスをご利用いただき、誠にありがとうございました。</p>
          
          <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a;">
            <h3 style="margin-top: 0; color: #15803d;">返却完了情報</h3>
            <p><strong>車両:</strong> ${vehicleInfo}</p>
            <p><strong>返却日時:</strong> ${new Date().toLocaleString('ja-JP')}</p>
            ${totalCharges > 0 ? `<p><strong>追加料金:</strong> ¥${totalCharges.toLocaleString()}</p>` : ''}
          </div>
          
          ${
            totalCharges > 0
              ? `
            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <h3 style="margin-top: 0; color: #d97706;">追加料金について</h3>
              <p>給油代やクリーニング代等の追加料金が発生しております。詳細は添付の返却証明書をご確認ください。</p>
            </div>
          `
              : `
            <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #15803d; margin: 0;"><strong>✓ 追加料金は発生しておりません</strong></p>
            </div>
          `
          }
          
          <p>またのご利用を心よりお待ちしております。</p>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; color: #9ca3af; font-size: 14px;">
            <p>このメールは自動送信されています。</p>
            <p>ご不明な点がございましたら、お気軽にお問い合わせください。</p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `return-receipt-${Date.now()}.pdf`,
          content: pdfBase64,
          encoding: 'base64',
        },
      ],
    };

    return await sendEmail(emailOptions);
  } catch (error) {
    console.error('Failed to send return receipt email:', error);
    return false;
  }
}

export async function sendMaintenanceNotificationEmail(
  staffEmail: string,
  vehicleInfo: string,
  issueDescription: string
): Promise<boolean> {
  try {
    const emailOptions: EmailOptions = {
      to: staffEmail,
      subject: `メンテナンス通知 - ${vehicleInfo}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">車両メンテナンス通知</h2>
          
          <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
            <h3 style="margin-top: 0; color: #b91c1c;">要注意車両</h3>
            <p><strong>車両:</strong> ${vehicleInfo}</p>
            <p><strong>発生日時:</strong> ${new Date().toLocaleString('ja-JP')}</p>
            <p><strong>問題:</strong> ${issueDescription}</p>
          </div>
          
          <h3 style="color: #374151;">推奨対応</h3>
          <ul style="color: #6b7280;">
            <li>車両ステータスを「メンテナンス中」に変更</li>
            <li>適切な修理業者に連絡</li>
            <li>修理完了まで貸出停止</li>
          </ul>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; color: #9ca3af; font-size: 14px;">
            <p>このメールは自動送信されています。</p>
          </div>
        </div>
      `,
    };

    return await sendEmail(emailOptions);
  } catch (error) {
    console.error('Failed to send maintenance notification email:', error);
    return false;
  }
}
