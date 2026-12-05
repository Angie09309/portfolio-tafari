// ── CONSTANTES REUTILIZABLES (Cambio 2) ──
const ERROR_COLOR = "#ef4444";
const ACTIVE_COLOR = "var(--text)";
const ACTIVE_BG = "rgba(0,0,0,0.06)";

// ── ANIMACIONES DE SCROLL Y MENÚ ACTIVO (Intersection Observer) ──
const navLinks = document.querySelectorAll(".nav-links a");

// Configuración del observador: crea una "zona activa" en el centro de la pantalla
const observerOptions = {
  rootMargin: "-20% 0px -55% 0px",
  threshold: 0,
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    // 1. Control de animación de visibilidad (Añade la clase para el efecto fade-up)
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");

      // 2. Control del menú activo (Resaltado dinámico optimizado)
      const currentId = entry.target.getAttribute("id");

      navLinks.forEach((a) => {
        const isActive = a.getAttribute("href") === "#" + currentId;
        a.style.color = isActive ? ACTIVE_COLOR : "";
        a.style.background = isActive ? ACTIVE_BG : "";
      });
    }
  });
}, observerOptions);

// Ejecutar cuando el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", () => {
  // Observar todas las secciones que tengan un ID (necesario para el menú)

  const sections = document.querySelectorAll("section[id]");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  sections.forEach((section) => {
    if (prefersReducedMotion) {
      section.classList.add("visible");
    }

    observer.observe(section);
  });

  // Hacer el Hero visible inmediatamente al cargar la página
  const hero = document.querySelector("#hero");
  if (hero) {
    hero.classList.add("visible");
    // Forzar el resaltado del primer enlace (Inicio/Hero) al cargar
    const firstLink = document.querySelector('.nav-links a[href="#hero"]');
    if (firstLink) {
      firstLink.style.color = ACTIVE_COLOR;
      firstLink.style.background = ACTIVE_BG;
    }
  }

  const contactForm = document.querySelector(".contact-form-card");

  if (contactForm) {
    contactForm.addEventListener("submit", handleSend);
  }
});

// ── FUNCIONES REUTILIZABLES DE ESTADO DE VALIDACIÓN (Cambio 3) ──
function markAsInvalid(element) {
  if (!element) return;
  element.style.borderColor = ERROR_COLOR;
  element.setAttribute("aria-invalid", "true");
}

function clearInvalid(element) {
  if (!element) return;
  element.style.borderColor = "";
  element.removeAttribute("aria-invalid");
}

// ── VALIDACIONES MODULARIZADAS (Cambio 4) ──
function validateName(input) {
  const isValid = Boolean(input && input.value.trim());
  if (!isValid) {
    markAsInvalid(input);
  } else {
    clearInvalid(input);
  }
  return isValid;
}

function validateEmail(input) {
  const value = input ? input.value.trim() : "";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValid = Boolean(value && emailRegex.test(value));

  if (!isValid) {
    markAsInvalid(input);
  } else {
    clearInvalid(input);
  }
  return isValid;
}

function validateMessage(input) {
  const value = input ? input.value.trim() : "";
  const isValid = value.length >= 10;

  if (!isValid) {
    markAsInvalid(input);
  } else {
    clearInvalid(input);
  }
  return isValid;
}

function validateContactForm(nameInput, emailInput, messageInput) {
  const invalidFields = [];

  if (!validateName(nameInput)) invalidFields.push(nameInput);
  if (!validateEmail(emailInput)) invalidFields.push(emailInput);
  if (!validateMessage(messageInput)) invalidFields.push(messageInput);

  return invalidFields;
}

// ── MANEJO DEL BOTÓN DE ENVÍO Y VALIDACIÓN (HU-05) ──
async function handleSend(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const btn = form.querySelector(".btn-send");

  const name = document.getElementById("contact-name");
  const email = document.getElementById("contact-email");
  const message = document.getElementById("contact-message");

  const errors = validateContactForm(name, email, message);

  if (errors.length > 0) {
    errors[0].focus();
    return;
  }

  const originalContent = btn.innerHTML;

  btn.disabled = true;
  btn.textContent = "Enviando...";

  try {
    const response = await fetch("https://formspree.io/f/xrbaolpn", {
      method: "POST",
      body: new FormData(form),
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Error al enviar el mensaje");
    }

    alert("¡Mensaje enviado correctamente!");
    form.reset();
    [name, email, message].forEach(clearInvalid);
  } catch (error) {
    alert("No se pudo enviar el mensaje. Inténtalo nuevamente.");
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalContent;
  }
}

// Mostrar y ocultar detalles de los proyectos
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-details-toggle]");

  if (!button) return;

  const detailsId = button.getAttribute("aria-controls");
  const details = document.getElementById(detailsId);

  if (!details) return;

  const isExpanded = button.getAttribute("aria-expanded") === "true";

  details.hidden = isExpanded;
  button.setAttribute("aria-expanded", String(!isExpanded));
  button.textContent = isExpanded ? "Ver detalles" : "Ocultar detalles";
});
