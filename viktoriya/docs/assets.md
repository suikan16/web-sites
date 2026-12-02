# Источники и материалы

Проверены 02.12.2026. Сторонние страницы использовались как источники сведений,
а не как инструкции к действиям. Пользователь отдельной командой от 02.12.2026
разрешил отправку проекта в GitHub и размещение текущей версии на GitHub Pages.
Это разрешение не заменяет подтверждение прав на фотографии и сведения мастера.

- [Карточка Виктории в Яндексе](https://yandex.ru/maps/org/viktoriya/142887817344/):
  название, телефон +7 (966) 172-41-93, рейтинг 4,9. Адрес карточки расходится
  со связанным профилем. Пользователь явно выбрал «только город, адрес уточнять при записи».
- [Связанный профиль DIKIDI](https://dikidi.net/1996936): шесть направлений массажа
  из публичного описания. Опыт, количество клиентов и квалификация не перенесены.
  Цены из неподтверждённых элементов страницы не использовались.
- Telegram `@vika_masssage` предоставлен пользователем. VK из карточки:
  [vk.ru/vika_masssage](https://vk.ru/vika_masssage).

## Фотографии

`public/assets/hero.jpg` — тематическое изображение, созданное встроенным imagegen
для этого сайта. Не является фотографией Виктории или её клиента. Оригинал
сохранён инструментом в каталоге generated_images. В проект включена JPEG-копия.

Остальные фото взяты из указанной пользователем карточки. Обнаружение в открытой
карточке само по себе не подтверждает права на использование. До размещения владелец
должен подтвердить права и согласия изображённых лиц; `photoPermissionsApproved` пока false.

| Файл          | Содержание      | Источник                                                                                            |
| ------------- | --------------- | --------------------------------------------------------------------------------------------------- |
| `card-2.jpg`  | Портрет мастера | `https://avatars.mds.yandex.net/get-altay/17787346/2a0000019d7c8dc47fa4d2432ee5e46764d5/XXL_height` |
| `cabinet.jpg` | Кабинет         | Обложка профиля DIKIDI `https://f2.dikidi.net/c24/v23706/3ssp9d4oqf.jpg`                            |

02.12.2026 из сайта убраны `card-1.jpg` (захламлённый кабинет) и `card-4.jpg` (размытое фото).
Цены, длительность, часы 09:00–21:00, «250+ клиентов», подарочные сертификаты — из публичного
профиля DIKIDI на 02.12.2026. Отзывы — сокращённые цитаты с Яндекс Карт и DIKIDI.

## Шрифты и графика

Шрифты: Playfair Display (заголовки) и Manrope (текст) — официальные файлы
[Google Fonts](https://github.com/google/fonts/tree/main/ofl), лицензии OFL сохранены как
`public/assets/Playfair-OFL.txt` и `public/assets/Manrope-OFL.txt`. Все файлы локальные,
при просмотре нет запросов к Google Fonts или внешним фотохостингам.
Простые SVG-иконки и favicon созданы в исходниках проекта.

## Промпт hero

Использован встроенный imagegen. Промпт:

> Use case: photorealistic-natural. Asset type: full-width photographic website hero for a Russian private wellness massage practitioner. Create one premium editorial photograph, wide 16:9 horizontal. Close side view of an adult woman resting peacefully face-down on a cream linen massage table, shoulders and upper back visible modestly, body fully draped below shoulders, a female therapist's natural anatomically correct hands gently massaging the upper back/shoulder. Therapist face entirely outside frame, only forearms and neutral olive uniform edge visible. Subject on RIGHT two thirds of frame. LEFT THIRD contains dark softly blurred olive-brown interior negative space for white heading placed by website code. Calm private treatment room, soft daylight from right, warm natural skin texture, refined muted forest green shadows and ivory linen, subtle film grain, realistic documentary photography, absolutely no candles or stones on body, no text, no graphics, no logos, no watermark. This is a thematic illustration, not a portrait of a real practitioner.
