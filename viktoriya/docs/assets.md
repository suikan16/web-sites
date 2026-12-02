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

| Файл         | Содержание        | Источник                                                                                            |
| ------------ | ----------------- | --------------------------------------------------------------------------------------------------- |
| `card-1.jpg` | Кабинет           | `https://avatars.mds.yandex.net/get-altay/19766436/2a0000019d7c8a1ed2724b56dc872d54950d/XXL_height` |
| `card-2.jpg` | Портрет мастера   | `https://avatars.mds.yandex.net/get-altay/17787346/2a0000019d7c8dc47fa4d2432ee5e46764d5/XXL_height` |
| `card-4.jpg` | Мастер за работой | `https://avatars.mds.yandex.net/get-altay/19089265/2a000001a0aed051908c4e280e167ff41bb9/XXL_height` |

## Шрифты и графика

Golos Text переиспользован локально из detailing-service вместе с OFL-лицензией.
Cormorant Garamond regular/italic — официальный [Google Fonts](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond),
лицензия сохранена как `public/assets/Cormorant-OFL.txt`. Все файлы локальные,
при просмотре нет запросов к Google Fonts или внешним фотохостингам.
Простые SVG-иконки и favicon созданы в исходниках проекта.

## Промпт hero

Использован встроенный imagegen. Промпт:

> Use case: photorealistic-natural. Asset type: full-width photographic website hero for a Russian private wellness massage practitioner. Create one premium editorial photograph, wide 16:9 horizontal. Close side view of an adult woman resting peacefully face-down on a cream linen massage table, shoulders and upper back visible modestly, body fully draped below shoulders, a female therapist's natural anatomically correct hands gently massaging the upper back/shoulder. Therapist face entirely outside frame, only forearms and neutral olive uniform edge visible. Subject on RIGHT two thirds of frame. LEFT THIRD contains dark softly blurred olive-brown interior negative space for white heading placed by website code. Calm private treatment room, soft daylight from right, warm natural skin texture, refined muted forest green shadows and ivory linen, subtle film grain, realistic documentary photography, absolutely no candles or stones on body, no text, no graphics, no logos, no watermark. This is a thematic illustration, not a portrait of a real practitioner.
