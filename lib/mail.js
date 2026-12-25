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

/**
 * Returns flush(): emails every registration not emailed yet. A failure leaves
 * the registration unsent, so the next flush tries it again.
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
        }
      }
    } catch (e) {
      console.error('registration email failed, will retry:', e.message);
    } finally {
      running = false;
    }
  };
}
