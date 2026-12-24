# الهوية البصرية / Charte graphique

- `charte-graphique.pdf`: دليل الهوية
- `logo/`: SVG للطباعة، PNG شفاف للاستعمال اليومي
- `templates/`: منشورات، ستوري، غلاف وصورة فيسبوك
- `print/business-card.pdf`: بطاقة 85×55 مم مع 3 مم للقص (RGB، المطبعة تحوّله إلى CMYK)

## تغيير الاسم أو الهاتف
عدّل `config.json` (نصوص المنشورات في أعلى `src/build.js`) ثم:

    pip install fonttools uharfbuzz brotli && npm i playwright
    python3 src/wordmark.py && node src/build.js

الخطوط: Reem Kufi و Alexandria برخصة OFL.
