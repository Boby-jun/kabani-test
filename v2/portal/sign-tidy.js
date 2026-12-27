/* Kabani Safaris: tidies a signature with fixed rules (no AI redrawing).
   tidyDrawing(strokes, W, H, smooth, bold): strokes are [[x, y, t], ...] with x and y as fractions of a W by H box.
   tidyPhoto(img, bold): a photo of a signature on paper. Both return a canvas with a transparent background, or null. */
(function (root) {
  'use strict';
  var INK = '#1A3344';
  /* ---- tidy a drawing: fixed rules (dedupe, smooth, round the corners, taper the ends, even thickness) ---- */
  function dedupe(p, min) {
    var r = [p[0]];
    for (var i = 1; i < p.length; i++) { var q = r[r.length - 1]; if (Math.hypot(p[i][0] - q[0], p[i][1] - q[1]) >= min) r.push(p[i]); }
    var last = p[p.length - 1], q2 = r[r.length - 1];
    if (r.length > 1 && (q2[0] !== last[0] || q2[1] !== last[1])) r.push(last);
    return r;
  }
  function average(p) {
    if (p.length < 3) return p;
    var r = [p[0]];
    for (var i = 1; i < p.length - 1; i++) r.push([(p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4]);
    r.push(p[p.length - 1]); return r;
  }
  function chaikin(p) {
    var r = [p[0]];
    for (var i = 0; i < p.length - 1; i++) {
      r.push([.75 * p[i][0] + .25 * p[i + 1][0], .75 * p[i][1] + .25 * p[i + 1][1]], [.25 * p[i][0] + .75 * p[i + 1][0], .25 * p[i][1] + .75 * p[i + 1][1]]);
    }
    r.push(p[p.length - 1]); return r;
  }
  function tidyDrawing(list, W, H, smooth, bold) {
    var base = W * [0, .0034, .0056, .0084][bold], S = 3, m = base * 2 + 4;
    var paths = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (s) {
      var p = dedupe(s.map(function (q) { return [q[0] * W, q[1] * H]; }), W * .002);
      for (var i = 0; i < smooth * 2; i++) p = average(p);
      if (p.length > 2) { p = chaikin(chaikin(p)); }
      paths.push(p);
      p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    });
    var c = document.createElement('canvas');
    c.width = Math.ceil((x1 - x0 + 2 * m) * S); c.height = Math.ceil((y1 - y0 + 2 * m) * S);
    var g = c.getContext('2d');
    g.scale(S, S); g.translate(m - x0, m - y0);
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    paths.forEach(function (p) {
      if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], base * .9, 0, 6.2832); g.fill(); return; }
      var cum = [0], i, L = 0;
      for (i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); cum.push(L); }
      var ramp = Math.min(L * .25, W * .03);
      for (i = 1; i < p.length; i++) {
        var k = ramp > 0 ? Math.min(1, Math.min(cum[i], L - cum[i]) / ramp) : 1;
        g.lineWidth = base * (.45 + .55 * k);
        g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke();
      }
    });
    return c;
  }

  /* ---- tidy a photo of paper: even out the light, keep only the ink, drop specks, crop ---- */
  function tidyPhoto(img, bold) {
    var s = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
    var w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s), n = w * h, i, x, y;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    var px = g.getImageData(0, 0, w, h).data, gray = new Uint8ClampedArray(n);
    for (i = 0; i < n; i++) gray[i] = .299 * px[4 * i] + .587 * px[4 * i + 1] + .114 * px[4 * i + 2];
    /* paper brightness per block (90th percentile), smoothly interpolated */
    var B = Math.max(24, Math.round(Math.max(w, h) / 18)), gx = Math.ceil(w / B), gy = Math.ceil(h / B), bg = new Float32Array(gx * gy);
    for (var cy = 0; cy < gy; cy++) for (var cx = 0; cx < gx; cx++) {
      var hist = new Uint32Array(256), cnt = 0;
      for (y = cy * B; y < Math.min(h, (cy + 1) * B); y++) for (x = cx * B; x < Math.min(w, (cx + 1) * B); x++) { hist[gray[y * w + x]]++; cnt++; }
      var acc = 0, v = 255; for (i = 0; i < 256; i++) { acc += hist[i]; if (acc >= cnt * .9) { v = i; break; } }
      bg[cy * gx + cx] = Math.max(v, 1);
    }
    function bgAt(px_, py_) {
      var fx = Math.min(gx - 1, Math.max(0, px_ / B - .5)), fy = Math.min(gy - 1, Math.max(0, py_ / B - .5));
      var ix = Math.floor(fx), iy = Math.floor(fy), jx = Math.min(gx - 1, ix + 1), jy = Math.min(gy - 1, iy + 1), tx = fx - ix, ty = fy - iy;
      return (bg[iy * gx + ix] * (1 - tx) + bg[iy * gx + jx] * tx) * (1 - ty) + (bg[jy * gx + ix] * (1 - tx) + bg[jy * gx + jx] * tx) * ty;
    }
    var norm = new Uint8ClampedArray(n), nh = new Uint32Array(256);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var vv = Math.min(255, gray[y * w + x] * 255 / bgAt(x, y)); norm[y * w + x] = vv; nh[vv | 0]++; }
    /* Otsu threshold */
    var sum = 0, sumB = 0, wB = 0, best = 0, T = 128;
    for (i = 0; i < 256; i++) sum += i * nh[i];
    for (i = 0; i < 256; i++) { wB += nh[i]; if (!wB) continue; var wF = n - wB; if (!wF) break; sumB += i * nh[i]; var mB = sumB / wB, mF = (sum - sumB) / wF, bt = wB * wF * (mB - mF) * (mB - mF); if (bt > best) { best = bt; T = i; } }
    T = Math.min(T, 215);
    var soft = 14, alpha = new Float32Array(n), mask = new Uint8Array(n), mx = Math.round(w * .015), my = Math.round(h * .015);
    for (y = my; y < h - my; y++) for (x = mx; x < w - mx; x++) {
      var q = y * w + x, a = (T + soft - norm[q]) / (2 * soft);
      alpha[q] = a < 0 ? 0 : a > 1 ? 1 : a; if (norm[q] < T) mask[q] = 1;
    }
    /* drop specks of dust: pieces far smaller than the signature itself */
    var seen = new Uint8Array(n), stack = new Int32Array(n), inkTotal = 0;
    for (i = 0; i < n; i++) inkTotal += mask[i];
    var minArea = Math.max(20, Math.round(inkTotal * .004));
    for (i = 0; i < n; i++) {
      if (!mask[i] || seen[i]) continue;
      var sp = 0, list = [], idx; stack[sp++] = i; seen[i] = 1;
      while (sp) {
        idx = stack[--sp]; list.push(idx);
        var ix2 = idx % w, nb = [ix2 > 0 ? idx - 1 : -1, ix2 < w - 1 ? idx + 1 : -1, idx - w, idx + w];
        for (var k = 0; k < 4; k++) { var j = nb[k]; if (j >= 0 && j < n && mask[j] && !seen[j]) { seen[j] = 1; stack[sp++] = j; } }
      }
      if (list.length < minArea) list.forEach(function (j) { alpha[j] = 0; mask[j] = 0; });
    }
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (mask[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, ink = document.createElement('canvas'); ink.width = bw; ink.height = bh;
    var ig = ink.getContext('2d'), id = ig.createImageData(bw, bh);
    for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) { var o = 4 * (y * bw + x); id.data[o] = 26; id.data[o + 1] = 51; id.data[o + 2] = 68; id.data[o + 3] = Math.round(alpha[(y + y0) * w + x + x0] * 255); }
    ig.putImageData(id, 0, 0);
    var r = (bold - 1) * Math.max(1, bw / 450), m = Math.ceil(r) + 8;
    var out = document.createElement('canvas'); out.width = bw + 2 * m; out.height = bh + 2 * m;
    var og = out.getContext('2d');
    og.drawImage(ink, m, m);
    if (r > 0) for (var t = 0; t < 12; t++) { var an = t * Math.PI / 6; og.drawImage(ink, m + Math.cos(an) * r, m + Math.sin(an) * r); }
    return out;
  }
  root.KabaniSignTidy = { tidyDrawing: tidyDrawing, tidyPhoto: tidyPhoto };
})(window);
