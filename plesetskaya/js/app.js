/*
 * Демонстрационный макет Cremonto для автосервиса «Плесецкая».
 * Чистый JavaScript без зависимостей и без сетевых запросов:
 * подстановка данных из конфига, меню, плавный возврат наверх, scrollspy,
 * лайтбокс галереи, аккордеон FAQ, появление секций.
 * Формы заявки и хранилищ (cookies/localStorage) на сайте нет.
 */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  const cfg = Object.assign(
    {
      businessName: "Плесецкая",
      businessKind: "автосервис",
      city: "Санкт-Петербург",
      cityIn: "Санкт-Петербурге",
      phoneDisplay: "+7 (931) 598-69-69",
      phoneHref: "tel:+79315986969",
      address: "Санкт-Петербург, Плесецкая улица, 10",
      mapUrl: "https://yandex.ru/maps/org/avtoservis_avtotekhtsentr_plesetskaya/192876729892/",
      whatsapp: "https://wa.me/79315986969",
      telegram: "https://t.me/+79315986969",
      vk: "https://vk.ru/sto.plesetskaya",
      seo: {}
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

  setText("[data-cfg='businessName']", cfg.businessName);
  setText("[data-cfg='businessKind']", cfg.businessKind);
  setText("[data-cfg='city']", cfg.city);
  setText("[data-cfg='cityIn']", cfg.cityIn || cfg.city);
  setText("[data-cfg='address']", cfg.address);
  setText("[data-cfg-phone]", cfg.phoneDisplay);

  $$("[data-cfg-href]").forEach((el) => {
    const key = el.dataset.cfgHref;
    if (key && cfg[key]) el.setAttribute("href", cfg[key]);
  });

  if (cfg.businessName) {
    $$("a.logo").forEach((el) => el.setAttribute("aria-label", cfg.businessName + " — на главную"));
  }

  /* ---------------------------------------------------------------- Заголовок и описание */
  const seo = cfg.seo || {};
  const page = (document.body && document.body.dataset.page) || "home";
  if (page === "legal") {
    if (seo.legalTitle) document.title = seo.legalTitle;
    const desc = $('meta[name="description"]');
    if (desc && seo.legalDescription) desc.setAttribute("content", seo.legalDescription);
  } else {
    if (seo.title) document.title = seo.title;
    const desc = $('meta[name="description"]');
    if (desc && seo.description) desc.setAttribute("content", seo.description);
  }

  const yearEls = $$("[data-year]");
  if (yearEls.length) {
    const year = String(new Date().getFullYear());
    yearEls.forEach((el) => { el.textContent = year; });
  }

  /* ---------------------------------------------------------------- Мобильное меню */
  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const nav = $("#site-nav");
  const mobileQuery = window.matchMedia("(max-width: 1020px)");

  /* Позиционирование мобильной панели полностью в CSS: .nav — абсолютный
     потомок sticky-шапки (top: calc(100% + 1px)), поэтому он всегда
     примыкает к её нижней границе при любом скролле и не зависит от
     демо-баннера и JS-замеров. */
  let menuScrollY = 0;
  let menuScrollLocked = false;

  const syncHeaderScrolled = () => {
    if (!header) return;
    const y = menuScrollLocked ? menuScrollY : (window.scrollY || window.pageYOffset || 0);
    header.classList.toggle("is-scrolled", y > 8);
  };

  /* Блокировка прокрутки при открытом меню: html.menu-open { overflow: hidden }
     (без position: fixed у body — иначе в Chromium сбрасывается sticky-шапка).
     scrollY при этом не меняется, а шапка на время меню фиксируется в той
     точке экрана, где её видно сейчас: 0 на прокрученной странице или ниже
     демо-баннера в самом верху страницы. */
  const lockMenuScroll = () => {
    if (menuScrollLocked) return;
    menuScrollY = window.scrollY || window.pageYOffset || 0;
    const headerTop = header ? Math.max(0, header.getBoundingClientRect().top) : 0;
    root.style.setProperty("--menu-header-top", headerTop.toFixed(2) + "px");
    menuScrollLocked = true;
  };

  const unlockMenuScroll = () => {
    if (!menuScrollLocked) return;
    menuScrollLocked = false;
    root.style.removeProperty("--menu-header-top");
    if ((window.scrollY || window.pageYOffset || 0) !== menuScrollY) {
      const scrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, menuScrollY);
      root.style.scrollBehavior = scrollBehavior;
    }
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

    mobileQuery.addEventListener("change", (event) => {
      if (!event.matches) setMenu(false);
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

    scrollBehaviorBefore = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    if (startY <= 0 || prefersReducedMotion()) {
      finish();
      return;
    }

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

  ["wheel", "touchstart"].forEach((type) => {
    window.addEventListener(type, () => { if (scrollTopRaf) stopScrollTop(); }, { passive: true });
  });

  $$('a.logo[href="#top"]').forEach((logo) => {
    logo.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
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
