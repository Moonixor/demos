# Шрифты

В пакете шесть локальных woff2-файлов; внешних запросов к шрифтовым сервисам нет.
Подключение — в начале `css/styles.css` (6 правил `@font-face` с `unicode-range`).

| Семейство | Файлы | Версия и метаданные | Начертание в CSS | Лицензия |
|---|---|---|---|---|
| Source Serif 4 | `serif-cyrillic.woff2`, `serif-latin.woff2`, `serif-latin-ext.woff2` | 4.004, SourceSerif4Roman-Regular | вариативный, 400–700 | SIL OFL 1.1 — `LICENSE-SourceSerif4.txt` |
| Golos Text | `golos-cyr.woff2`, `golos-lat.woff2`, `golos-lat-ext.woff2` | 2.004, GolosText-Regular | вариативный, 400–900 | SIL OFL 1.1 — `LICENSE-GolosText.txt` |

Три файла на семейство — это разбивка по `unicode-range`: кириллица, основная
латиница и расширенная латиница. Версии, имена и copyright notices взяты из
таблицы `name` самих woff2-файлов.

## Copyright notices

- **Source Serif 4:** © 2014 - 2021 Adobe Systems Incorporated (http://www.adobe.com/), with Reserved Font Name ‘Source’.
- **Golos Text:** Copyright 2019 The Golos Text Project Authors (https://github.com/googlefonts/golos-text)

## Условия

Оба семейства распространяются под **SIL Open Font License, Version 1.1**.
Лицензия разрешает использовать, изучать, изменять и распространять шрифты,
в том числе в коммерческих проектах, при сохранении copyright notice и текста
лицензии. Продавать шрифты отдельно нельзя; производные, использующие
Reserved Font Name (`Source`), должны соблюдать условия OFL.

Полные тексты лицензий — в файлах `LICENSE-SourceSerif4.txt` и
`LICENSE-GolosText.txt` в этой папке.

Проекты: https://github.com/adobe-fonts/source-serif и https://github.com/googlefonts/golos-text
