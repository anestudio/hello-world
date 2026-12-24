# الهوية البصرية / Charte graphique

- `charte-graphique.pdf`: دليل الهوية
- `logo/`: SVG للطباعة، PNG شفاف للاستعمال اليومي
- `templates/`: منشورات، ستوري، غلاف وصورة فيسبوك
- `print/business-card.pdf`: بطاقة 85×55 مم مع 3 مم للقص (RGB، المطبعة تحوّله إلى CMYK)

## تغيير الاسم أو الهاتف
عدّل `config.json` (نصوص المنشورات في أعلى `src/build.js`) ثم:

    npm i playwright
    node src/build.js

`src/logo-shapes.json`: لوغو Addeche Travel الأصلي محوّل إلى فيكتور.

الخطوط: El Messiri و Alexandria برخصة OFL.
