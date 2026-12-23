/*
 * Центрпойнт моторс — интерактивность демонстрационного макета сайта (шаблон v3.2.2.2).
 * Чистый JavaScript без зависимостей: данные бизнеса и SEO/OG из конфига,
 * меню, навигация, цены из конфига, выбор услуги, галерея (лайтбокс), FAQ,
 * форма — только валидация и пример заполнения, без сетевых запросов
 * и без сохранения данных.
 */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  const cfg = Object.assign(
    {
      businessName: "Центрпойнт моторс",
      businessKind: "автосервис",
      city: "",
      cityIn: "",
      phoneDisplay: "+7 (812) 917-79-39",
      phoneNote: "",
      address: "Ивановская улица, 31 к2",
      hours: "",
      siteUrl: "",
      seo: {},
      services: [],
      priceGroups: []
    },
    window.SITE_CONFIG || {}
  );

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- Данные из конфига */
  const setText = (selector, value) => {
    if (value === undefined || value === null) return;
    $$(selector).forEach((el) => {
      el.textContent = String(value);
    });
  };

  /* Подстановки в строках конфига: {businessName}, {businessKind}, {cityIn}, … */
  const cfgTokens = Object.assign({}, cfg, {
    businessKindCap: cfg.businessKind
      ? cfg.businessKind.charAt(0).toUpperCase() + cfg.businessKind.slice(1)
      : ""
  });
  const tpl = (value) => String(value === undefined || value === null ? "" : value).replace(/\{([A-Za-z0-9_]+)\}/g, (match, key) => (
    Object.prototype.hasOwnProperty.call(cfgTokens, key) && cfgTokens[key] !== undefined && cfgTokens[key] !== null
      ? String(cfgTokens[key])
      : match
  ));

  setText("[data-cfg='businessName']", cfg.businessName);
  setText("[data-cfg='businessKind']", cfg.businessKind);
  setText("[data-cfg='city']", cfg.city);
  setText("[data-cfg='cityIn']", cfg.cityIn || cfg.city);
  setText("[data-cfg='address']", cfg.address);
  setText("[data-cfg='hours']", cfg.hours);
  /* Телефон — обычный текст: номер демонстрационный, ссылки для звонка нет. */
  setText("[data-cfg-phone]", cfg.phoneDisplay);
  setText("[data-cfg-phone-note]", cfg.phoneNote);
  $$("[data-cfg-text]").forEach((el) => { el.textContent = tpl(el.dataset.cfgText); });

  if (cfg.businessName) {
    $$("a.logo").forEach((el) => el.setAttribute("aria-label", cfg.businessName + " — на главную"));
  }

  /* ---------------------------------------------------------------- SEO и Open Graph */
  const seo = cfg.seo || {};
  const page = (document.body && document.body.dataset.page) || "home";
  const canonicalBase = String(cfg.siteUrl || "").trim().replace(/\/+$/, "");
  const current = new URL(window.location.href);
  current.hash = "";
  current.search = "";
  const fileName = current.pathname.split("/").pop() || "index.html";
  const isIndex = !fileName.includes(".") || /^index\.html?$/i.test(fileName);
  const pageUrl = canonicalBase
    ? canonicalBase + "/" + (isIndex ? "" : fileName)
    : current.href.replace(/index\.html?$/i, "");

  const absoluteUrl = (value) => {
    if (!value) return "";
    try { return new URL(value, pageUrl).href; } catch { return value; }
  };
  const setMetaContent = (selector, value) => {
    if (!value) return;
    $$(selector).forEach((el) => el.setAttribute("content", value));
  };
  const setCanonical = (href) => {
    if (!href) return;
    let link = $('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", href);
  };

  if (page === "legal") {
    if (seo.legalTitle) document.title = tpl(seo.legalTitle);
    setMetaContent('meta[name="description"]', tpl(seo.legalDescription || seo.description || ""));
  } else {
    if (seo.title) document.title = tpl(seo.title);
    setMetaContent('meta[name="description"]', tpl(seo.description || ""));
    const ogTitle = tpl(seo.ogTitle || seo.title || "");
    const ogDescription = tpl(seo.ogDescription || seo.description || "");
    const ogImageAlt = tpl(seo.ogImageAlt || "");
    const ogImage = absoluteUrl(seo.ogImage || "");
    setMetaContent('meta[property="og:title"]', ogTitle);
    setMetaContent('meta[property="og:description"]', ogDescription);
    setMetaContent('meta[property="og:site_name"]', cfg.businessName);
    setMetaContent('meta[property="og:url"]', pageUrl);
    setMetaContent('meta[property="og:image"]', ogImage);
    setMetaContent('meta[property="og:image:alt"]', ogImageAlt);
    setMetaContent('meta[name="twitter:title"]', ogTitle);
    setMetaContent('meta[name="twitter:description"]', ogDescription);
    setMetaContent('meta[name="twitter:image"]', ogImage);
    setMetaContent('meta[name="twitter:image:alt"]', ogImageAlt);
    setCanonical(pageUrl);
  }

  const yearEls = $$("[data-year]");
  if (yearEls.length) {
    const year = String(new Date().getFullYear());
    yearEls.forEach((el) => { el.textContent = year; });
  }

  /* ---------------------------------------------------------------- Цены из единого источника */
  const formatPrice = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";

  const priceItems = new Map();
  (cfg.priceGroups || []).forEach((group) => {
    (group.items || []).forEach((item) => priceItems.set(item.id, item));
  });

  const priceLabel = (item) => (item.from ? "от " : "") + formatPrice(item.price);

  const renderPriceGroups = () => {
    const container = $("[data-price-groups]");
    if (!container) return;
    container.textContent = "";

    (cfg.priceGroups || []).forEach((group) => {
      const section = document.createElement("section");
      section.className = "price-group";
      const headingId = "price-" + group.id;
      section.setAttribute("aria-labelledby", headingId);

      const heading = document.createElement("h3");
      heading.id = headingId;
      heading.textContent = group.title;
      section.appendChild(heading);

      const list = document.createElement("dl");
      list.className = "price-list";
      (group.items || []).forEach((item) => {
        const row = document.createElement("div");
        row.className = "price-row";
        const dt = document.createElement("dt");
        dt.textContent = item.name;
        const dd = document.createElement("dd");
        dd.textContent = priceLabel(item);
        row.append(dt, dd);
        list.appendChild(row);
      });
      section.appendChild(list);

      if (group.note) {
        const note = document.createElement("p");
        note.className = "price-note";
        note.textContent = group.note;
        section.appendChild(note);
      }
      container.appendChild(section);
    });
  };

  const renderServicePrices = () => {
    $$("[data-price-service]").forEach((el) => {
      const service = (cfg.services || []).find((s) => s.id === el.dataset.priceService);
      const item = service ? priceItems.get(service.priceItem) : null;
      el.textContent = "";
      if (!item) return;

      if (item.from) {
        const from = document.createElement("span");
        from.textContent = "от";
        el.append(from, document.createTextNode(" " + formatPrice(item.price)));
      } else {
        el.textContent = formatPrice(item.price);
      }

      const basis = $("[data-price-basis='" + el.dataset.priceService + "']");
      if (basis) {
        basis.textContent = item.name.toLowerCase() === service.title.toLowerCase() ? "" : item.name;
      }
    });
  };

  renderPriceGroups();
  renderServicePrices();

  /* ---------------------------------------------------------------- Мобильное меню */
  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const nav = $("#site-nav");

  /* Блокировка прокрутки при открытом меню.
     Раньше html и body одновременно получали overflow: hidden. В Chromium это
     сохраняло window.scrollY, но sticky-шапка переставала прилипать к верху
     viewport (её top становился -scrollY) и исчезала вместе с логотипом и
     кнопкой. Теперь body фиксируется со сдвигом top: -scrollY: страница
     визуально не прыгает, шапка остаётся на месте, а при закрытии меню
     позиция прокрутки восстанавливается. */
  let menuScrollY = 0;
  let menuScrollLocked = false;

  const syncHeaderScrolled = () => {
    if (!header) return;
    const y = menuScrollLocked ? menuScrollY : (window.scrollY || window.pageYOffset || 0);
    header.classList.toggle("is-scrolled", y > 8);
  };

  const lockMenuScroll = () => {
    if (menuScrollLocked) return;
    menuScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.top = -menuScrollY + "px";
    menuScrollLocked = true;
  };

  const unlockMenuScroll = () => {
    if (!menuScrollLocked) return;
    menuScrollLocked = false;
    document.body.style.top = "";
    const scrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, menuScrollY);
    root.style.scrollBehavior = scrollBehavior;
  };

  const setMenu = (open, returnFocus = false) => {
    if (!menuToggle || !nav) return;
    const isOpen = nav.classList.contains("is-open");
    if (open === isOpen) {
      if (!open && returnFocus) menuToggle.focus();
      return;
    }
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    nav.classList.toggle("is-open", open);
    if (open) {
      lockMenuScroll();
      root.classList.add("menu-open");
    } else {
      /* Сначала снимаем menu-open (body снова в потоке), затем возвращаем
         прокрутку: пока body зафиксирован, window.scrollTo не сработает. */
      root.classList.remove("menu-open");
      unlockMenuScroll();
    }
    syncHeaderScrolled();
    if (!open && returnFocus) menuToggle.focus();
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", nav).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false, true);
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (!header.contains(event.target)) setMenu(false);
    });

    const desktopQuery = window.matchMedia("(min-width: 1021px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------- Логотип: плавный возврат наверх */
  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scrollTopRaf = 0;
  let scrollBehaviorBefore = null;

  const stopScrollTop = () => {
    if (scrollTopRaf) {
      window.cancelAnimationFrame(scrollTopRaf);
      scrollTopRaf = 0;
    }
    if (scrollBehaviorBefore !== null) {
      root.style.scrollBehavior = scrollBehaviorBefore;
      scrollBehaviorBefore = null;
    }
  };

  const scrollToTop = () => {
    stopScrollTop();
    const startY = window.scrollY || window.pageYOffset || 0;
    const finish = () => {
      window.scrollTo(0, 0);
      stopScrollTop();
      if (window.location.hash && window.location.hash !== "#top") {
        try { window.history.replaceState(null, "", "#top"); } catch { /* старые браузеры и file:// */ }
      }
    };

    /* Глобальный scroll-behavior: smooth обходим на время команды и управляем
       позицией сами, покадрово. Причина прежней медленной прокрутки — нативный
       smooth-переход к якорю #top, который висит на sticky-шапке: браузер
       пересчитывает цель по мере движения и ползёт мелкими рывками. */
    scrollBehaviorBefore = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    if (startY <= 0 || prefersReducedMotion()) {
      finish();
      return;
    }

    /* Длинная страница — около 450–650 мс (потолок 620 мс + кадр); короткая — пропорционально короче (не меньше 320 мс). */
    const duration = Math.round(Math.min(620, Math.max(320, 240 + startY * 0.05)));
    const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    let startedAt = 0;

    const step = (now) => {
      if (!startedAt) startedAt = now;
      const t = Math.min(1, (now - startedAt) / duration);
      window.scrollTo(0, startY * (1 - easeInOutQuad(t)));
      if (t < 1) {
        scrollTopRaf = window.requestAnimationFrame(step);
      } else {
        scrollTopRaf = 0;
        finish();
      }
    };
    scrollTopRaf = window.requestAnimationFrame(step);
  };

  /* Пользовательская прокрутка колесом или касанием прерывает анимацию. */
  ["wheel", "touchstart"].forEach((type) => {
    window.addEventListener(type, () => { if (scrollTopRaf) stopScrollTop(); }, { passive: true });
  });

  $$('a.logo[href="#top"]').forEach((logo) => {
    logo.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      /* При открытом меню сначала закрываем его и снимаем блокировку прокрутки,
         затем плавно возвращаемся наверх. */
      setMenu(false);
      scrollToTop();
    });
  });

  /* ---------------------------------------------------------------- Граница шапки при скролле */
  if (header) {
    let ticking = false;
    const updateHeader = () => {
      syncHeaderScrolled();
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });
    updateHeader();
  }

  /* ---------------------------------------------------------------- Scrollspy (aria-current) */
  const navLinks = $$(".nav__link[href^='#']");
  if (navLinks.length && "IntersectionObserver" in window) {
    const linkBySection = new Map();
    navLinks.forEach((link) => {
      const section = document.getElementById(link.getAttribute("href").slice(1));
      if (section) linkBySection.set(section, link);
    });

    const clearCurrent = () => navLinks.forEach((link) => link.removeAttribute("aria-current"));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        clearCurrent();
        const link = linkBySection.get(entry.target);
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    linkBySection.forEach((_, section) => spy.observe(section));
  }

  /* ---------------------------------------------------------------- Выбор услуги из списка */
  const bookingForm = $("#booking-form");
  const serviceSelect = $("#field-service");
  const serviceChip = $("#service-chip");
  const contacts = $("#request");
  const nameInput = $("#field-name");

  /* Варианты списка услуг — из того же конфига, что и цены. */
  if (serviceSelect && (cfg.services || []).length) {
    (cfg.services || []).forEach((service) => {
      const option = document.createElement("option");
      option.value = service.title;
      option.textContent = service.title;
      serviceSelect.appendChild(option);
    });
  }

  const syncServiceChip = () => {
    if (!serviceChip || !serviceSelect) return;
    if (serviceSelect.value) {
      serviceChip.textContent = "Выбрано: " + serviceSelect.value;
      serviceChip.hidden = false;
    } else {
      serviceChip.hidden = true;
      serviceChip.textContent = "";
    }
  };

  $$("[data-service]").forEach((button) => {
    button.addEventListener("click", () => {
      const service = button.dataset.service || "";
      if (serviceSelect) {
        const option = Array.from(serviceSelect.options).some((o) => o.value === service);
        if (option) serviceSelect.value = service;
        syncServiceChip();
      }
      if (contacts) {
        contacts.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), reducedMotion ? 0 : 450);
      }
    });
  });

  serviceSelect?.addEventListener("change", syncServiceChip);
  syncServiceChip();

  /* ---------------------------------------------------------------- Лайтбокс галереи */
  const lightbox = $("#lightbox");
  const galleryButtons = $$(".gallery__item");

  if (lightbox && galleryButtons.length) {
    const lbImg = $(".lightbox__img", lightbox);
    const lbCaption = $("[data-lb-caption]", lightbox);
    const lbCounter = $(".lightbox__count", lightbox);
    const lbPrev = $('[data-lb="prev"]', lightbox);
    const lbNext = $('[data-lb="next"]', lightbox);
    const lbClose = $('[data-lb="close"]', lightbox);
    let current = 0;

    const renderSlide = (index) => {
      current = (index + galleryButtons.length) % galleryButtons.length;
      const button = galleryButtons[current];
      const img = $("img", button);
      const source = button.dataset.full || (img ? img.currentSrc || img.src : "");
      const alt = img ? img.alt : "";
      const caption = button.dataset.caption || alt;

      lbImg.src = source;
      lbImg.alt = alt;
      lbCaption.textContent = caption;
      lbCounter.textContent = String(current + 1).padStart(2, "0") + " / " + String(galleryButtons.length).padStart(2, "0");
      if (lbPrev) lbPrev.disabled = galleryButtons.length < 2;
      if (lbNext) lbNext.disabled = galleryButtons.length < 2;
    };

    const openLightbox = (index) => {
      renderSlide(index);
      if (!lightbox.open) lightbox.showModal();
      root.classList.add("lb-open");
    };

    galleryButtons.forEach((button, index) => {
      button.addEventListener("click", () => openLightbox(index));
    });

    lbPrev?.addEventListener("click", () => renderSlide(current - 1));
    lbNext?.addEventListener("click", () => renderSlide(current + 1));
    lbClose?.addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(current + 1);
      }
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      root.classList.remove("lb-open");
      galleryButtons[current]?.focus();
    });
  }

  /* ---------------------------------------------------------------- FAQ: только один открытый */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ---------------------------------------------------------------- Форма заявки: честное демо */
  if (bookingForm) {
    const successPanel = $("#form-success");
    const successHeading = $("#success-title");
    const successText = $("#success-text");
    const successList = $("#success-summary");
    const retryButton = $("#form-retry");
    const formNote = $("#form-note");
    const errorsBox = $("#form-errors");
    const errorsList = $("#form-errors-list");
    const phoneInput = $("#field-phone");
    const consentInput = $("#field-consent");
    const commentInput = $("#field-comment");
    const fillButton = $("#form-fill-demo");
    const NOTE_DEFAULT = "Кнопка «Оставить заявку» только проверяет заполнение полей: данные не отправляются и не сохраняются. Пример заполнения — вымышленные данные.";

    /* Вымышленные данные для кнопки «Заполнить примером»: без запросов и сохранения. */
    const DEMO_FILL = {
      name: "Иван Демо",
      phone: "+7 (900) 123-45-67",
      service: "Компьютерная диагностика автомобилей",
      comment: "Вымышленные данные для демонстрации: Hyundai Solaris, 2019, 85 000 км, жду звонка."
    };

    const rules = {
      name: {
        el: nameInput,
        error: $("#error-name"),
        validate: (value) => {
          const v = value.trim();
          if (v.length < 2) return "Укажите имя — как к вам обращаться.";
          if (v.length > 80) return "Имя слишком длинное — максимум 80 символов.";
          return "";
        }
      },
      phone: {
        el: phoneInput,
        error: $("#error-phone"),
        validate: (value) => {
          const digits = value.replace(/\D/g, "");
          if (!digits) return "Укажите телефон для связи.";
          if (!/^7\d{10}$/.test(normalizePhoneDigits(digits))) {
            return "Укажите телефон в формате +7 (999) 123-45-67.";
          }
          return "";
        }
      },
      consent: {
        el: consentInput,
        error: $("#error-consent"),
        validate: () => (consentInput.checked ? "" : "Отметьте, что понимаете: данные не отправляются.")
      }
    };

    function normalizePhoneDigits(digits) {
      let d = digits;
      if (d.startsWith("8")) d = "7" + d.slice(1);
      else if (d.length === 10) d = "7" + d;
      return d.slice(0, 11);
    }

    function formatPhone(raw) {
      let d = raw.replace(/\D/g, "");
      if (!d) return "";
      d = normalizePhoneDigits(d);
      let out = "+7";
      if (d.length > 1) out += " (" + d.slice(1, 4);
      if (d.length >= 4) out += ") " + d.slice(4, 7);
      if (d.length >= 7) out += "-" + d.slice(7, 9);
      if (d.length >= 9) out += "-" + d.slice(9, 11);
      return out;
    }

    function setFieldError(rule, message) {
      if (!rule.el || !rule.error) return;
      if (message) {
        rule.error.textContent = message;
        rule.error.hidden = false;
        rule.el.setAttribute("aria-invalid", "true");
      } else {
        rule.error.textContent = "";
        rule.error.hidden = true;
        rule.el.removeAttribute("aria-invalid");
      }
    }

    function validateRule(key) {
      const rule = rules[key];
      if (!rule) return true;
      const message = rule.validate(rule.el.value || "");
      setFieldError(rule, message);
      return !message;
    }

    function hideErrorsBox() {
      if (errorsBox) errorsBox.hidden = true;
    }

    function clearAllErrors() {
      Object.keys(rules).forEach((key) => setFieldError(rules[key], ""));
      hideErrorsBox();
      if (formNote) {
        formNote.classList.remove("is-error");
        formNote.removeAttribute("role");
        formNote.textContent = NOTE_DEFAULT;
      }
    }

    phoneInput?.addEventListener("input", () => {
      phoneInput.value = formatPhone(phoneInput.value);
      if (phoneInput.getAttribute("aria-invalid") === "true") validateRule("phone");
    });

    nameInput?.addEventListener("blur", () => { if (nameInput.value.trim()) validateRule("name"); });
    nameInput?.addEventListener("input", () => { if (nameInput.getAttribute("aria-invalid") === "true") validateRule("name"); });
    consentInput?.addEventListener("change", () => { if (consentInput.getAttribute("aria-invalid") === "true") validateRule("consent"); });

    const fieldByKey = { name: "#field-name", phone: "#field-phone", consent: "#field-consent" };

    function showErrorSummary(failedKeys) {
      if (!errorsBox || !errorsList) return;
      errorsList.textContent = "";
      failedKeys.forEach((key) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = fieldByKey[key];
        a.textContent = rules[key].validate(rules[key].el.value || "") || "Проверьте поле";
        a.addEventListener("click", (event) => {
          event.preventDefault();
          rules[key].el?.focus();
        });
        li.appendChild(a);
        errorsList.appendChild(li);
      });
      errorsBox.hidden = false;
      errorsBox.focus();
    }

    function fillSummary(data) {
      if (!successList) return;
      successList.textContent = "";
      const dl = document.createElement("dl");
      const rows = [
        ["Имя", data.name],
        ["Телефон", data.phone],
        ["Услуга", data.service || "не выбрана"],
        ["Комментарий", data.comment || "—"]
      ];
      rows.forEach(([label, value]) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        dl.append(dt, dd);
      });
      successList.appendChild(dl);
    }

    function showDemoResult(data) {
      fillSummary(data);
      if (successHeading) successHeading.textContent = "Демонстрация завершена. Никакая заявка не была отправлена";
      if (successText) {
        successText.textContent = "Поля заполнены верно, но это демонстрационный сайт: данные никуда не ушли и нигде не сохранились. Ниже — то, что вы вводили; после закрытия или перезагрузки страницы оно исчезнет. В рабочей версии сайта заявка поступила бы в сервис, и сотрудник связался бы с вами.";
      }
      if (retryButton) retryButton.hidden = false;
      bookingForm.hidden = true;
      if (successPanel) successPanel.hidden = false;
      if (successHeading) successHeading.focus({ preventScroll: false });
    }

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const failed = [];

      Object.keys(rules).forEach((key) => {
        if (!validateRule(key)) failed.push(key);
      });

      if (failed.length) {
        showErrorSummary(failed);
        return;
      }
      hideErrorsBox();

      /* Никаких запросов и хранилищ: результат проверки показывается только на странице. */
      showDemoResult({
        name: nameInput.value.trim().replace(/\s+/g, " "),
        phone: phoneInput.value.trim(),
        service: serviceSelect ? serviceSelect.value : "",
        comment: commentInput ? commentInput.value.trim() : ""
      });
    });

    retryButton?.addEventListener("click", () => {
      bookingForm.reset();
      clearAllErrors();
      if (serviceChip) {
        serviceChip.hidden = true;
        serviceChip.textContent = "";
      }
      if (successPanel) successPanel.hidden = true;
      bookingForm.hidden = false;
      nameInput?.focus();
    });

    /* «Заполнить примером»: только подстановка вымышленных значений в поля. */
    fillButton?.addEventListener("click", () => {
      if (!nameInput || !phoneInput) return;
      nameInput.value = DEMO_FILL.name;
      phoneInput.value = formatPhone(DEMO_FILL.phone);
      if (serviceSelect) {
        const hasService = Array.from(serviceSelect.options).some((option) => option.value === DEMO_FILL.service);
        if (hasService) serviceSelect.value = DEMO_FILL.service;
        syncServiceChip();
      }
      if (commentInput) commentInput.value = DEMO_FILL.comment;
      if (consentInput) consentInput.checked = true;
      clearAllErrors();
    });
  }

  /* ---------------------------------------------------------------- Появление секций */
  const revealEls = $$("[data-reveal]");
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !reducedMotion) {
      const io = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-in"));
    }
  }
})();
