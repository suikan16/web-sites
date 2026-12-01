import { business, carClasses, services } from "../../shared/content.mjs?v=5";
import "./scroll.js";
import { initVisuals } from "./visuals.js";
import { initBookingUI } from "./booking-ui.js?v=5";
import {
  formatPrice,
  getPrice,
  getDuration,
  getMoscowNow,
  getBusinessStatus,
  getAvailableSlots,
  validateRequest,
} from "../../shared/core.mjs?v=5";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const previewMode =
  document.documentElement.dataset.preview === "true" ||
  location.hostname.endsWith(".github.io");
const bookingDialog = $("#booking-dialog");
const bookingForm = $("#booking-form");
const certificateDialog = $("#certificate-dialog");
const certificateForm = $("#certificate-form");
let lastFocus;
let slotController;
let slotsVersion = 0;
let slotState = { ready: false, configured: false };
let bookingUI;

function showDialog(dialog) {
  lastFocus = document.activeElement;
  if (!dialog.open) dialog.showModal();
}
function closeDialog(dialog) {
  dialog.close();
  lastFocus?.focus();
}
$$("dialog").forEach((dialog) => {
  $("[data-close]", dialog)?.addEventListener("click", () =>
    closeDialog(dialog),
  );
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      closeDialog(dialog);
  });
});

const menuButton = $(".menu-toggle");
menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
  menuButton.setAttribute(
    "aria-label",
    expanded ? "Открыть меню" : "Закрыть меню",
  );
  $("#mobile-menu").hidden = expanded;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#mobile-menu").hidden) {
    $("#mobile-menu").hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});
function updateOpenStatus() {
  const { open, label, detail, time } = getBusinessStatus();
  $$("[data-open-status]").forEach((node) => {
    node.textContent = label;
    node.classList.toggle("is-open", open);
    node.classList.toggle("is-closed", !open);
  });
  $$("[data-status-detail]").forEach((node) => {
    node.textContent = detail + " · Москва";
  });
  $$("[data-moscow-clock]").forEach((node) => {
    node.textContent = time + " МСК";
  });
}
updateOpenStatus();
setInterval(updateOpenStatus, 60_000);

function clearErrors(form) {
  $$("[data-error]", form).forEach((node) => {
    node.textContent = "";
  });
  $$("[aria-invalid]", form).forEach((node) =>
    node.removeAttribute("aria-invalid"),
  );
  $(".form-status", form)?.remove();
}
function displayErrors(form, errors) {
  let first;
  for (const [field, message] of Object.entries(errors)) {
    const input = form.elements.namedItem(field);
    const output = $(`[data-error="${field}"]`, form);
    if (input?.setAttribute) {
      input.setAttribute("aria-invalid", "true");
      first ||= input;
    }
    if (output) {
      output.textContent = message;
      output.id = `${form.id}-${field}-error`;
      input?.setAttribute?.("aria-describedby", output.id);
    }
  }
  (first?.__enhancedFocus || first)?.focus();
}
function status(form, message, success = false) {
  $(".form-status", form)?.remove();
  const output = document.createElement("div");
  output.className = `form-status${success ? " success" : ""}`;
  output.setAttribute("role", success ? "status" : "alert");
  output.textContent = message;
  if (!success) {
    const link = document.createElement("a");
    link.href = `tel:${business.phoneRaw}`;
    link.textContent = ` Позвонить: ${business.phone}`;
    output.append(link);
  }
  $('[type="submit"]', form).before(output);
  output.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function payloadFor(form, type) {
  const payload = Object.fromEntries(new FormData(form));
  payload.type = type;
  payload.consent = form.elements.consent.checked;
  if (type === "certificate") {
    payload.amount = Number(payload.amount);
    if (payload.certificateMode === "service") delete payload.amount;
    else delete payload.serviceId;
  }
  return payload;
}
async function submitRequest(form, type) {
  clearErrors(form);
  if (previewMode) {
    status(form, "Это визуальный предпросмотр. Заявки здесь не отправляются.");
    return;
  }
  const payload = payloadFor(form, type);
  const errors = validateRequest(payload);
  if (Object.keys(errors).length) {
    displayErrors(form, errors);
    if (errors.consent) status(form, errors.consent);
    return;
  }
  if (type === "booking" && !slotState.ready) {
    status(
      form,
      "Не удалось проверить доступное время. Обновите дату или свяжитесь с нами.",
    );
    return;
  }
  const button = $('[type="submit"]', form);
  const text = button.textContent;
  button.disabled = true;
  button.textContent = "Отправляем…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch("/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      if (result.errors) displayErrors(form, result.errors);
      status(
        form,
        result.message ||
          "Не удалось отправить заявку. Попробуйте ещё раз или позвоните.",
      );
      if (response.status === 409) await updateSlots();
      return;
    }
    status(
      form,
      result.message ||
        "Заявка отправлена. Администратор свяжется с вами для подтверждения.",
      true,
    );
    form.reset();
    if (type === "booking") {
      updateBookingEstimate();
      await updateSlots();
    } else updateCertificateMode();
  } catch (error) {
    status(
      form,
      error.name === "AbortError"
        ? "Ответ сервера не получен. Заявка могла поступить — уточните по телефону перед повторной отправкой."
        : "Нет связи с сервером. Проверьте соединение или позвоните.",
    );
  } finally {
    clearTimeout(timer);
    button.disabled = false;
    button.textContent = text;
  }
}
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitRequest(bookingForm, "booking");
});
certificateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitRequest(certificateForm, "certificate");
});

