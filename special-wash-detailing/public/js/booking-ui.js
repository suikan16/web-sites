import { carClasses, services } from "../../shared/content.mjs?v=5";
import { assetUrl } from "./asset-url.mjs";
import {
  formatPrice,
  getDuration,
  getMoscowNow,
  getPrice,
} from "../../shared/core.mjs?v=5";

const make = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};
const change = (control) => {
  control.dispatchEvent(new Event("input", { bubbles: true }));
  control.dispatchEvent(new Event("change", { bubbles: true }));
};
const durationText = (minutes) =>
  minutes < 60
    ? `${minutes} мин`
    : `${Math.floor(minutes / 60)} ч${minutes % 60 ? ` ${minutes % 60} мин` : ""}`;
let mounted;

// Every enhancement writes back to its original control; FormData stays unchanged.
export function initBookingUI() {
  if (mounted) return mounted;
  const forms = [
    ...document.querySelectorAll("#booking-form, #certificate-form"),
  ];
  const updates = [];
  const sync = () => updates.forEach((update) => update());

  function proxy(control, target) {
    control.__enhancedFocus = target;
    const reflect = () =>
      ["aria-invalid", "aria-describedby"].forEach((name) => {
        const value = control.getAttribute(name);
        if (value === null) target.removeAttribute(name);
        else target.setAttribute(name, value);
      });
    new MutationObserver(reflect).observe(control, {
      attributes: true,
      attributeFilter: ["aria-invalid", "aria-describedby"],
    });
    reflect();
  }

  function choices(select, className, label, options) {
    const group = make("div", `bu-choices ${className}`);
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    group.tabIndex = -1;
    const buttons = options.map((option) => {
      const button = make("button", "bu-choice");
      button.type = "button";
      button.dataset.value = option.value;
      if (className === "bu-cars") {
        const image = make("img", "bu-car-photo");
        image.src = assetUrl(option.image);
        image.alt = "";
        image.width = 320;
        image.height = 160;
        image.loading = "lazy";
        image.decoding = "async";
        button.append(image);
      }
      button.append(make("span", "", option.label));
      button.setAttribute("aria-label", option.fullLabel || option.label);
      button.addEventListener("click", () => {
        select.value = option.value;
        change(select);
      });
      group.append(button);
      return button;
    });
    const update = () =>
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.value === select.value),
        );
        button.disabled = select.disabled;
      });
    select.after(group);
    select.hidden = true;
    proxy(select, group);
    select.addEventListener("change", update);
    updates.push(update);
  }

  function servicePicker(select) {
    const form = select.form;
    const dialog = select.closest("dialog");
    const field = make("div", "bu-select");
    const trigger = make("button", "bu-select-trigger");
    trigger.type = "button";
    const copy = make("span", "bu-select-copy");
    const title = make("span", "bu-select-title");
    const summary = make("small", "bu-select-summary");
    copy.append(title, summary);
    trigger.append(copy, make("span", "bu-chevron", "⌄"));
    const popup = make("div", "bu-select-popup");
    popup.id = `${form.id}-services-list`;
    popup.setAttribute("role", "listbox");
    popup.setAttribute("aria-label", "Выберите услугу");
    popup.setAttribute("data-native-scroll", "");
    popup.hidden = true;
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-controls", popup.id);
    trigger.setAttribute("aria-expanded", "false");
    field.append(trigger);
    select.after(field);
    (dialog || field).append(popup);
    select.hidden = true;
    proxy(select, trigger);
    let active = 0,
      items = [],
      search = "",
      searchedAt = 0;
    const subtitle = (option) => {
      const service = services.find((item) => item.id === option.value);
      const classId = form.elements.carClass?.value || "sedan";
      return service
        ? `${durationText(getDuration(service.id, classId))} · от ${formatPrice(getPrice(service.id, classId))}`
        : "";
    };
    function highlight() {
      items.forEach((item, index) =>
        item.classList.toggle("is-active", index === active),
      );
      if (items[active]) {
        trigger.setAttribute("aria-activedescendant", items[active].id);
        items[active].scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
    function close() {
      popup.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      trigger.removeAttribute("aria-activedescendant");
    }
    function place() {
      if (popup.hidden) return;
      const rect = trigger.getBoundingClientRect();
      const height = window.visualViewport?.height || innerHeight;
      const width = window.visualViewport?.width || innerWidth;
      const above = rect.top - 16,
        below = height - rect.bottom - 16;
      const up = below < 240 && above > below;
      popup.style.width = `${Math.min(Math.max(rect.width, 290), width - 24)}px`;
      popup.style.left = `${Math.max(12, Math.min(rect.left, width - popup.offsetWidth - 12))}px`;
      popup.style.maxHeight = `${Math.max(100, Math.min(350, up ? above : below))}px`;
      popup.style.top = `${up ? Math.max(12, rect.top - popup.offsetHeight - 8) : rect.bottom + 8}px`;
    }
    function update() {
      const option = select.selectedOptions[0];
      title.textContent = option?.text || "Выберите услугу";
      summary.textContent = option ? subtitle(option) : "";
      trigger.setAttribute(
        "aria-label",
        `Услуга: ${title.textContent}. ${summary.textContent}`,
      );
      trigger.disabled = select.disabled;
      items = [...select.options].map((option, index) => {
        const item = make("div", "bu-select-option");
        item.id = `${popup.id}-${index}`;
        item.dataset.index = index;
        item.setAttribute("role", "option");
        item.setAttribute(
          "aria-selected",
          String(index === select.selectedIndex),
        );
        item.setAttribute("aria-disabled", String(option.disabled));
        const text = make("span");
        text.append(
          make("strong", "", option.text),
          make("small", "", subtitle(option)),
        );
        item.append(text, make("span", "bu-option-check", "✓"));
        return item;
      });
      popup.replaceChildren(...items);
      if (select.disabled) close();
    }
    function open() {
      if (select.disabled) return;
      document.dispatchEvent(
        new CustomEvent("booking-ui:select-open", { detail: trigger }),
      );
      update();
      active = Math.max(0, select.selectedIndex);
      popup.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      place();
      highlight();
    }
    function choose(index) {
      if (!select.options[index] || select.options[index].disabled) return;
      select.selectedIndex = index;
      change(select);
      close();
      trigger.focus();
    }
    trigger.addEventListener("click", () => (popup.hidden ? open() : close()));
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !popup.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      if (event.key === "Tab") {
        close();
        return;
      }
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        const wasClosed = popup.hidden;
        if (wasClosed) open();
        const direction = event.key === "ArrowUp" ? -1 : 1;
        if (event.key === "Home") active = 0;
        else if (event.key === "End") active = items.length - 1;
        else if (!wasClosed)
          active = (active + direction + items.length) % items.length;
        for (
          let count = 0;
          count < items.length && select.options[active]?.disabled;
          count++
        )
          active = (active + direction + items.length) % items.length;
        highlight();
      } else if (["Enter", " "].includes(event.key) && !popup.hidden) {
        event.preventDefault();
        choose(active);
      } else if (
        event.key.length === 1 &&
        event.key !== " " &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        search =
          (Date.now() - searchedAt < 700 ? search : "") +
          event.key.toLocaleLowerCase("ru");
        searchedAt = Date.now();
        const index = [...select.options].findIndex(
          (option) =>
            !option.disabled &&
            option.text.toLocaleLowerCase("ru").startsWith(search),
        );
        if (index >= 0) {
          event.preventDefault();
          if (popup.hidden) open();
          active = index;
          highlight();
        }
      }
    });
    popup.addEventListener("pointerdown", (event) => event.preventDefault());
    popup.addEventListener("click", (event) => {
      const option = event.target.closest("[data-index]");
      if (option) choose(Number(option.dataset.index));
    });
    document.addEventListener("pointerdown", (event) => {
      if (!field.contains(event.target) && !popup.contains(event.target))
        close();
    });
    document.addEventListener("booking-ui:select-open", (event) => {
      if (event.detail !== trigger) close();
    });
    document.addEventListener("scroll", place, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", place);
    dialog?.addEventListener("close", close);
    select.addEventListener("change", update);
    form.elements.carClass?.addEventListener("change", update);
    new MutationObserver(update).observe(select, {
      childList: true,
      attributes: true,
      attributeFilter: ["disabled"],
    });
    updates.push(update);
  }

  function dates(input) {
    const group = make("div", "bu-quick-dates");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Ближайшие даты");
    const buttons = ["Сегодня", "Завтра", "Послезавтра"].map((label, index) => {
      const button = make("button", "bu-date");
      button.type = "button";
      button.append(make("strong", "", label), make("small"));
      button.addEventListener("click", () => {
        input.value = button.dataset.date;
        change(input);
      });
      group.append(button);
      return { button, index };
    });
    input.before(group);
    input.closest(".field")?.classList.add("bu-date-field");
    const update = () =>
      buttons.forEach(({ button, index }) => {
        const date = new Date(`${getMoscowNow().date}T12:00:00Z`);
        date.setUTCDate(date.getUTCDate() + index);
        button.dataset.date = date.toISOString().slice(0, 10);
        button.querySelector("small").textContent = date.toLocaleDateString(
          "ru-RU",
          { day: "numeric", month: "short", timeZone: "Europe/Moscow" },
        );
        button.setAttribute(
          "aria-pressed",
          String(input.value === button.dataset.date),
        );
        button.disabled =
          input.disabled ||
          Boolean(input.min && button.dataset.date < input.min) ||
          Boolean(input.max && button.dataset.date > input.max);
      });
    input.addEventListener("change", update);
    updates.push(update);
  }

  function slots(select) {
    const group = make("div", "bu-slots");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Свободное время по Москве");
    group.tabIndex = -1;
    const note = make("p", "bu-slots-status");
    note.setAttribute("role", "status");
    const grid = make("div", "bu-slot-grid");
    group.append(note, grid);
    select.after(group);
    select.closest(".field")?.classList.add("bu-time-field");
    proxy(select, group);
    const update = () => {
      const options = [...select.options].filter((option) =>
        /^\d{2}:\d{2}$/.test(option.value),
      );
      select.hidden = options.length > 0;
      group.setAttribute("aria-busy", String(select.disabled));
      note.hidden = options.length > 0;
      note.textContent = select.disabled
        ? "Проверяем свободные интервалы…"
        : select.options[0]?.text || "Выберите дату для записи.";
      grid.replaceChildren(
        ...options.map((option) => {
          const button = make("button", "bu-slot", option.text);
          button.type = "button";
          button.disabled = select.disabled || option.disabled;
          button.setAttribute(
            "aria-pressed",
            String(option.value === select.value),
          );
          button.addEventListener("click", () => {
            select.value = option.value;
            grid
              .querySelectorAll("button")
              .forEach((item) =>
                item.setAttribute("aria-pressed", String(item === button)),
              );
            change(select);
          });
          return button;
        }),
      );
    };
    select.addEventListener("change", () =>
      grid
        .querySelectorAll("button")
        .forEach((button) =>
          button.setAttribute(
            "aria-pressed",
            String(button.textContent === select.value),
          ),
        ),
    );
    new MutationObserver(update).observe(select, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled"],
    });
    updates.push(update);
  }

  forms.forEach((form) => {
    form.classList.add("booking-ui");
    if (form.elements.carClass) {
      choices(
        form.elements.carClass,
        "bu-cars",
        "Класс автомобиля",
        carClasses.map((car) => ({
          value: car.id,
          label: car.id === "sedan" ? "Легковой" : car.name,
          fullLabel: car.name,
          image: car.image,
        })),
      );
      dates(form.elements.date);
      slots(form.elements.time);
    }
    servicePicker(form.elements.serviceId);
    if (form.elements.certificateMode)
      choices(form.elements.certificateMode, "bu-mode", "Вариант сертификата", [
        { value: "amount", label: "На сумму" },
        { value: "service", label: "На услугу" },
      ]);
    form.addEventListener("reset", () => setTimeout(sync, 0));
    const dialog = form.closest("dialog");
    if (dialog)
      new MutationObserver(sync).observe(dialog, {
        attributes: true,
        attributeFilter: ["open"],
      });
  });
  mounted = { sync };
  sync();
  return mounted;
}
