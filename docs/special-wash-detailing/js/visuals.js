export function initVisuals() {
  // The same segmented control used in the earlier projects, with a silver pill.
  document.querySelectorAll(".tabs").forEach((tabs) => {
    const indicator = document.createElement("span");
    indicator.className = "tab-indicator";
    indicator.setAttribute("aria-hidden", "true");
    tabs.prepend(indicator);
    tabs.classList.add("is-enhanced");
    function place() {
      const current = tabs.querySelector(".tab.active");
      if (!current) return;
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.transform = `translateX(${current.offsetLeft}px)`;
    }
    tabs.addEventListener("click", (event) => {
      if (event.target.closest(".tab")) requestAnimationFrame(place);
    });
    new ResizeObserver(place).observe(tabs);
    place();
  });

  const cards = [...document.querySelectorAll("[data-photo]")];
  if (!cards.length) return;
  const lightbox = document.createElement("dialog");
  lightbox.className = "photo-lightbox";
  lightbox.setAttribute("aria-label", "Просмотр фотографий");
  lightbox.innerHTML =
    '<img class="photo-lightbox-image" alt=""><div class="lightbox-toolbar"><span class="lightbox-caption" aria-live="polite"></span><div class="lightbox-controls"><button type="button" data-prev aria-label="Предыдущее фото">‹</button><button type="button" data-next aria-label="Следующее фото">›</button><button type="button" data-close-photo aria-label="Закрыть фотографию">×</button></div></div>';
  document.body.append(lightbox);
  let current = 0;
  let opener;
  const visibleCards = () => cards.filter((card) => !card.closest("[hidden]"));
  function show(index) {
    const available = visibleCards();
    current = (index + available.length) % available.length;
    const card = available[current];
    const img = lightbox.querySelector("img");
    img.src = card.dataset.photo;
    img.alt = card.querySelector("img").alt;
    lightbox.querySelector(".lightbox-caption").textContent =
      `${card.dataset.photoTitle} · ${current + 1} / ${available.length}`;
  }
  cards.forEach((card) =>
    card.addEventListener("click", () => {
      opener = card;
      show(visibleCards().indexOf(card));
      lightbox.showModal();
    }),
  );
  lightbox
    .querySelector("[data-prev]")
    .addEventListener("click", () => show(current - 1));
  lightbox
    .querySelector("[data-next]")
    .addEventListener("click", () => show(current + 1));
  lightbox
    .querySelector("[data-close-photo]")
    .addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("close", () => opener?.focus());
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    }
  });
  lightbox.addEventListener("click", (event) => {
    const rect = lightbox.getBoundingClientRect();
    if (
      event.target === lightbox &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      lightbox.close();
  });
}
