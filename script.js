document.addEventListener("DOMContentLoaded", () => {
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  document.body.appendChild(toastEl);

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3800);
  }

  const modalBackdrop = document.createElement("div");
  modalBackdrop.className = "modal-backdrop";
  modalBackdrop.innerHTML = `
    <div class="modal-window" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" aria-label="Закрыть окно">&times;</button>
      <div class="modal-body-slot"></div>
    </div>
  `;
  document.body.appendChild(modalBackdrop);

  const modalWindow = modalBackdrop.querySelector(".modal-window");
  const modalSlot = modalBackdrop.querySelector(".modal-body-slot");
  const modalCloseBtn = modalBackdrop.querySelector(".modal-close");

  function openModal(html, wide = false) {
    modalWindow.classList.toggle("modal-window-wide", wide);
    modalSlot.innerHTML = html;
    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  const galleryItems = Array.from(document.querySelectorAll(".gallery-item img"));
  const lightbox = document.createElement("div");
  lightbox.className = "modal-backdrop";
  lightbox.innerHTML = `
    <button type="button" class="modal-close" style="top:20px;right:24px;z-index:2010;" aria-label="Закрыть галерею">&times;</button>
    <button type="button" class="lightbox-nav lightbox-prev" aria-label="Предыдущее фото">&#8249;</button>
    <div class="lightbox-content">
      <img src="" alt="" class="lightbox-img">
    </div>
    <button type="button" class="lightbox-nav lightbox-next" aria-label="Следующее фото">&#8250;</button>
    <div class="lightbox-caption"></div>
  `;
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector(".lightbox-img");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const lbClose = lightbox.querySelector(".modal-close");
  const lbPrev = lightbox.querySelector(".lightbox-prev");
  const lbNext = lightbox.querySelector(".lightbox-next");
  let currentPhotoIndex = 0;

  function showLightbox(index) {
    if (!galleryItems.length) return;
    currentPhotoIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentPhotoIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent = `${currentPhotoIndex + 1} / ${galleryItems.length} — ${item.alt}`;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  galleryItems.forEach((img, idx) => {
    img.parentElement.addEventListener("click", () => showLightbox(idx));
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => showLightbox(currentPhotoIndex - 1));
  lbNext.addEventListener("click", () => showLightbox(currentPhotoIndex + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    } else if (lightbox.classList.contains("open")) {
      if (e.key === "ArrowLeft") showLightbox(currentPhotoIndex - 1);
      if (e.key === "ArrowRight") showLightbox(currentPhotoIndex + 1);
    }
  });

  const header = document.querySelector(".site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateScrollState() {
    header.classList.toggle("scrolled", window.scrollY > 40);
    const scrollPos = window.scrollY + 180;
    let activeId = sections[0] ? sections[0].id : "";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", updateScrollState);
  updateScrollState();

  const consultBtn = document.querySelector(".btn-header");
  if (consultBtn) {
    consultBtn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(`
        <p class="modal-eyebrow">консультация</p>
        <h3 class="modal-title">Заказать бесплатную консультацию</h3>
        <p class="modal-text">Оставьте имя и контакт — наш гид свяжется с вами и подберёт маршрут под ваш уровень подготовки.</p>
        <form class="modal-form" id="consult-form">
          <div class="modal-field">
            <label for="consult-name">Ваше имя</label>
            <input type="text" id="consult-name" placeholder="Например, Алина" required>
          </div>
          <div class="modal-field">
            <label for="consult-phone">Телефон или Telegram</label>
            <input type="text" id="consult-phone" placeholder="+7 (700) 000-00-00" required>
          </div>
          <div class="modal-field">
            <label for="consult-topic">Интересующее направление</label>
            <select id="consult-topic">
              <option value="Озеро возле гор">Озеро возле гор — 480 $</option>
              <option value="Ночь в горах">Ночь в горах — 500 $</option>
              <option value="Йога в горах">Йога в горах — 230 $</option>
              <option value="Другое">Другое направление</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Отправить заявку</button>
        </form>
      `);
      document.getElementById("consult-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        const name = document.getElementById("consult-name").value.trim();
        closeModal();
        showToast(`Спасибо, ${name}! Заявка на консультацию отправлена.`);
      });
    });
  }

  const searchForm = document.querySelector(".tour-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const locSelect = document.getElementById("tour-location");
      const dateInput = document.getElementById("tour-date");
      const partSelect = document.getElementById("tour-participants");

      const locText = locSelect.value ? locSelect.options[locSelect.selectedIndex].text : "Любая локация";
      const dateText = dateInput.value || "Любая дата";
      const partText = partSelect.value ? partSelect.options[partSelect.selectedIndex].text : "от 4 человек";

      openModal(`
        <p class="modal-eyebrow">подбор программы</p>
        <h3 class="modal-title">Найдено 3 подходящих тура</h3>
        <div class="modal-meta-row">
          <span class="modal-badge">${locText}</span>
          <span class="modal-badge">${dateText}</span>
          <span class="modal-badge">${partText}</span>
        </div>
        <p class="modal-text">Мы подобрали для вас лучшие маршруты из раздела «Популярные направления». Вы можете открыть карточку тура ниже или оставить заявку.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <a href="#popular" class="btn btn-primary" id="goto-popular">Смотреть туры</a>
          <button type="button" class="btn btn-light" style="border-color:#1a3e3e;" id="close-search-modal">Закрыть</button>
        </div>
      `);
      document.getElementById("goto-popular").addEventListener("click", closeModal);
      document.getElementById("close-search-modal").addEventListener("click", closeModal);
    });
  }

  const playBtn = document.querySelector(".play-btn");
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      openModal(`
        <p class="modal-eyebrow">о нашем походе</p>
        <h3 class="modal-title">Видеообзор экспедиции «РумТибет»</h3>
        <img src="images/about-front.jpg" alt="Альпийский домик в горах" class="modal-image">
        <p class="modal-text">В этом маршруте мы проходим живописные перевалы, ночуем в горных приютах и встречаем рассветы над облаками вместе с опытными инструкторами.</p>
        <button type="button" class="btn btn-primary" id="video-book-btn">Узнать программу</button>
      `, true);
      document.getElementById("video-book-btn").addEventListener("click", () => {
        closeModal();
        document.querySelector("#programs").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  const tourDetails = {
    "Озеро возле гор": "5 дней в окружении кристально чистых горных озёр и альпийских лугов. Включено: трансфер, питание, снаряжение и сопровождение сертифицированного гида.",
    "Ночь в горах": "3-дневное приключение с палатками под звёздным небом. Идеальный формат для компании друзей: костёр, горный чай и фотосессия Млечного Пути.",
    "Йога в горах": "4 дня перезагрузки в тишине горных вершин. Ежедневные практики на рассвете, дыхательные техники, пешие прогулки и вегетарианское меню."
  };

  document.querySelectorAll(".tour-card").forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.querySelector(".tour-title").textContent.trim();
      const subtitle = card.querySelector(".tour-subtitle").textContent.trim();
      const price = card.querySelector(".tour-price").textContent.trim();
      const rating = card.querySelector(".tour-rating span").textContent.trim();
      const imgSrc = card.querySelector(".tour-img").src;
      const desc = tourDetails[title] || "Незабываемое горное путешествие с командой единомышленников.";

      openModal(`
        <img src="${imgSrc}" alt="${title}" class="modal-image">
        <p class="modal-eyebrow">${subtitle}</p>
        <h3 class="modal-title">${title}</h3>
        <div class="modal-meta-row">
          <span class="modal-badge">★ ${rating}</span>
          <span class="modal-badge">${price}</span>
        </div>
        <p class="modal-text">${desc}</p>
        <form class="modal-form" id="book-tour-form">
          <div class="modal-field">
            <label for="book-email">E-mail для бронирования</label>
            <input type="email" id="book-email" placeholder="name@domain.com" required>
          </div>
          <button type="submit" class="btn btn-primary">Забронировать тур</button>
        </form>
      `);
      document.getElementById("book-tour-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        closeModal();
        showToast(`Бронь на тур «${title}» оформлена! Мы отправили детали на почту.`);
      });
    });
  });

  const fullArticles = {
    "Красивая Италя, какая она в реальности?": "Цветные домики на скалах Чинкве-Терре выглядят как открытка, но лучше всего приезжать сюда в межсезонье — в апреле или сентябре. Утром тропы почти пустые, а закаты над Лигурийским морем становятся особенно мягкими.",
    "Долой сомнения! Весь мир открыт для вас!": "Главный страх перед первым самостоятельным путешествием — неизвестность. Начните с короткого маршрута на 4–5 дней, соберите компактный рюкзак и доверьтесь проверенному плану. Первый шаг всегда самый ценный.",
    "Как подготовиться к путешествию в одиночку?": "Проверьте страховку, сохраните офлайн-карты и список контактов, заранее забронируйте первую ночь. Одиночная поездка дарит свободу темпа и неожиданные знакомства с интересными людьми.",
    "Индия ... летим?": "Агра, Джайпур и горные склоны севера Индии — маршрут контрастов. Утром лучше посещать Тадж-Махал на самом рассвете, чтобы избежать жары и увидеть мрамор в розовом свете."
  };

  document.querySelectorAll(".blog-card").forEach((card) => {
    const links = card.querySelectorAll(".blog-title-link, .blog-read-more");
    links.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const title = card.querySelector(".blog-title-link").textContent.trim();
        const date = card.querySelector(".blog-date").textContent.trim();
        const imgSrc = card.querySelector(".blog-img").src;
        const body = fullArticles[title] || card.querySelector(".blog-excerpt").textContent.trim();

        openModal(`
          <img src="${imgSrc}" alt="${title}" class="modal-image">
          <p class="modal-eyebrow">${date}</p>
          <h3 class="modal-title">${title}</h3>
          <p class="modal-text">${body}</p>
          <button type="button" class="btn btn-primary" id="close-article-btn">Закрыть статью</button>
        `, true);
        document.getElementById("close-article-btn").addEventListener("click", closeModal);
      });
    });
  });

  const newsletterForm = document.querySelector(".newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletter-email");
      const email = emailInput.value.trim();
      if (!email) return;

      let statusEl = newsletterForm.querySelector(".newsletter-status");
      if (!statusEl) {
        statusEl = document.createElement("p");
        statusEl.className = "newsletter-status";
        newsletterForm.appendChild(statusEl);
      }
      statusEl.textContent = `Вы успешно подписались на рассылку (${email})!`;
      showToast("Подписка на новости оформлена!");
      newsletterForm.reset();
    });
  }
});