function updateDateBounds() {
  const today = getMoscowNow().date;
  const max = new Date(`${today}T12:00:00Z`);
  max.setUTCDate(max.getUTCDate() + 90);
  bookingForm.elements.date.min = today;
  bookingForm.elements.date.max = max.toISOString().slice(0, 10);
  if (
    !bookingForm.elements.date.value ||
    bookingForm.elements.date.value < today
  )
    bookingForm.elements.date.value = today;
}
function updateBookingEstimate() {
  const serviceId = bookingForm.elements.serviceId.value;
  const carClass = bookingForm.elements.carClass.value;
  const mins = getDuration(serviceId, carClass);
  $("#booking-price").textContent =
    `от ${formatPrice(getPrice(serviceId, carClass))}`;
  $("#booking-duration").textContent =
    mins >= 60
      ? `≈ ${Math.floor(mins / 60)} ч${mins % 60 ? ` ${mins % 60} мин` : ""}`
      : `≈ ${mins} мин`;
  $("#mobile-address-field").hidden = serviceId !== "mobile";
  bookingForm.elements.address.required = serviceId === "mobile";
}
async function updateSlots() {
  const version = ++slotsVersion;
  slotController?.abort();
  const controller = new AbortController();
  slotController = controller;
  slotState.ready = false;
  const { date, serviceId, carClass, time } = bookingForm.elements;
  const previous = time.value;
  time.replaceChildren(new Option("Проверяем время…", ""));
  time.disabled = true;
  if (!date.value) {
    time.replaceChildren(new Option("Выберите дату", ""));
    time.disabled = false;
    return;
  }
  const params = new URLSearchParams({
    date: date.value,
    serviceId: serviceId.value,
    carClass: carClass.value,
  });
  if (previewMode) {
    const slots = getAvailableSlots({
      date: date.value,
      serviceId: serviceId.value,
      carClass: carClass.value,
    });
    time.replaceChildren(
      new Option(slots.length ? "Выберите время" : "Выберите другой день", ""),
    );
    slots.forEach((slot) => time.add(new Option(slot, slot)));
    if (slots.includes(previous)) time.value = previous;
    time.disabled = false;
    slotState = { ready: true, configured: false };
    $("#slot-note").textContent =
      "Предпросмотр: интервалы показаны для примера. Онлайн-запись отключена.";
    return;
  }
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(`/api/availability?${params}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Availability unavailable");
    const result = await response.json();
    if (version !== slotsVersion) return;
    if (!Array.isArray(result.slots)) throw new Error("Invalid slots");
    slotState = { ready: true, configured: Boolean(result.configured) };
    time.replaceChildren(
      new Option(
        result.slots.length ? "Выберите время" : "Нет доступного времени",
        "",
      ),
    );
    result.slots.forEach((slot) => time.add(new Option(slot, slot)));
    if (result.slots.includes(previous)) time.value = previous;
    $("#slot-note").textContent = !result.slots.length
      ? "На эту дату нет подходящих интервалов. Выберите другой день или позвоните."
      : result.configured
        ? "Время московское. Указаны интервалы с учётом длительности услуги."
        : "Онлайн-отправка пока не подключена. Запись доступна по телефону.";
  } catch (error) {
    if (version !== slotsVersion) return;
    time.replaceChildren(new Option("Не удалось проверить время", ""));
    $("#slot-note").textContent =
      "Сервер записи недоступен. Свяжитесь с нами по телефону.";
  } finally {
    clearTimeout(timer);
    if (version === slotsVersion) time.disabled = false;
  }
}
function openBooking(id, classId) {
  clearErrors(bookingForm);
  if (services.some((s) => s.id === id))
    bookingForm.elements.serviceId.value = id;
  if (carClasses.some((c) => c.id === classId))
    bookingForm.elements.carClass.value = classId;
  updateDateBounds();
  updateBookingEstimate();
  updateSlots();
  showDialog(bookingDialog);
  bookingUI?.sync();
  $("#mobile-menu").hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
}
$$("[data-book]").forEach((button) =>
  button.addEventListener("click", () =>
    openBooking(button.dataset.book, $("#price-class")?.value),
  ),
);
["serviceId", "carClass", "date"].forEach((name) =>
  bookingForm.elements[name].addEventListener("change", () => {
    updateBookingEstimate();
    updateSlots();
  }),
);
function updateCertificateMode() {
  const amount = certificateForm.elements.certificateMode.value === "amount";
  $("#certificate-amount-field").hidden = !amount;
  $("#certificate-service-field").hidden = amount;
  certificateForm.elements.amount.required = amount;
  certificateForm.elements.serviceId.required = !amount;
}
$$("[data-certificate]").forEach((button) =>
  button.addEventListener("click", () => {
    clearErrors(certificateForm);
    updateCertificateMode();
    showDialog(certificateDialog);
  }),
);
certificateForm.elements.certificateMode.addEventListener(
  "change",
  updateCertificateMode,
);
$$("[data-telegram]").forEach((button) =>
  button.addEventListener("click", () => {
    if (business.telegramUrl)
      window.open(business.telegramUrl, "_blank", "noopener,noreferrer");
    else showDialog($("#contact-dialog"));
  }),
);

// Pricing and gallery filters keep their states accessible with aria-pressed.
$("#price-class")?.addEventListener("change", (event) => {
  $$("[data-service-price]").forEach((node) => {
    node.textContent = `от ${formatPrice(getPrice(node.dataset.servicePrice, event.target.value))}`;
  });
});
function filters(buttonSelector, itemSelector, itemData, filterData) {
  $$(buttonSelector).forEach((button) =>
    button.addEventListener("click", () => {
      $$(buttonSelector).forEach((node) => {
        const active = node === button;
        node.classList.toggle("active", active);
        node.setAttribute("aria-pressed", String(active));
      });
      $$(itemSelector).forEach((item) => {
        item.hidden =
          button.dataset[filterData] !== "all" &&
          item.dataset[itemData] !== button.dataset[filterData];
      });
    }),
  );
}
filters(
  "[data-service-filter]",
  "[data-category]",
  "category",
  "serviceFilter",
);
filters(
  "[data-gallery-filter]",
  "[data-gallery-category]",
  "galleryCategory",
  "galleryFilter",
);
$$(".compare-range").forEach((input) =>
  input.addEventListener("input", () =>
    input
      .closest(".comparison")
      .style.setProperty("--position", `${input.value}%`),
  ),
);

function updateCalculator() {
  if (!$("#calc-class")) return;
  const classId = $("#calc-class").value;
  const selected = $$('[name="calc-service"]:checked');
  const total = selected.reduce(
    (sum, input) => sum + getPrice(input.value, classId),
    0,
  );
  $("#calc-total").textContent =
    `${selected.length ? "от " : ""}${formatPrice(total)}`;
  $("[data-calc-summary]").textContent = selected.length
    ? `Выбрано услуг: ${selected.length}`
    : "Выберите услуги для расчёта";
  $$("[data-calc-price]").forEach((node) => {
    node.textContent = `от ${formatPrice(getPrice(node.dataset.calcPrice, classId))}`;
  });
}
$("#calc-class")?.addEventListener("change", updateCalculator);
$$('[name="calc-service"]').forEach((input) =>
  input.addEventListener("change", updateCalculator),
);
$("#calc-book")?.addEventListener("click", () => {
  const selected = $$('[name="calc-service"]:checked');
  if (!selected.length) {
    $('[name="calc-service"]').focus();
    $("[data-calc-summary]").textContent =
      "Сначала выберите хотя бы одну услугу";
    return;
  }
  openBooking(selected[0].value, $("#calc-class").value);
  if (selected.length > 1)
    bookingForm.elements.comment.value = `Интересуют услуги: ${selected.map((input) => services.find((s) => s.id === input.value).name).join(", ")}. Прошу согласовать комплекс и время.`;
});

$$("[data-load-map]").forEach((button) =>
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.title = "Special Wash Detailing на Яндекс Картах";
    frame.src = "https://yandex.ru/map-widget/v1/?oid=16332101619&ol=biz&z=16";
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.setAttribute("allowfullscreen", "");
    button.closest("[data-map]").replaceChildren(frame);
  }),
);
const cookieBanner = $("#cookie-banner");
try {
  cookieBanner.hidden = Boolean(localStorage.getItem("sw-cookie-choice"));
} catch {
  cookieBanner.hidden = false;
}
$$("[data-cookie]").forEach((button) =>
  button.addEventListener("click", () => {
    try {
      localStorage.setItem("sw-cookie-choice", button.dataset.cookie);
    } catch {
      /* Choice still applies for this visit. */
    }
    cookieBanner.hidden = true;
  }),
);
$$("[data-cookie-settings]").forEach((button) =>
  button.addEventListener("click", () => {
    cookieBanner.hidden = false;
    $("[data-cookie]", cookieBanner).focus();
  }),
);

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.08 },
  );
  $$(
    ".section-heading,.story-copy,.gift-layout,.service-card,.promotion-card",
  ).forEach((node) => {
    node.classList.add("reveal");
    observer.observe(node);
  });
}

bookingUI = initBookingUI();
initVisuals();
if (previewMode) {
  $$("#booking-form, #certificate-form").forEach((form) => {
    const hint = document.createElement("p");
    hint.className = "fine-print";
    hint.textContent = "Визуальный предпросмотр. Заявки не отправляются.";
    form.prepend(hint);
  });
}
