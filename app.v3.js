"use strict";
(function () {
  const DATA = window.AI_PARTNER;
  const QS = DATA.QUESTIONS;
  const PERSONAS = DATA.PERSONAS;
  const ORDER = DATA.PERSONA_ORDER;
  const KEY = "ai-partner-2026.v1.last";
  const LETTER = "ABCD";
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  let picks = [];
  let cur = 0;
  let busy = false;

  function gate(ms, fn) {
    let t = -Infinity;
    return function () {
      const n = performance.now();
      if (n - t < ms) return;
      t = n;
      fn();
    };
  }

  function show(id) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("on", el.id === id));
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function scoreOf(answerIdxs) {
    const scores = {};
    ORDER.forEach((id) => (scores[id] = 0));
    answerIdxs.forEach((optIdx, qi) => {
      const opt = QS[qi].options[optIdx];
      if (!opt) return;
      Object.keys(opt.s).forEach((pid) => {
        scores[pid] = (scores[pid] || 0) + opt.s[pid];
      });
    });
    let top = ORDER[0];
    let best = -1;
    ORDER.forEach((id) => {
      if (scores[id] > best) {
        best = scores[id];
        top = id;
      }
    });
    const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
    const fit = {};
    ORDER.forEach((id) => {
      fit[id] = Math.round((scores[id] / total) * 100);
    });
    const maxRaw = Math.max(...ORDER.map((id) => scores[id]), 1);
    const rank = ORDER.map((id) => ({
      id,
      name: PERSONAS[id].name,
      score: scores[id],
      pct: Math.round((scores[id] / maxRaw) * 100)
    })).sort((a, b) => b.score - a.score || ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    rank.forEach((item, idx) => {
      item.isTie = idx > 0 && item.score === maxRaw;
    });
    const hasTie = rank.some((item) => item.isTie);
    return { top, scores, fit, rank, hasTie, persona: PERSONAS[top] };
  }

  function saveLast(idxs) {
    try {
      localStorage.setItem(KEY, JSON.stringify(idxs));
    } catch (_) {}
  }

  function loadLast() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || arr.length !== QS.length) return null;
      if (!arr.every((n) => Number.isInteger(n) && n >= 0 && n < 4)) return null;
      return arr;
    } catch (_) {
      return null;
    }
  }

  function renderQ() {
    const q = QS[cur];
    $("qtip").textContent = q.tip;
    $("qtitle").textContent = q.q;
    $("ptext").textContent = cur + 1 + " / " + QS.length;
    $("pbar").style.width = ((cur + 1) / QS.length) * 100 + "%";
    const box = $("opts");
    box.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      btn.setAttribute("role", "option");
      btn.innerHTML =
        '<span class="opt-mark">' +
        LETTER[i] +
        '</span><span class="opt-text" data-raw=""></span>';
      const txt = btn.querySelector(".opt-text");
      txt.dataset.raw = opt.t;
      txt.textContent = opt.t;
      btn.onclick = () => pick(i, btn);
      box.appendChild(btn);
    });
    reflowQuizOptions();
  }

  function pick(i, btn) {
    if (busy) return;
    busy = true;
    btn.classList.add("is-picked");
    picks[cur] = i;
    const delay = reduceMotion ? 80 : 220;
    setTimeout(() => {
      if (cur < QS.length - 1) {
        cur += 1;
        busy = false;
        renderQ();
      } else {
        busy = false;
        finish();
      }
    }, delay);
  }

  function finish() {
    saveLast(picks.slice());
    const r = scoreOf(picks);
    show("result");
    paintResult(r);
    drawShare(r).catch(() => {
      $("shareHint").textContent = "分享图生成失败，可以直接截图保存";
    });
  }

  function paintResult(r) {
    const p = r.persona;
    $("resName").textContent = p.name;
    $("resTagline").textContent = p.tagline;
    $("resBlurb").textContent = p.blurb;
    $("resBlurb").dataset.raw = p.blurb;
    $("resYear").dataset.raw = p.yearNote;
    $("resTagline").dataset.raw = p.tagline;
    $("resYear").textContent = p.yearNote;
    $("resMeta").textContent = "8 题 · 6 种人格";
    const tags = $("resTags");
    tags.innerHTML = "";
    p.tags.forEach((t) => {
      const s = document.createElement("span");
      s.textContent = t;
      tags.appendChild(s);
    });
    const list = $("rankList");
    list.innerHTML = "";
    r.rank.forEach((item) => {
      const li = document.createElement("li");
      li.className = "rank-item";
      const label = item.isTie ? "并列" : item.pct + "%";
      li.innerHTML =
        '<span class="rank-name">' +
        item.name +
        '</span><span class="rank-bar"><span class="rank-fill"></span></span><span class="rank-pct">' +
        label +
        "</span>";
      list.appendChild(li);
      const fill = li.querySelector(".rank-fill");
      fill.style.width = item.pct + "%";
    });
    const tieNote = $("rankTieNote");
    if (tieNote) tieNote.hidden = !r.hasTie;
    reflowResultText();
  }

  // ---------- 中文断行（避头尾 + 不留孤行）----------
  const NO_LINE_START = "。，、；：！？）》」』】〕〉”’…—～·,.;:!?)]}%";
  const NO_LINE_END = "（《「『【〔〈“‘([{";
  const isLatin = (ch) => /[A-Za-z0-9.%+\-]/.test(ch);
  function tokenize(text) {
    const toks = [];
    for (const ch of Array.from(text)) {
      const prev = toks[toks.length - 1];
      if (prev && isLatin(ch) && isLatin(prev[prev.length - 1]) && ch !== " ") { toks[toks.length - 1] = prev + ch; continue; }
      if (prev && NO_LINE_START.includes(ch)) { toks[toks.length - 1] = prev + ch; continue; }
      if (prev && NO_LINE_END.includes(prev[prev.length - 1])) { toks[toks.length - 1] = prev + ch; continue; }
      if (prev && ch === " ") { toks[toks.length - 1] = prev + ch; continue; }
      toks.push(ch);
    }
    return toks;
  }
  function coreLen(s) { return Array.from(s.replace(/[\s。，、；：！？）》」』】…·,.;:!?)]/g, "")).length; }

  function breakLines(text, maxW, measure, minLast) {
    const minTail = minLast || 3;
    const toks = tokenize(text);
    const lines = [];
    let curLine = "";
    const SOFT = "，。；：！？、";
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i];
      if (curLine && measure(curLine + tk) > maxW) {
        const ct = tokenize(curLine);
        let cut = -1;
        for (let k = ct.length - 1; k >= 1; k--) {
          const e = ct[k - 1].replace(/\s+$/, "");
          if (SOFT.includes(e[e.length - 1]) && coreLen(ct.slice(0, k).join("")) >= 4) { cut = k; break; }
        }
        if (cut > 0 && coreLen(ct.slice(cut).join("") + tk) >= 2) {
          lines.push(ct.slice(0, cut).join("").replace(/\s+$/, ""));
          curLine = ct.slice(cut).join("").replace(/^\s+/, "") + tk;
        } else {
          lines.push(curLine.replace(/\s+$/, ""));
          curLine = tk.replace(/^\s+/, "");
        }
      } else {
        curLine += tk;
      }
    }
    if (curLine) lines.push(curLine);
    // 孤行修补：末行实字数少于 minTail 时，从上一行末尾匀词下来
    for (let guard = 0; guard < 6 && lines.length > 1; guard++) {
      const last = lines[lines.length - 1];
      if (coreLen(last) >= minTail) break;
      const prevToks = tokenize(lines[lines.length - 2]);
      if (prevToks.length < 3) break;
      const moved = prevToks.pop();
      const newPrev = prevToks.join("");
      if (coreLen(newPrev) < 4) break;
      const candidate = moved.replace(/\s+$/, "") + last;
      if (measure(candidate) > maxW) break;
      lines[lines.length - 2] = newPrev.replace(/\s+$/, "");
      lines[lines.length - 1] = candidate;
    }
    return lines.map((l) => l.replace(/\s+$/, ""));
  }

  const _mctx = document.createElement("canvas").getContext("2d");
  function balanceDom(el, minLast) {
    if (el.dataset.raw == null) {
      if (!el.textContent.trim() || el.textContent.trim() === "—") return;
      el.dataset.raw = el.textContent;
    }
    const text = el.dataset.raw;
    const cs = getComputedStyle(el);
    const maxW = el.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    if (maxW <= 0) return;
    _mctx.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    const ls = parseFloat(cs.letterSpacing) || 0;
    const measure = (s) => _mctx.measureText(s).width + ls * Array.from(s).length;
    const lines = breakLines(text, maxW, measure, minLast || 3);
    el.textContent = "";
    lines.forEach((l, i) => {
      if (i) el.appendChild(document.createElement("br"));
      el.appendChild(document.createTextNode(l));
    });
  }

  function reflowResultText() {
    ["resTagline", "resBlurb", "resYear"].forEach((id) => { const el = $(id); if (el) balanceDom(el, 3); });
  }
  function reflowQuizOptions() {
    document.querySelectorAll("#opts .opt-text").forEach((el) => balanceDom(el, 3));
  }
  function reflowAll() {
    reflowResultText();
    reflowQuizOptions();
  }
  let _rt = 0;
  window.addEventListener("resize", () => { clearTimeout(_rt); _rt = setTimeout(reflowAll, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reflowAll);

  function getLines(ctx, text, maxW, maxLines) {
    let lines = breakLines(text, maxW, (s) => ctx.measureText(s).width, 3);
    if (maxLines && lines.length > maxLines) lines = lines.slice(0, maxLines);
    return lines;
  }

  function drawLines(ctx, lines, x, y, lh) {
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length * lh;
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  async function drawShare(r) {
    const p = r.persona;
    const c = $("cv");
    const ctx = c.getContext("2d");
    const W = 1080;
    const H = 1440;
    const PAD = 64;
    const CW = W - PAD * 2; // 952
    const INNER_X = PAD + 40; // 104
    const INNER_W = CW - 80; // 872
    const acc = "#1a5c4a";
    const SANS =
      '-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
    const SERIF = '"Noto Serif SC","Songti SC","Source Han Serif SC",serif';

    ctx.fillStyle = "#f7f5f0";
    ctx.fillRect(0, 0, W, H);

    // Header
    ctx.fillStyle = "#1f1c18";
    ctx.font = "600 28px " + SANS;
    ctx.fillText("2026 · AI 搭子人格", PAD, 80);
    ctx.fillStyle = "#6f685c";
    ctx.font = "500 24px " + SANS;
    ctx.textAlign = "right";
    ctx.fillText("8 题 · 6 种人格", W - PAD, 80);
    ctx.textAlign = "left";
    ctx.strokeStyle = "#e2ddd2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, 108);
    ctx.lineTo(W - PAD, 108);
    ctx.stroke();

    // Measure Hero Card contents first for tight, balanced height
    ctx.font = "500 34px " + SERIF;
    const tagLines = getLines(ctx, p.tagline, INNER_W, 2);
    ctx.font = "400 30px " + SANS;
    const blurbLines = getLines(ctx, p.blurb, INNER_W, 4);

    const heroY = 136;
    const kickerY = heroY + 58;
    const nameY = heroY + 166;
    const taglineY = nameY + 58;
    const tagsY = taglineY + (tagLines.length - 1) * 44 + 34;
    const blurbY = tagsY + 44 + 54;
    const blurbBottom = blurbY + (blurbLines.length - 1) * 44;
    const heroH = blurbBottom - heroY + 46;

    // Hero Card
    ctx.fillStyle = "#ffffff";
    rr(ctx, PAD, heroY, CW, heroH, 12);
    ctx.fill();
    ctx.strokeStyle = "#e2ddd2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = acc;
    ctx.font = "600 24px " + SANS;
    ctx.fillText("你的 AI 搭子人格", INNER_X, kickerY);

    ctx.fillStyle = "#12100e";
    ctx.font = "600 92px " + SERIF;
    ctx.fillText(p.name, INNER_X - 4, nameY);

    ctx.fillStyle = "#6f685c";
    ctx.font = "500 34px " + SERIF;
    drawLines(ctx, tagLines, INNER_X, taglineY, 44);

    let tx = INNER_X;
    ctx.font = "500 24px " + SANS;
    p.tags.forEach((t) => {
      const tw = ctx.measureText(t).width + 32;
      ctx.fillStyle = "#efece4";
      rr(ctx, tx, tagsY, tw, 44, 4);
      ctx.fill();
      ctx.fillStyle = "#4f493f";
      ctx.fillText(t, tx + 16, tagsY + 30);
      tx += tw + 12;
    });

    ctx.fillStyle = "#342f28";
    ctx.font = "400 30px " + SANS;
    drawLines(ctx, blurbLines, INNER_X, blurbY, 44);

    // Year Note Card
    const noteY = heroY + heroH + 24;
    ctx.font = "500 32px " + SERIF;
    const noteLines = getLines(ctx, p.yearNote, INNER_W, 2);
    const noteLabelY = noteY + 50;
    const noteTextY = noteLabelY + 50;
    const noteBottom = noteTextY + (noteLines.length - 1) * 44;
    const noteH = noteBottom - noteY + 42;

    ctx.fillStyle = "#ffffff";
    rr(ctx, PAD, noteY, CW, noteH, 12);
    ctx.fill();
    ctx.strokeStyle = "#e2ddd2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#6f685c";
    ctx.font = "600 24px " + SANS;
    ctx.fillText("给 2026 的一句", INNER_X, noteLabelY);

    ctx.fillStyle = "#1f1c18";
    ctx.font = "500 32px " + SERIF;
    drawLines(ctx, noteLines, INNER_X, noteTextY, 44);

    // Footer geometry (with or without QR)
    const qr = window.AI_PARTNER_QR;
    const hasQR = Boolean(qr && qr.size && Array.isArray(qr.rows) && qr.rows.length === qr.size);
    const mod = 6;
    const qz = 4 * mod; // 24px quiet zone (>= 4 modules)
    const boxSize = hasQR ? qr.size * mod + qz * 2 : 0; // 222px
    const footDivY = hasQR ? H - 48 - boxSize - 28 : H - 104;

    // Rank Bars centered vertically in remaining space between note and footer
    const rankBlockH = 38 + 4 * 48; // 230px
    const availTop = noteY + noteH;
    const availSpace = footDivY - availTop;
    let y = availTop + Math.max(24, Math.round((availSpace - rankBlockH) / 2) + 12);

    ctx.fillStyle = "#6f685c";
    ctx.font = "600 24px " + SANS;
    ctx.fillText("人格倾向", PAD, y);
    if (r.hasTie) {
      ctx.font = "500 20px " + SANS;
      ctx.textAlign = "right";
      ctx.fillText("最高分并列 · 主结果按顺位取首位", W - PAD, y);
      ctx.textAlign = "left";
    }
    y += 38;
    const barX = 280;
    const barW = W - barX - PAD - 84;
    r.rank.slice(0, 4).forEach((item) => {
      ctx.fillStyle = "#4f493f";
      ctx.font = "500 26px " + SANS;
      ctx.fillText(item.name, PAD, y + 24);
      ctx.fillStyle = "#e2ddd2";
      rr(ctx, barX, y + 10, barW, 12, 4);
      ctx.fill();
      if (item.pct > 0) {
        ctx.fillStyle = acc;
        rr(ctx, barX, y + 10, Math.max(12, (barW * item.pct) / 100), 12, 4);
        ctx.fill();
      }
      ctx.fillStyle = "#6f685c";
      ctx.font = "500 24px " + SANS;
      ctx.textAlign = "right";
      ctx.fillText(item.isTie ? "并列" : item.pct + "%", W - PAD, y + 24);
      ctx.textAlign = "left";
      y += 48;
    });

    // Footer divider
    ctx.strokeStyle = "#e2ddd2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, footDivY);
    ctx.lineTo(W - PAD, footDivY);
    ctx.stroke();

    if (hasQR) {
      const boxX = W - PAD - boxSize;
      const boxY = H - 48 - boxSize;

      // Left copy aligned with PAD
      ctx.fillStyle = "#1f1c18";
      ctx.font = "600 30px " + SANS;
      ctx.fillText("扫码测你的 AI 搭子人格", PAD, boxY + 76);

      ctx.fillStyle = acc;
      ctx.font = "500 26px " + SANS;
      ctx.fillText("ai-partner.grokko.de5.net", PAD, boxY + 124);

      ctx.fillStyle = "#6f685c";
      ctx.font = "400 22px " + SANS;
      ctx.fillText("纯本地运行 · 不上传对话 · 可改题重测", PAD, boxY + 172);

      // Crisp QR frame & modules (integer coordinates, no anti-aliasing)
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#ffffff";
      rr(ctx, boxX, boxY, boxSize, boxSize, 8);
      ctx.fill();
      ctx.strokeStyle = "#e2ddd2";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#12100e";
      const ox = Math.round(boxX + qz);
      const oy = Math.round(boxY + qz);
      for (let row = 0; row < qr.size; row++) {
        const line = qr.rows[row];
        for (let col = 0; col < qr.size; col++) {
          if (line[col] === "1") {
            ctx.fillRect(ox + col * mod, oy + row * mod, mod, mod);
          }
        }
      }
      ctx.restore();
    } else {
      ctx.fillStyle = "#6f685c";
      ctx.font = "500 24px " + SANS;
      ctx.fillText("纯本地运行 · 不上传对话 · 可改题重测", PAD, H - 48);
    }

    const url = c.toDataURL("image/png");
    $("shareImg").src = url;
    $("dl").href = url;
    $("shareHint").textContent = "也可以长按上方图片保存，或点击按钮下载";
  }

  // events
  $("startBtn").onclick = gate(400, () => {
    picks = [];
    cur = 0;
    busy = false;
    show("quiz");
    renderQ();
  });

  $("backCover").onclick = gate(300, () => { refreshLastBtn(); show("cover"); });
  $("againBtn").onclick = gate(400, () => {
    picks = [];
    cur = 0;
    busy = false;
    refreshLastBtn();
    show("cover");
  });

  function refreshLastBtn() {
    $("lastBtn").hidden = !loadLast();
  }
  refreshLastBtn();
  $("lastBtn").onclick = gate(400, () => {
    const last = loadLast();
    if (!last) { refreshLastBtn(); return; }
    picks = last.slice();
    const r = scoreOf(picks);
    show("result");
    paintResult(r);
    drawShare(r).catch(() => {
      $("shareHint").textContent = "分享图生成失败，可以直接截图保存";
    });
  });

  // expose for audit states
  window.__AI_PARTNER_DEBUG = {
    scoreOf,
    showResult(idxs) {
      picks = idxs.slice();
      saveLast(picks);
      const r = scoreOf(picks);
      show("result");
      paintResult(r);
      return drawShare(r);
    }
  };
})();
