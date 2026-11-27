/* Frida Meyhane — ortak site davranışları */
(function () {
  "use strict";

  var CFG = window.FRIDA_CONFIG || {};
  var doc = document;

  /* ---------- Yardımcılar ---------- */
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, attrs, text) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function telHref(phone) {
    var d = digits(phone);
    if (d.charAt(0) === "0") d = "90" + d.slice(1);
    else if (d.length === 10) d = "90" + d;
    return "tel:+" + d;
  }
  function toMinutes(hhmm) {
    var p = String(hhmm || "").split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1] || "0", 10);
  }
  var phoneUsable = CFG.phone && !CFG.phoneIsExample;

  /* ---------- Mobil menü ---------- */
  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector(".nav-toggle__label").textContent = open ? "Kapat" : "Menü";
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    doc.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820 && nav.classList.contains("is-open")) setOpen(false);
    });
  }

  /* ---------- Yıl ---------- */
  $all("[data-year]").forEach(function (n) { n.textContent = String(new Date().getFullYear()); });

  /* ---------- İşletme bilgilerini yapılandırmadan doldur ---------- */
  $all('[data-site="address"]').forEach(function (n) { if (CFG.address) n.textContent = CFG.address; });
  $all('[data-site="hours"]').forEach(function (n) { if (CFG.hours) n.textContent = CFG.hours; });
  $all('[data-site="phone"]').forEach(function (n) {
    if (!CFG.phone) return;
    n.textContent = "";
    if (phoneUsable) {
      var a = el("a", { href: telHref(CFG.phone) }, CFG.phone);
      n.appendChild(a);
    } else {
      n.appendChild(doc.createTextNode(CFG.phone));
      var b = el("span", { "class": "badge-example", title: "Bu numara örnektir; gerçek numara eklenecek." }, "örnek");
      n.appendChild(b);
    }
  });
  $all("[data-site-call]").forEach(function (n) {
    // "Hemen ara" butonları yalnızca gerçek numara tanımlıysa görünür
    if (phoneUsable) {
      n.setAttribute("href", telHref(CFG.phone));
      n.hidden = false;
    } else {
      n.hidden = true;
    }
  });
  var mapQuery = encodeURIComponent(CFG.mapQuery || CFG.address || "Kızılay, Ankara");
  $all("iframe[data-map]").forEach(function (f) {
    f.src = "https://www.google.com/maps?q=" + mapQuery + "&output=embed";
  });
  $all("a[data-map-link]").forEach(function (a) {
    a.href = "https://www.google.com/maps/search/?api=1&query=" + mapQuery;
  });

  /* ---------- Form doğrulama ---------- */
  var MSG = {
    required: "Bu alan zorunludur.",
    email: "Geçerli bir e-posta adresi girin (ör. ad@ornek.com).",
    tel: "Geçerli bir telefon numarası girin (ör. 0532 123 45 67).",
    minlength: function (n) { return "En az " + n + " karakter yazın."; },
    maxlength: function (n) { return "En fazla " + n + " karakter yazabilirsiniz."; },
    number: "Lütfen bir sayı girin.",
    min: function (n) { return "En az " + n + " olmalıdır."; },
    max: function (n) { return "En fazla " + n + " olabilir."; }
  };

  function fieldError(input) {
    var v = (input.value || "").trim();
    var label = input.dataset;
    if (input.required && !v) return label.msgRequired || MSG.required;
    if (!v) return "";
    if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MSG.email;
    if (input.type === "tel") {
      var d = digits(v);
      if (!/^(90|0)?5\d{9}$/.test(d) && !/^(90|0)?[2-4]\d{9}$/.test(d)) return MSG.tel;
    }
    var minL = input.getAttribute("minlength");
    if (minL && v.length < +minL) return MSG.minlength(minL);
    var maxL = input.getAttribute("maxlength");
    if (maxL && v.length > +maxL) return MSG.maxlength(maxL);
    if (input.type === "number") {
      var num = Number(v);
      if (!isFinite(num) || Math.floor(num) !== num) return MSG.number;
      if (input.min !== "" && num < +input.min) return MSG.min(input.min);
      if (input.max !== "" && num > +input.max) return label.msgMax || MSG.max(input.max);
    }
    if (input.dataset.validate === "future-date") {
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var picked = new Date(v + "T00:00:00");
      if (isNaN(picked.getTime())) return "Geçerli bir tarih seçin.";
      if (picked < today) return "Geçmiş bir tarih seçilemez.";
    }
    if (input.dataset.validate === "opening-hours") {
      var m = toMinutes(v), open = toMinutes(CFG.openTime || "14:00"), close = toMinutes(CFG.closeTime || "02:00");
      var inside = close > open ? (m >= open && m < close) : (m >= open || m < close);
      if (!inside) return "Çalışma saatlerimiz " + (CFG.openTime || "14:00") + " – " + (CFG.closeTime || "02:00") + " arasındadır.";
      var form = input.form, dateInput = form && form.querySelector('[data-validate="future-date"]');
      if (dateInput && dateInput.value) {
        var dt = new Date(dateInput.value + "T" + v + ":00");
        if (!isNaN(dt.getTime()) && dt < new Date()) return "Bu saat geçmişte kalıyor; daha ileri bir saat seçin.";
      }
    }
    return "";
  }

  function showFieldError(input, msg) {
    var err = doc.getElementById(input.id + "-error");
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg;
  }

  function validateForm(form) {
    var first = null;
    $all("input:not([type=hidden]):not([tabindex='-1']), select, textarea", form).forEach(function (input) {
      if (input.closest(".hp")) return;
      var msg = fieldError(input);
      showFieldError(input, msg);
      if (msg && !first) first = input;
    });
    return first;
  }

  function setNotice(box, type, nodes, noScroll) {
    box.className = "form-result notice notice--" + type;
    box.setAttribute("role", type === "error" ? "alert" : "status");
    box.textContent = "";
    var icon = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", "icon");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    var path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", type === "success" ? "M20 6 9 17l-5-5" : "M12 8v5m0 3h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z");
    icon.appendChild(path);
    var body = el("div");
    nodes.forEach(function (n) { body.appendChild(typeof n === "string" ? el("p", null, n) : n); });
    box.appendChild(icon);
    box.appendChild(body);
    box.hidden = false;
    if (!noScroll) box.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function contactLine() {
    var p = el("p");
    if (phoneUsable) {
      p.appendChild(doc.createTextNode("Bize telefonla ulaşabilirsiniz: "));
      p.appendChild(el("a", { href: telHref(CFG.phone) }, CFG.phone));
    } else {
      p.appendChild(doc.createTextNode("Şimdilik rezervasyon ve sorularınız için mekânımıza uğrayabilir ya da bizi telefonla arayabilirsiniz."));
    }
    return p;
  }

  function formValues(form) {
    var out = {};
    new FormData(form).forEach(function (v, k) { if (k.charAt(0) !== "_") out[k] = String(v).trim(); });
    return out;
  }

  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  }

  function sendToEndpoint(form, endpoint, btn, box, okNodes) {
    var original = btn.textContent;
    btn.disabled = true;
    btn.classList.add("is-loading");
    btn.textContent = "Gönderiliyor…";
    return fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        $all("[aria-invalid]", form).forEach(function (i) { i.setAttribute("aria-invalid", "false"); });
        setNotice(box, "success", okNodes);
      })
      .catch(function () {
        setNotice(box, "error", ["Gönderim sırasında bir sorun oluştu ve mesajınız bize ulaşmadı. Lütfen birkaç dakika sonra tekrar deneyin.", contactLine()]);
      })
      .then(function () {
        btn.disabled = false;
        btn.classList.remove("is-loading");
        btn.textContent = original;
      });
  }

  function setupForm(form, onValid) {
    form.setAttribute("novalidate", "");
    var touched = false;
    $all("input, select, textarea", form).forEach(function (input) {
      input.addEventListener("blur", function () { if (input.value || touched) showFieldError(input, fieldError(input)); });
      input.addEventListener("input", function () { if (input.getAttribute("aria-invalid") === "true") showFieldError(input, fieldError(input)); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      touched = true;
      var first = validateForm(form);
      var box = $(".form-result", form);
      if (first) {
        setNotice(box, "error", ["Lütfen işaretli alanları kontrol edin."], true);
        first.focus();
        return;
      }
      // Basit spam önlemi: gizli alan doluysa sessizce yok say
      var hp = form.querySelector(".hp input");
      if (hp && hp.value) return;
      onValid(form, box, $("button[type=submit]", form));
    });
  }

  /* ---------- Rezervasyon formu ---------- */
  var resForm = $("#reservation-form");
  if (resForm) {
    var dateInput = $("#res-date", resForm);
    var now = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    if (dateInput) dateInput.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    var guests = $("#res-guests", resForm);
    if (guests && CFG.maxGuests) {
      guests.max = CFG.maxGuests;
      guests.dataset.msgMax = CFG.maxGuests + " kişiden kalabalık gruplar için lütfen bizimle doğrudan iletişime geçin.";
    }
    var resHint = $("#reservation-status");
    if (resHint) {
      if (CFG.reservationEndpoint) resHint.hidden = true;
      else if (CFG.whatsapp) {
        resHint.hidden = false;
        resHint.querySelector("p").textContent = "Formu doldurduğunuzda talebiniz WhatsApp mesajı olarak hazırlanır; rezervasyonunuz, mesajı gönderip onayımızı aldığınızda kesinleşir.";
      }
    }

    setupForm(resForm, function (form, box, btn) {
      var v = formValues(form);
      var summaryText = "Rezervasyon talebi\n" +
        "Ad Soyad: " + v.name + "\nTelefon: " + v.phone + "\nTarih: " + formatDate(v.date) +
        "\nSaat: " + v.time + "\nKişi: " + v.guests + (v.note ? "\nNot: " + v.note : "");

      if (CFG.reservationEndpoint) {
        sendToEndpoint(form, CFG.reservationEndpoint, btn, box, [
          "Teşekkürler " + v.name + "! Rezervasyon talebiniz bize ulaştı.",
          "Talebiniz, sizi " + v.phone + " numarasından arayarak onayladığımızda kesinleşir."
        ]);
        return;
      }
      if (CFG.whatsapp) {
        var url = "https://wa.me/" + digits(CFG.whatsapp) + "?text=" + encodeURIComponent(summaryText);
        window.open(url, "_blank", "noopener");
        setNotice(box, "info", [
          "WhatsApp yeni bir sekmede açıldı. Rezervasyonunuzun bize ulaşması için hazırlanan mesajı göndermeyi unutmayın.",
          (function () { var p = el("p"); p.appendChild(doc.createTextNode("Sekme açılmadıysa ")); p.appendChild(el("a", { href: url, target: "_blank", rel: "noopener" }, "buraya dokunun")); p.appendChild(doc.createTextNode(".")); return p; })()
        ]);
        return;
      }
      // Gerçek bir servis bağlı değil: gönderilmiş gibi gösterme
      var list = el("ul", { "class": "summary-list" });
      [["Tarih", formatDate(v.date)], ["Saat", v.time], ["Kişi sayısı", v.guests]].forEach(function (r) {
        list.appendChild(el("li", null, r[0] + ": " + r[1]));
      });
      var p = el("p", null, "Talebinizin özeti:");
      p.appendChild(list);
      setNotice(box, "warning", [
        "Online rezervasyon henüz aktif değil; bu form bilgilerinizi bize iletmedi.",
        p,
        contactLine()
      ]);
    });
  }

  /* ---------- Yorum formu ---------- */
  var revForm = $("#review-form");
  if (revForm) {
    var revHint = $("#review-status");
    if (revHint && CFG.reviewEndpoint) revHint.hidden = true;
    $all("[data-google-review]").forEach(function (a) {
      if (CFG.googleReviewUrl) { a.href = CFG.googleReviewUrl; a.hidden = false; } else { a.hidden = true; }
    });

    setupForm(revForm, function (form, box, btn) {
      var v = formValues(form);
      if (CFG.reviewEndpoint) {
        sendToEndpoint(form, CFG.reviewEndpoint, btn, box, [
          "Teşekkürler " + v.name + "! Yorumunuz bize ulaştı.",
          "Yorumlar incelendikten sonra sitede yayınlanabilir."
        ]);
        return;
      }
      var nodes = ["Yorum formu henüz bir servise bağlı değil; yorumunuz bize iletilmedi."];
      if (CFG.googleReviewUrl) {
        var p = el("p");
        p.appendChild(doc.createTextNode("Deneyiminizi "));
        p.appendChild(el("a", { href: CFG.googleReviewUrl, target: "_blank", rel: "noopener" }, "Google üzerinden paylaşabilirsiniz"));
        p.appendChild(doc.createTextNode("."));
        nodes.push(p);
      } else {
        nodes.push("Görüşlerinizi bir sonraki ziyaretinizde ekibimizle paylaşmanızdan memnuniyet duyarız.");
      }
      setNotice(box, "warning", nodes);
    });
  }
})();
