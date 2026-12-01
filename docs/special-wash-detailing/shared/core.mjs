import { business, carClasses, services } from "./content.mjs?v=4";

const OPEN = 10 * 60;
const CLOSE = 20 * 60;
const STEP = 30;
const DAY = 86_400_000;
const HORIZON = 90;
const currency = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: business.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const knownClass = (id) => carClasses.some((car) => car.id === id);
const findService = (id) => services.find((service) => service.id === id);

export function formatPrice(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? `${currency.format(value)} ₽`
    : "—";
}

export function getPrice(serviceId, carClass = "sedan") {
  if (!knownClass(carClass)) return 0;
  const price = findService(serviceId)?.prices[carClass];
  return Number.isFinite(price) && price > 0 ? price : 0;
}

export function getDuration(serviceId, carClass = "sedan") {
  if (!knownClass(carClass)) return 0;
  const duration = findService(serviceId)?.duration;
  return Number.isInteger(duration) && duration > 0 && duration <= CLOSE - OPEN
    ? duration
    : 0;
}

export function getMoscowNow(now = new Date()) {
  const parts = Object.fromEntries(
    clock.formatToParts(now).map((part) => [part.type, part.value]),
  );
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
    minutes,
    open: minutes >= OPEN && minutes < CLOSE,
  };
}

export function getBusinessStatus(now = new Date()) {
  const { open, minutes, time } = getMoscowNow(now);
  return {
    open,
    label: open ? "Сейчас открыто" : "Сейчас закрыто",
    detail: open
      ? "Работаем до 20:00"
      : minutes < OPEN
        ? "Сегодня с 10:00"
        : "Завтра с 10:00",
    time,
  };
}

function calendarDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return null;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== value
  )
    return null;
  return timestamp;
}

function timeMinutes(value) {
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [hours, minutes] = value.split(":").map(Number);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

function allowedDate(date, today) {
  const requested = calendarDay(date);
  const current = calendarDay(today);
  return (
    requested !== null &&
    requested >= current &&
    requested <= current + HORIZON * DAY
  );
}

function pastStart(date, start, current, now) {
  if (date < current.date) return true;
  // An appointment beginning earlier in the current minute has already started.
  const preciseMinutes =
    current.minutes +
    now.getUTCSeconds() / 60 +
    now.getUTCMilliseconds() / 60_000;
  return date === current.date && start < preciseMinutes;
}

function validText(value, min, max) {
  return (
    typeof value === "string" &&
    value.trim().length >= min &&
    value.length <= max
  );
}

function validPhone(value) {
  if (
    typeof value !== "string" ||
    value.length > 32 ||
    !/^\+?[\d\s()-]+$/.test(value.trim())
  )
    return false;
  return /^[78]\d{10}$/.test(value.replace(/\D/g, ""));
}

/** Return field -> Russian error text; an empty object means the request is valid. */
export function validateRequest(payload, now = new Date()) {
  const errors = {};
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { type: "Некорректный формат заявки." };
  }
  if (payload.type !== "booking" && payload.type !== "certificate") {
    errors.type = "Выберите тип заявки.";
  }
  if (!validText(payload.name, 2, 80))
    errors.name = "Укажите имя: от 2 до 80 символов.";
  if (!validPhone(payload.phone))
    errors.phone = "Укажите российский номер из 11 цифр, начиная с +7 или 8.";
  if (payload.consent !== true)
    errors.consent = "Подтвердите согласие на обработку персональных данных.";
  if (payload.website !== undefined && payload.website !== "")
    errors.website = "Не удалось отправить форму. Попробуйте ещё раз.";
  if (payload.comment !== undefined && !validText(payload.comment, 0, 1000)) {
    errors.comment = "Комментарий должен содержать не более 1 000 символов.";
  }

  if (payload.type === "booking") {
    const service = findService(payload.serviceId);
    if (!service) errors.serviceId = "Выберите услугу из списка.";
    if (!knownClass(payload.carClass))
      errors.carClass = "Выберите класс автомобиля.";
    if (payload.serviceId === "mobile" && !validText(payload.address, 5, 300)) {
      errors.address = "Укажите полный адрес выезда: от 5 до 300 символов.";
    }
    const current = getMoscowNow(now);
    if (!allowedDate(payload.date, current.date))
      errors.date = "Выберите действительную дату в ближайшие 90 дней.";
    const duration = getDuration(payload.serviceId, payload.carClass);
    if (service && !duration && !errors.carClass)
      errors.serviceId =
        "Продолжительность услуги требует уточнения по телефону.";
    const start = timeMinutes(payload.time);
    if (
      start === null ||
      start < OPEN ||
      start % STEP !== 0 ||
      start >= CLOSE ||
      (duration && start + duration > CLOSE)
    ) {
      errors.time =
        "Выберите время с шагом 30 минут. Услуга должна завершиться до 20:00.";
    } else if (!errors.date && pastStart(payload.date, start, current, now)) {
      errors.time = "Это время уже прошло. Выберите более позднее.";
    }
  }

  if (payload.type === "certificate") {
    if (payload.certificateMode === "amount") {
      const amount =
        typeof payload.amount === "string" && /^\d+$/.test(payload.amount)
          ? Number(payload.amount)
          : payload.amount;
      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 1000
      ) {
        errors.amount = "Укажите целую сумму от 1 000 ₽.";
      }
    } else if (payload.certificateMode === "service") {
      if (!findService(payload.serviceId))
        errors.serviceId = "Выберите услугу для сертификата.";
    } else errors.certificateMode = "Выберите сертификат на сумму или услугу.";
    if (
      payload.recipient !== undefined &&
      !validText(payload.recipient, 0, 80)
    ) {
      errors.recipient =
        "Имя получателя должно содержать не более 80 символов.";
    }
  }
  return errors;
}

/** A single bay; all non-cancelled appointments reserve their complete interval. */
export function getAvailableSlots({
  date,
  serviceId,
  carClass = "sedan",
  bookings = [],
  now = new Date(),
} = {}) {
  const current = getMoscowNow(now);
  const duration = getDuration(serviceId, carClass);
  if (!duration || !allowedDate(date, current.date)) return [];
  const occupied = (Array.isArray(bookings) ? bookings : [])
    .filter(
      (booking) =>
        booking && booking.date === date && booking.status !== "cancelled",
    )
    .map((booking) => ({
      start: timeMinutes(booking.time),
      duration: booking.duration,
    }))
    .filter(
      (booking) =>
        booking.start !== null &&
        Number.isFinite(booking.duration) &&
        booking.duration > 0,
    );
  const slots = [];
  for (let start = OPEN; start + duration <= CLOSE; start += STEP) {
    if (pastStart(date, start, current, now)) continue;
    if (
      occupied.some(
        (booking) =>
          start < booking.start + booking.duration &&
          start + duration > booking.start,
      )
    )
      continue;
    slots.push(
      `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`,
    );
  }
  return slots;
}
