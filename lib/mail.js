import { L, dateList, money } from './i18n.js';

export function message(r, program, site) {
  const t = L.ar;
  const rows = [
    ['رقم الطلب', r.ref], ['الاسم', r.name], ['الهاتف', r.phone], ['الولاية', r.city],
    ['البرنامج', program?.name.ar ?? r.program], ['الذهاب', r.departure ? dateList([r.departure], 'ar') : 'غير محدد'],
    ['الفندق', r.hotel], ['الغرفة', t.rooms[r.room]], ['عدد الأشخاص', r.people], ['المجموع التقديري', money(r.total, 'ar', site.currency)],
    ['الجواز', t.passport[r.passport]], ['لغة المعتمر', r.lang === 'fr' ? 'الفرنسية' : 'العربية'], ['ملاحظات', r.notes || 'لا توجد'],
  ];
  return {
    subject: `طلب عمرة جديد ${r.ref}: ${r.name}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nلوحة الإدارة: ${site.url}/admin\n`,
  };
}

export function visaMessage(r, site) {
  const rows = [
    ['رقم الطلب', r.ref], ['التأشيرة', r.visa_name], ['الاسم', r.name], ['الهاتف', r.phone], ['الولاية', r.city], ['عدد الأشخاص', r.people],
    ['تاريخ السفر', r.travel_date ? dateList([r.travel_date], 'ar') : 'غير محدد'], ['الوثائق المرفقة', r.files ? `${r.files} (تجدها في لوحة الإدارة)` : 'لا توجد'], ['لغة الزبون', r.lang === 'fr' ? 'الفرنسية' : 'العربية'], ['ملاحظات', r.notes || 'لا توجد'],
  ];
  return {
    subject: `طلب تأشيرة جديد ${r.ref}: ${r.name}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nلوحة الإدارة: ${site.url}/admin/visa-requests\n`,
  };
}

/**
 * The sending account from the environment: a Gmail address with an app password,
 * or any SMTP server. Google shows app passwords in groups separated by spaces.
 */
export function mailAccount({ GMAIL_USER, GMAIL_APP_PASSWORD, SMTP_URL, MAIL_FROM }) {
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    const auth = { user: GMAIL_USER.trim(), pass: GMAIL_APP_PASSWORD.replace(/\s/g, '') };
    return { from: auth.user, smtp: { host: 'smtp.gmail.com', port: 465, secure: true, auth } };
  }
  return SMTP_URL && MAIL_FROM ? { from: MAIL_FROM, smtp: SMTP_URL } : null;
}

/**
 * Returns flush(): emails every registration and visa request not emailed yet.
 * A failure leaves it unsent, so the next flush tries it again.
 */
export function createNotifier({ db, site, transport, from }) {
  let running = false;
  return async function flush() {
    if (running) return;
    running = true;
    try {
      for (let batch; (batch = await db.unsent()).length;) {
        const programs = await db.programs();
        for (const r of batch) {
          await transport.sendMail({ from, to: site.email, ...message(r, programs.find((p) => p.id === r.program), site) });
          await db.markSent(r.id);
          console.log(`registration ${r.ref} emailed`);
        }
      }
      for (let batch; (batch = await db.unsentVisaRequests()).length;) {
        for (const r of batch) {
          await transport.sendMail({ from, to: site.email, ...visaMessage(r, site) });
          await db.markVisaRequestSent(r.id);
          console.log(`visa request ${r.ref} emailed`);
        }
      }
    } catch (e) {
      console.error('registration email failed, will retry:', e.message);
    } finally {
      running = false;
    }
  };
}
