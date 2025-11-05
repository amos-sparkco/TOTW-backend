const { Resend } = require('resend');

class EmailService {
  constructor() {
    this.resend = null;
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@talionthewave.com';
    this.initialized = false;

    // Initialize email service
    this.initializeEmailService();
  }

  initializeEmailService() {
    // Initialize Resend if API key is provided
    if (process.env.RESEND_API_KEY) {
      this.resend = new Resend(process.env.RESEND_API_KEY);
      this.initialized = true;
      console.log('✅ Resend email service initialized');
    } else {
      console.warn('⚠️ Email service disabled - RESEND_API_KEY not configured');
      console.log('📧 To enable email, set RESEND_API_KEY in your .env file');
      console.log('🔑 Get your API key at: https://resend.com/api-keys');
    }
  }

  async sendEmail(to, subject, htmlContent, textContent = null) {
    // If Resend is not configured, log the email details
    if (!this.resend) {
      console.log('📧 Email would be sent to:', to);
      console.log('📝 Subject:', subject);
      console.log('📝 Content:', textContent || htmlContent);
      return { success: false, error: 'Email service not configured' };
    }

    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: to,
        subject: subject,
        html: htmlContent,
        text: textContent || this.stripHtml(htmlContent)
      });

      if (error) {
        console.error('❌ Resend email failed:', error.message);
        return { success: false, error: error.message };
      }

      console.log('✅ Resend email sent successfully:', data.id);
      return { success: true, messageId: data.id };
    } catch (error) {
      console.error('❌ Resend email failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '').trim();
  }

  async sendBeachAlert(userEmail, beachName, conditions, language = 'en', nickname = 'Wave Rider') {
    const subjects = {
      en: {
        excellent: `🌊 Excellent Surfing at ${beachName}!`,
        good: `🌊 Good Surfing Conditions at ${beachName}`
      },
      he: {
        excellent: `🌊 תנאי גלישה מעולים ב${beachName}!`,
        good: `🌊 תנאי גלישה טובים ב${beachName}`
      }
    };

    const messages = {
      en: {
        excellent: {
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0;">🌊 Excellent Surfing Conditions!</h1>
              </div>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px; margin-bottom: 20px;">Hello ${nickname}!</p>
                <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #28a745;">
                  <h2 style="color: #28a745; margin-top: 0;">${beachName}</h2>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>Wave Height:</strong> ${conditions.waveHeight}m</p>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>Conditions:</strong> Excellent for surfing! 🏄‍♂️</p>
                  <p style="color: #28a745; font-weight: bold;">Perfect time to grab your board and hit the waves!</p>
                </div>
                <p style="color: #6c757d; font-size: 14px; text-align: center;">
                  Sent by Tali On The Wave - Israel's Surf Forecast App
                </p>
              </div>
            </div>
          `,
          text: `Hello ${nickname}!\n\nExcellent surfing conditions at ${beachName}!\nWave height: ${conditions.waveHeight}m\nPerfect time to surf! 🏄‍♂️\n\n- Tali On The Wave`
        },
        good: {
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #17a2b8, #138496); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0;">🌊 Good Surfing Conditions!</h1>
              </div>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px; margin-bottom: 20px;">Hello ${nickname}!</p>
                <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #17a2b8;">
                  <h2 style="color: #17a2b8; margin-top: 0;">${beachName}</h2>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>Wave Height:</strong> ${conditions.waveHeight}m</p>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>Conditions:</strong> Good for surfing! 🏄‍♀️</p>
                  <p style="color: #17a2b8; font-weight: bold;">Great time to hit the waves!</p>
                </div>
                <p style="color: #6c757d; font-size: 14px; text-align: center;">
                  Sent by Tali On The Wave - Israel's Surf Forecast App
                </p>
              </div>
            </div>
          `,
          text: `Hello ${nickname}!\n\nGood surfing conditions at ${beachName}!\nWave height: ${conditions.waveHeight}m\nGreat time to hit the waves! 🏄‍♀️\n\n- Tali On The Wave`
        }
      },
      he: {
        excellent: {
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl;">
              <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0;">🌊 תנאי גלישה מעולים!</h1>
              </div>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px; margin-bottom: 20px;">שלום ${nickname}!</p>
                <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-right: 4px solid #28a745;">
                  <h2 style="color: #28a745; margin-top: 0;">${beachName}</h2>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>גובה הגלים:</strong> ${conditions.waveHeight}מ</p>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>תנאים:</strong> מעולים לגלישה! 🏄‍♂️</p>
                  <p style="color: #28a745; font-weight: bold;">זמן מושלם לקחת את הגלשן ולצאת לגלים!</p>
                </div>
                <p style="color: #6c757d; font-size: 14px; text-align: center;">
                  נשלח על ידי טלי על הגל - אפליקציית תחזית הגלישה של ישראל
                </p>
              </div>
            </div>
          `,
          text: `שלום ${nickname}!\n\nתנאי גלישה מעולים ב${beachName}!\nגובה גלים: ${conditions.waveHeight}מ\nזמן מושלם לגלוש! 🏄‍♂️\n\n- טלי על הגל`
        },
        good: {
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl;">
              <div style="background: linear-gradient(135deg, #17a2b8, #138496); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0;">🌊 תנאי גלישה טובים!</h1>
              </div>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 18px; margin-bottom: 20px;">שלום ${nickname}!</p>
                <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-right: 4px solid #17a2b8;">
                  <h2 style="color: #17a2b8; margin-top: 0;">${beachName}</h2>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>גובה הגלים:</strong> ${conditions.waveHeight}מ</p>
                  <p style="font-size: 16px; margin: 10px 0;"><strong>תנאים:</strong> טובים לגלישה! 🏄‍♀️</p>
                  <p style="color: #17a2b8; font-weight: bold;">זמן נהדר לצאת לגלים!</p>
                </div>
                <p style="color: #6c757d; font-size: 14px; text-align: center;">
                  נשלח על ידי טלי על הגל - אפליקציית תחזית הגלישה של ישראל
                </p>
              </div>
            </div>
          `,
          text: `שלום ${nickname}!\n\nתנאי גלישה טובים ב${beachName}!\nגובה גלים: ${conditions.waveHeight}מ\nזמן נהדר לצאת לגלים! 🏄‍♀️\n\n- טלי על הגל`
        }
      }
    };

    const subject = subjects[language][conditions.suitability] || subjects.en[conditions.suitability] || `🌊 Wave Update for ${beachName}`;
    const content = messages[language][conditions.suitability] || messages.en[conditions.suitability] || {
      html: `<p>Wave update for ${beachName}: ${conditions.waveHeight}m waves</p>`,
      text: `Wave update for ${beachName}: ${conditions.waveHeight}m waves`
    };

    return await this.sendEmail(userEmail, subject, content.html, content.text);
  }

  async sendTestMessage(email, language = 'en', nickname = 'Wave Rider') {
    const subjects = {
      en: '🌊 Welcome to Tali On The Wave!',
      he: '🌊 ברוכים הבאים לטלי על הגל!'
    };

    const messages = {
      en: {
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">🌊 Welcome to Tali On The Wave!</h1>
            </div>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px; margin-bottom: 20px;">Hello ${nickname}!</p>
              <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <p style="font-size: 16px;">Your email notifications are now active! 🏄‍♀️</p>
                <p style="font-size: 16px;">You'll receive alerts when surf conditions are excellent or good at your favorite beaches.</p>
                <p style="font-size: 16px; margin-bottom: 0;">Happy surfing!</p>
              </div>
              <p style="color: #6c757d; font-size: 14px; text-align: center;">
                Sent by Tali On The Wave - Israel's Surf Forecast App
              </p>
            </div>
          </div>
        `,
        text: `Hello ${nickname}!\n\nWelcome to Tali On The Wave! Your email notifications are now active. 🏄‍♀️\n\nHappy surfing!\n\n- Tali On The Wave`
      },
      he: {
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl;">
            <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0;">🌊 ברוכים הבאים לטלי על הגל!</h1>
            </div>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px; margin-bottom: 20px;">שלום ${nickname}!</p>
              <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <p style="font-size: 16px;">התראות האימייל שלכם פעילות כעת! 🏄‍♀️</p>
                <p style="font-size: 16px;">תקבלו התראות כאשר תנאי הגלישה מעולים או טובים בחופים המועדפים עליכם.</p>
                <p style="font-size: 16px; margin-bottom: 0;">גלישה מהנה!</p>
              </div>
              <p style="color: #6c757d; font-size: 14px; text-align: center;">
                נשלח על ידי טלי על הגל - אפליקציית תחזית הגלישה של ישראל
              </p>
            </div>
          </div>
        `,
        text: `שלום ${nickname}!\n\nברוכים הבאים לטלי על הגל! התראות האימייל שלכם פעילות כעת. 🏄‍♀️\n\nגלישה מהנה!\n\n- טלי על הגל`
      }
    };

    return await this.sendEmail(
      email,
      subjects[language],
      messages[language].html,
      messages[language].text
    );
  }

  async sendMultipleBeachAlerts(userEmail, alerts, language = 'en', nickname = 'Wave Rider') {
    if (!alerts || alerts.length === 0) return { success: false, error: 'No alerts to send' };

    const subjects = {
      en: `🌊 Surf Alert: ${alerts.length} Beach${alerts.length > 1 ? 'es' : ''} with Great Conditions!`,
      he: `🌊 התראת גלישה: ${alerts.length} חופ${alerts.length > 1 ? 'ים' : ''} עם תנאים מעולים!`
    };

    const htmlContent = this.generateMultiBeachAlertHtml(alerts, language, nickname);
    const textContent = this.generateMultiBeachAlertText(alerts, language, nickname);

    return await this.sendEmail(userEmail, subjects[language], htmlContent, textContent);
  }

  generateMultiBeachAlertHtml(alerts, language, nickname) {
    const isHebrew = language === 'he';
    const direction = isHebrew ? 'rtl' : 'ltr';
    const borderSide = isHebrew ? 'border-right' : 'border-left';

    const title = isHebrew ? 'התראות גלישה מרובות!' : 'Multiple Surf Alerts!';
    const greeting = isHebrew ? `שלום ${nickname}!` : `Hello ${nickname}!`;
    const intro = isHebrew
      ? 'יש לנו עדכונים נהדרים עבורכם מחופים מרובים:'
      : 'We have great updates for you from multiple beaches:';

    const beachCards = alerts.map(alert => {
      const conditionText = isHebrew ?
        (alert.conditions.suitability === 'excellent' ? 'מעולים לגלישה!' : 'טובים לגלישה!') :
        (alert.conditions.suitability === 'excellent' ? 'Excellent for surfing!' : 'Good for surfing!');

      const waveHeightLabel = isHebrew ? 'גובה הגלים:' : 'Wave Height:';
      const conditionsLabel = isHebrew ? 'תנאים:' : 'Conditions:';

      const color = alert.conditions.suitability === 'excellent' ? '#28a745' : '#17a2b8';

      return `
        <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; ${borderSide}: 4px solid ${color};">
          <h3 style="color: ${color}; margin-top: 0;">${alert.beachName}</h3>
          <p style="font-size: 16px; margin: 10px 0;"><strong>${waveHeightLabel}</strong> ${alert.conditions.waveHeight}m</p>
          <p style="font-size: 16px; margin: 10px 0;"><strong>${conditionsLabel}</strong> ${conditionText}</p>
        </div>
      `;
    }).join('');

    const footer = isHebrew ?
      'נשלח על ידי טלי על הגל - אפליקציית תחזית הגלישה של ישראל' :
      'Sent by Tali On The Wave - Israel\'s Surf Forecast App';

    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: ${direction};">
        <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">🌊 ${title}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 18px; margin-bottom: 20px;">${greeting}</p>
          <p style="font-size: 16px; margin-bottom: 20px;">${intro}</p>
          ${beachCards}
          <p style="color: #6c757d; font-size: 14px; text-align: center;">
            ${footer}
          </p>
        </div>
      </div>
    `;
  }

  generateMultiBeachAlertText(alerts, language, nickname) {
    const isHebrew = language === 'he';

    const greeting = isHebrew ? `שלום ${nickname}!` : `Hello ${nickname}!`;
    const intro = isHebrew
      ? 'יש לנו עדכונים נהדרים עבורכם מחופים מרובים:'
      : 'We have great updates for you from multiple beaches:';

    const beachList = alerts.map(alert => {
      const conditionText = isHebrew ?
        (alert.conditions.suitability === 'excellent' ? 'מעולים לגלישה!' : 'טובים לגלישה!') :
        (alert.conditions.suitability === 'excellent' ? 'Excellent for surfing!' : 'Good for surfing!');

      const waveHeight = isHebrew ? `גובה גלים: ${alert.conditions.waveHeight}מ` : `Wave height: ${alert.conditions.waveHeight}m`;

      return `\n• ${alert.beachName}\n  ${waveHeight}\n  ${conditionText}`;
    }).join('');

    const signature = isHebrew ? '- טלי על הגל' : '- Tali On The Wave';

    return `${greeting}\n\n${intro}${beachList}\n\n${signature}`;
  }
}

module.exports = new EmailService();