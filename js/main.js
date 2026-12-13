// элементы на странице
var header = document.querySelector("[data-header]");
var burger = document.querySelector("[data-burger]");
var nav = document.querySelector("[data-nav]");
var search = document.querySelector("[data-search]");
var searchOpeners = document.querySelectorAll("[data-search-open]");
var searchClose = document.querySelector("[data-search-close]");
var searchInput = document.querySelector("[data-search-input]");
var form = document.querySelector("[data-feedback]");
var carousel = document.querySelector("[data-carousel]");
var prevBtn = document.querySelector("[data-carousel-prev]");
var nextBtn = document.querySelector("[data-carousel-next]");

// тут меню закрывается
function closeNav() {
  if (burger) {
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }
  if (nav) {
    nav.classList.remove("is-open");
  }
  document.body.classList.remove("nav-open");
}

// тут меню открывается
function openNav() {
  if (burger) {
    burger.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Закрыть меню");
  }
  if (nav) {
    nav.classList.add("is-open");
  }
  document.body.classList.add("nav-open");
}

// обработчик бургера
if (burger) {
  burger.addEventListener("click", function () {
    if (burger.classList.contains("is-open")) {
      closeNav();
    } else {
      openNav();
    }
  });
}

if (nav) {
  var navLinks = nav.querySelectorAll("a");
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener("click", closeNav);
  }
}

window.addEventListener("resize", function () {
  if (window.innerWidth >= 1024) {
    closeNav();
  }
});

// шапка при прокрутке
function checkHeaderScroll() {
  if (!header || !header.classList.contains("header--overlay")) {
    return;
  }
  header.classList.toggle("header--scrolled", window.scrollY > 40);
}

window.addEventListener("scroll", checkHeaderScroll, { passive: true });
checkHeaderScroll();

// поиск
var lastFocus = null;

function openSearch() {
  closeNav();
  lastFocus = document.activeElement;
  if (search) {
    search.removeAttribute("inert");
    search.classList.add("is-open");
  }
  setTimeout(function () {
    if (searchInput) {
      searchInput.focus();
    }
  }, 50);
}

function closeSearch() {
  if (!search || !search.classList.contains("is-open")) {
    return;
  }
  search.classList.remove("is-open");
  search.setAttribute("inert", "");
  if (lastFocus) {
    lastFocus.focus();
  }
}

for (var s = 0; s < searchOpeners.length; s++) {
  searchOpeners[s].addEventListener("click", function (event) {
    event.preventDefault();
    openSearch();
  });
}

if (searchClose) {
  searchClose.addEventListener("click", closeSearch);
}

if (search) {
  search.addEventListener("click", function (event) {
    if (event.target === search) {
      closeSearch();
    }
  });
}

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNav();
    closeSearch();
  }
});

// волна на кнопках
var buttons = document.querySelectorAll(".btn");

for (var b = 0; b < buttons.length; b++) {
  buttons[b].addEventListener("click", function (event) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    var button = event.currentTarget;
    var box = button.getBoundingClientRect();
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.left = event.clientX - box.left + "px";
    dot.style.top = event.clientY - box.top + "px";
    button.appendChild(dot);
    dot.addEventListener("animationend", function () {
      dot.remove();
    });
  });
}

// появление блоков
var revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  var observer = new IntersectionObserver(
    function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          entries[e].target.classList.add("is-visible");
          observer.unobserve(entries[e].target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  for (var r = 0; r < revealItems.length; r++) {
    observer.observe(revealItems[r]);
  }
} else {
  for (var q = 0; q < revealItems.length; q++) {
    revealItems[q].classList.add("is-visible");
  }
}

// карусель букетов
function scrollCarousel(direction) {
  if (!carousel) {
    return;
  }
  var card = carousel.querySelector(".popular-card");
  var cardWidth = 280;
  if (card) {
    cardWidth = card.getBoundingClientRect().width;
  }
  carousel.scrollBy({ left: direction * (cardWidth + 30), behavior: "smooth" });
}

if (prevBtn) {
  prevBtn.addEventListener("click", function () {
    scrollCarousel(-1);
  });
}

if (nextBtn) {
  nextBtn.addEventListener("click", function () {
    scrollCarousel(1);
  });
}

// ошибки формы
function setError(field, message) {
  field.classList.toggle("is-invalid", message !== "");
  var errorBox = field.nextElementSibling;
  if (errorBox && errorBox.classList.contains("form__error")) {
    errorBox.textContent = message;
  }
}

// отправка формы
if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var nameField = form.querySelector("[name='name']");
    var phoneField = form.querySelector("[name='phone']");
    var messageField = form.querySelector("[name='message']");
    var status = form.querySelector("[data-form-status]");
    var submitButton = form.querySelector("[type='submit']");
    var isValid = true;

    if (nameField.value.trim().length < 2) {
      setError(nameField, "Введите имя");
      isValid = false;
    } else {
      setError(nameField, "");
    }

    var phoneValue = phoneField.value.replace(/\s/g, "");
    if (!/^\+?[0-9()]{10,}$/.test(phoneValue)) {
      setError(phoneField, "Введите телефон");
      isValid = false;
    } else {
      setError(phoneField, "");
    }

    if (messageField.value.trim() === "") {
      setError(messageField, "Напишите сообщение");
      isValid = false;
    } else {
      setError(messageField, "");
    }

    if (!isValid) {
      return;
    }

    submitButton.disabled = true;
    status.textContent = "Отправляем…";

    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameField.value,
        phone: phoneField.value,
        message: messageField.value
      })
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Ошибка отправки");
        }
        status.textContent = "Сообщение отправлено. Мы свяжемся с вами.";
        form.reset();
      })
      .catch(function () {
        status.textContent = "Не удалось отправить. Попробуйте ещё раз.";
      })
      .then(function () {
        submitButton.disabled = false;
      });
  });
}
