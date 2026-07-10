// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
}

// Contact form — submits to the backend and stores a lead
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const nameError = document.getElementById('nameError');
    const phoneError = document.getElementById('phoneError');
    const successMessage = document.getElementById('successMessage');

    nameError.textContent = '';
    phoneError.textContent = '';
    successMessage.textContent = '';

    let valid = true;
    if (!nameInput.value.trim()) {
      nameError.textContent = 'Атыңызды енгізіңіз';
      valid = false;
    }
    if (!phoneInput.value.trim()) {
      phoneError.textContent = 'Телефон нөміріңізді енгізіңіз';
      valid = false;
    }
    if (!valid) return;

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          phone: phoneInput.value.trim()
        })
      });
      const data = await res.json();

      if (data.ok) {
        successMessage.textContent = 'Рахмет! Жақын арада хабарласамыз.';
        contactForm.reset();
      } else {
        phoneError.textContent = data.error || 'Қате пайда болды';
      }
    } catch (err) {
      phoneError.textContent = 'Серверге қосыла алмадық, кейінірек көріңіз';
    }
  });
}
