/* Kabani Safaris: puts the signer's clean signature into the agreement PDF and adds a record page.
   Works in the browser and in Node (pass the pdf-lib module as the first argument).
   The signature box is found from the PDF's own fill-in field "partner_signature", so any version of the agreement
   that has the field can be signed without extra set-up. */
(function (root) {
  'use strict';
  async function stamp(PDFLib, originalBytes, o) {
    var PDFDocument = PDFLib.PDFDocument, StandardFonts = PDFLib.StandardFonts, rgb = PDFLib.rgb;
    var doc = await PDFDocument.load(originalBytes);
    var form = doc.getForm();
    var font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
    var ink = rgb(0.102, 0.2, 0.267), grey = rgb(0.42, 0.39, 0.34);
    var clean = function (s) { return String(s == null ? '' : s).replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '?'); };

    var sigField = form.getTextField('partner_signature');
    var widget = sigField.acroField.getWidgets()[0], r = widget.getRectangle();
    var page = doc.getPages().filter(function (p) { return p.ref === widget.P(); })[0] || doc.getPages()[doc.getPageCount() - 1];
    var img = await doc.embedPng(o.png);
    var k = Math.min((r.width - 8) / img.width, (r.height - 6) / img.height);
    page.drawImage(img, { x: r.x + 4, y: r.y + 3, width: img.width * k, height: img.height * k });

    /* the generator escapes the fields' text style in a way pdf-lib cannot read, so set it again here */
    form.getFields().forEach(function (f) { f.acroField.setDefaultAppearance('/Helv 9 Tf 0.165 g'); });
    function put(name, text, size) { var f = form.getTextField(name); f.acroField.setDefaultAppearance('/Helv ' + size + ' Tf 0.165 g'); f.setText(clean(text)); }
    if (o.title) put('partner_title', o.title, 9);
    var dp = clean(o.dateShort + ', ' + o.place), dw = form.getTextField('partner_date_place').acroField.getWidgets()[0].getRectangle().width - 6;
    put('partner_date_place', dp, Math.max(5.5, Math.min(8, dw / font.widthOfTextAtSize(dp, 1))));
    form.flatten();

    /* the record page */
    var p = doc.addPage([595.28, 841.89]), y = 780, x = 56;
    p.drawRectangle({ x: 0, y: 770, width: 595.28, height: 72, color: ink });
    p.drawText('SIGNATURE RECORD', { x: x, y: 800, size: 16, font: bold, color: rgb(1, 1, 1) });
    p.drawText('Kabani Consulting \u2014 ' + clean(o.docTitle), { x: x, y: 782, size: 9, font: font, color: rgb(0.93, 0.89, 0.83) });
    y = 736;
    function row(label, value) {
      p.drawText(clean(label), { x: x, y: y, size: 8.5, font: bold, color: ink });
      var words = clean(value).split(' '), line = '', ys = y, width = 305;
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (font.widthOfTextAtSize(t, 9) > width && line) { p.drawText(line, { x: x + 175, y: ys, size: 9, font: font, color: rgb(0.17, 0.17, 0.17) }); ys -= 12; line = w; } else line = t;
      });
      p.drawText(line, { x: x + 175, y: ys, size: 9, font: font, color: rgb(0.17, 0.17, 0.17) });
      y = ys - 20;
    }
    o.record.forEach(function (rw) { row(rw[0], rw[1]); });
    y -= 6;
    p.drawText(clean(o.note), { x: x, y: y, size: 8, font: font, color: grey, maxWidth: 480, lineHeight: 11 });
    doc.setTitle(o.docTitle + ' (signed)'); doc.setKeywords(['signed']); doc.setProducer('Kabani Safaris signing demo');
    return doc.save();
  }
  root.KabaniSignPdf = { stamp: stamp };
  if (typeof module !== 'undefined') module.exports = root.KabaniSignPdf;
})(typeof window !== 'undefined' ? window : globalThis);
