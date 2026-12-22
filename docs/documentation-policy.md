# Правила документації

Правила для авторів документації проєкту «Іржава Сарделя».

## Правила

1. Документація пояснює людині поняття, зв'язки між ними й причини рішень. Переказ коду не замінює пояснення.
2. Кожен документ читається за один підхід. Коротший достатній документ кращий.
3. Повне пояснення поняття живе в одному місці; інші документи посилаються на нього.
4. Зміна поняття чи поведінки оновлює відповідний документ у тому самому коміті.
5. Новий файл додається разом із посиланнями на нього.
6. `README.md` пишеться для дитини, документи в `docs/` — для дорослих.
7. Ім'я читачки дозволене лише в репліках глав. Правило стосується також описів комітів і pull request.

## Типи документів

| Шлях | Заголовок першого рівня | Призначення |
|---|---|---|
| `docs/domain/core-entities.md` | Вільний | Індекс домену |
| `docs/domain/entities/<slug>.md` | `# Сутність: <Назва>` | Одне поняття |
| `docs/domain/enumerations/<slug>.md` | `# Перелік: <Назва>` | Значення, що мають зміст |
| `docs/product/<slug>.md` | Вільний | Продуктовий огляд |
| `docs/architecture/overview.md` | Вільний | Наскрізний потік |
| `docs/architecture/decisions/NNNN-<slug>.md` | `# ADR-NNNN: <Рішення>` | Причина рішення |
| `docs/components/<назва>/overview.md` | `# Компонент: <Назва>` | Частина системи |
| `docs/runbooks/<slug>.md` | `# Runbook: <Назва>` | Процедура |

## Індекс домену

Таблиці під заголовками груп. Перша клітинка рядка — посилання на документ, друга, зі стовпця «Призначення», — одне речення. Кожна сутність і кожен перелік має рядок.

## Документ сутності

Розділи йдуть у порядку: «Призначення», «Зв'язки», «Стани й переходи», «Інваріанти», «Поля». Порожні розділи пропускаються. Якщо станів понад три, додається діаграма `stateDiagram-v2`.

## Карта

- [Індекс домену](domain/core-entities.md)
- [Навчальна програма](product/curriculum.md)
- [Сценарій глави 1](product/scenario-chapter-1.md)
- [Сценарій глави 2](product/scenario-chapter-2.md)
- [Педагогіка](product/pedagogy.md)
- [Стиль коміксу](product/style.md)
- [Ліцензії та повторне використання](product/licensing.md)
- [Огляд потоку](architecture/overview.md)
- [ADR-0001: Самодостатній HTML на главу](architecture/decisions/0001-self-contained-html.md)
- [ADR-0002: GitHub Pages з гілки main](architecture/decisions/0002-github-pages.md)
- [ADR-0003: Імітація компілятора](architecture/decisions/0003-simulated-compiler.md)
- [ADR-0004: SVG і CSS для анімацій](architecture/decisions/0004-svg-css-animation.md)
- [ADR-0005: Локальний прогрес](architecture/decisions/0005-local-progress.md)
- [Компонент: Анімація](components/animation/overview.md)
- [Компонент: Вікторина](components/quiz/overview.md)
- [Runbook: Публікація](runbooks/deployment.md)
- [Runbook: Ручна перевірка](runbooks/manual-verification.md)
