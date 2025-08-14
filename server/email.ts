import nodemailer from 'nodemailer';
import type { ContactMessage } from '@shared/schema';

// Create email transporter
const createTransporter = () => {
  // For development, you can use a service like Gmail
  // For production, use a professional email service like SendGrid, AWS SES, etc.
  
  return nodemailer.createTransporter({
    service: 'gmail', // or your email service
    auth: {
      user: process.env.EMAIL_USER, // your email
      pass: process.env.EMAIL_PASS, // your app password
    },
  });
};

export const sendContactEmail = async (contactData: ContactMessage) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: 'info@baldus.si',
      subject: `Nova poizvedba z spletne strani - ${contactData.firstName} ${contactData.lastName}`,
      html: `
        <h2>Nova kontaktna poizvedba</h2>
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h3>Podatki stranke:</h3>
          <p><strong>Ime:</strong> ${contactData.firstName}</p>
          <p><strong>Priimek:</strong> ${contactData.lastName}</p>
          <p><strong>E-pošta:</strong> ${contactData.email}</p>
          <p><strong>Telefon:</strong> ${contactData.phone || 'Ni podano'}</p>
          <p><strong>Vrsta škode:</strong> ${contactData.damageType || 'Ni podano'}</p>
          
          <h3>Opis primera:</h3>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px;">
            <p>${contactData.description}</p>
          </div>
          
          <hr style="margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            Poslano: ${new Date(contactData.createdAt).toLocaleString('sl-SI')}
          </p>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Auto-reply to the customer
export const sendAutoReply = async (contactData: ContactMessage) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: 'info@baldus.si',
      to: contactData.email,
      subject: 'Potrditev prejema vaše poizvedbe - BALDUS Odškodnine',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #c69a38;">BALDUS Odškodnine</h2>
          
          <p>Pozdravljeni ${contactData.firstName},</p>
          
          <p>zahvaljujemo se vam za vašo poizvedbo. Vaše sporočilo smo prejeli in vas bomo kontaktirali v najkrajšem možnem času.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #c69a38; margin: 20px 0;">
            <h3>Podatki vaše poizvedbe:</h3>
            <p><strong>Vrsta škode:</strong> ${contactData.damageType || 'Ni podano'}</p>
            <p><strong>Opis:</strong> ${contactData.description}</p>
          </div>
          
          <p>V primeru nujnih vprašanj nas lahko kontaktirate tudi na:</p>
          <ul>
            <li><strong>Telefon:</strong> +386 41 288 455</li>
            <li><strong>E-pošta:</strong> info@baldus.si</li>
          </ul>
          
          <p>Lepo pozdravljeni,<br>
          Ekipa BALDUS Odškodnine</p>
          
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px; text-align: center;">
            Vaša pravica, naša skrb – z nami zanesljivo do pravične odškodnine.
          </p>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Auto-reply sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending auto-reply:', error);
    return { success: false, error: error.message };
  }
};