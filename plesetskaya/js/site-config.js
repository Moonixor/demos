/*
 * Демонстрационный макет Cremonto для автосервиса «Плесецкая» (Санкт-Петербург).
 *
 * Данные подтверждены 22.12.2026 по открытым источникам:
 *   — Яндекс.Карты: https://yandex.ru/maps/org/avtoservis_avtotekhtsentr_plesetskaya/192876729892/
 *   — ВКонтакте:    https://vk.ru/sto.plesetskaya
 *   — визитка Яндекс.Бизнеса: https://avtoservis-plesetskaja.clients.site/
 *
 * На странице намеренно не публикуются:
 *   — второй телефон: на визитке clients.site указан другой городской номер, в старых
 *     записях VK встречается ещё один; в карточке Яндекс.Карт и свежих записях VK —
 *     +7 (931) 598-69-69. Публикуется только номер из карточки Яндекса;
 *   — график работы: данные требуют подтверждения у владельца;
 *   — цены: подтверждённого прайса нет; используется «Стоимость после осмотра».
 *
 * Сайт не выполняет сетевых запросов, не содержит формы заявки и ничего
 * не сохраняет. Подробности — в legal.html.
 */
window.SITE_CONFIG = {
  tenant_id: "plesetskaya",
  config_schema_version: "1.0",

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
  clientsSite: "https://avtoservis-plesetskaja.clients.site/",

  siteUrl: "https://moonixor.github.io/demos/plesetskaya",

  seo: {
    title: "Плесецкая — автосервис на Плесецкой улице (демонстрационный макет)",
    description: "Демонстрационный макет Cremonto для автосервиса «Плесецкая»: подтверждённые услуги, адрес и контакты. Не является официальным сайтом автосервиса.",
    legalTitle: "О демонстрационном макете — Плесецкая",
    legalDescription: "Пояснения к демонстрационному макету Cremonto: источники данных, отсутствие сбора данных и условия демонстрации."
  }
};
