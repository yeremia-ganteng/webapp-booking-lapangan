const courts = {
  futsal: { name: "Lapangan Futsal", short: "Futsal", base: 80000, evening: 100000, image: "../preview-assets/hero-court.svg" },
  badminton: { name: "Lapangan Badminton", short: "Badminton", base: 60000, evening: 75000, image: "../preview-assets/badminton-court.svg" },
  basket: { name: "Lapangan Basket", short: "Basket", base: 70000, evening: 90000, image: "../preview-assets/basket-court.svg" }
};
const hours = ["06.00", "07.00", "08.00", "09.00", "10.00", "11.00", "12.00", "13.00", "14.00", "15.00", "16.00", "17.00", "18.00", "19.00", "20.00", "21.00", "22.00", "23.00"];
const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const state = {
  court: "futsal",
  dateOffset: 0,
  selected: new Set(),
  name: "",
  phone: "",
  paymentId: "",
  countdownTimer: null,
  activeModal: null,
  returnFocus: null
};
const grid = document.getElementById("schedule-grid");
const drawer = document.getElementById("booking-drawer");
const drawerContent = document.getElementById("drawer-content");
const paymentModal = document.getElementById("payment-modal");
const paymentContent = document.getElementById("payment-content");
const toast = document.getElementById("toast");
const focusableSelector = "button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex='-1'])";

const money = (value) => `Rp${value.toLocaleString("id-ID")}`;
const getSelectedCourt = () => courts[state.court];
const getDate = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + state.dateOffset);
  return date;
};
const dateLabel = (date) => `${dayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]}`;
const shortDate = (date) => `${dayNames[date.getDay()].slice(0, 3)}, ${date.getDate()} ${monthNames[date.getMonth()].slice(0, 3)}`;
const priceFor = (hour, court = getSelectedCourt()) => hour >= "18.00" ? court.evening : court.base;
const isWeekend = (date) => [0, 6].includes(date.getDay());

function statusFor(hour, dateOffset = state.dateOffset, courtKey = state.court) {
  const key = `${courtKey}-${dateOffset}-${hour}`;
  const held = ["futsal-0-07.00", "futsal-0-13.00", "futsal-0-14.00", "badminton-0-06.00", "badminton-0-16.00", "basket-0-09.00", "basket-0-10.00"];
  const filled = ["futsal-0-08.00", "futsal-0-19.00", "futsal-0-20.00", "futsal-1-18.00", "badminton-0-09.00", "badminton-0-17.00", "badminton-1-20.00", "basket-0-18.00", "basket-0-19.00"];
  if (filled.includes(key)) return "filled";
  if (held.includes(key)) return "held";
  if (dateOffset === 0 && ["06.00", "07.00", "08.00"].includes(hour)) return "filled";
  return "available";
}

function updateDateLabel() {
  const date = getDate();
  document.getElementById("date-label").textContent = dateLabel(date);
  document.getElementById("date-hint").textContent = state.dateOffset === 0 ? "Pilih jam berurutan untuk sesi Anda" : "Jadwal tersedia sampai H+14";
}

function renderDatePicker() {
  const picker = document.getElementById("date-picker");
  picker.innerHTML = "";
  const today = getDate();
  for (let day = 0; day < 6; day += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + day);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "date-option";
    button.dataset.offset = String(state.dateOffset + day);
    button.setAttribute("aria-pressed", String(state.dateOffset === day));
    button.innerHTML = `<strong>${date.getDate()}</strong><span>${dayNames[date.getDay()].slice(0, 3)}</span>`;
    button.addEventListener("click", () => {
      state.dateOffset = Number(button.dataset.offset);
      state.selected.clear();
      renderSchedule();
      closeDrawer();
    });
    picker.appendChild(button);
  }
}

function renderSchedule() {
  grid.innerHTML = "";
  const head = document.createElement("div");
  head.className = "schedule-label";
  head.innerHTML = "<span>Jam</span><strong>WIB</strong>";
  grid.appendChild(head);
  hours.forEach((hour) => {
    const status = statusFor(hour, state.dateOffset, state.court);
    const slotDate = getDate();
    const statusLabel = status === "available" ? "tersedia" : status === "held" ? "ditahan" : "terisi";
    const statusCell = document.createElement("div");
    statusCell.className = `schedule-status ${status === "available" ? "is-available" : `is-${status}`}`;
    statusCell.innerHTML = `<span class="status-dot" aria-hidden="true"></span><strong>${statusLabel}</strong>`;
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "schedule-slot";
    const selected = state.selected.has(`${state.dateOffset}-${hour}`);
    slot.dataset.slot = `${state.dateOffset}-${hour}`;
    slot.setAttribute("aria-label", `${hour}, ${shortDate(slotDate)}, ${statusLabel}, ${money(priceFor(hour))}`);
    slot.innerHTML = `<strong>${money(priceFor(hour))}</strong>`;
    slot.classList.toggle("is-selected", selected);
    if (status !== "available") slot.classList.add(`is-${status}`);
    if (status !== "available") slot.disabled = true;
    slot.addEventListener("click", () => toggleSlot(`${state.dateOffset}-${hour}`, status));
    const rowStart = grid.children.length + 1;
    grid.style.gridTemplateRows = "auto";
    const hourLabel = document.createElement("div");
    hourLabel.className = "schedule-label";
    hourLabel.innerHTML = `<strong>${hour}</strong><span>${hour >= "18.00" ? "Malam" : "Reguler"}</span>`;
    grid.appendChild(hourLabel);
    grid.appendChild(statusCell);
    grid.appendChild(slot);
    hourLabel.style.gridRow = String(rowStart);
    statusCell.style.gridRow = String(rowStart);
    slot.style.gridRow = String(rowStart);
  });
  renderDatePicker();
  updateDateLabel();
}

function isConsecutiveSlots() {
  const slots = [...state.selected].map((item) => {
    const [offset, hour] = item.split("-");
    return { offset: Number(offset), hour: Number(hour.split(".")[0]) };
  });
  if (!slots.length) return false;
  const first = slots[0];
  return slots.every((slot, index) => slot.offset === first.offset && slot.hour === first.hour + index);
}

function toggleSlot(key, status) {
  if (status !== "available") return;
  if (state.selected.has(key)) state.selected.delete(key);
  else state.selected.add(key);
  if (!isConsecutiveSlots() && state.selected.size > 1) {
    state.selected.delete(key);
    showToast("Pilih jam yang berurutan pada satu hari.");
    return;
  }
  if (state.selected.size > 4) {
    state.selected.delete(key);
    showToast("Maksimal empat jam per pesanan.");
    return;
  }
  renderSchedule();
  if (state.selected.size) openDrawer();
}

function selectedHours() {
  return [...state.selected].map((key) => {
    const [offset, hour] = key.split("-");
    return { offset: Number(offset), hour, price: priceFor(hour) };
  }).sort((a, b) => a.offset - b.offset || a.hour.localeCompare(b.hour));
}

function bookingDate() {
  const date = getDate();
  date.setDate(date.getDate() + Number(selectedHours()[0].offset));
  return date;
}

function total() {
  return selectedHours().reduce((sum, item) => sum + item.price, 0);
}

function openDrawer() {
  state.returnFocus = document.activeElement;
  const hoursSelected = selectedHours();
  const date = bookingDate();
  const start = hoursSelected[0].hour;
  const end = `${Number(hoursSelected[hoursSelected.length - 1].hour.split(".")[0]) + 1}.00`;
  drawerContent.innerHTML = `
    <h2>Siap main?</h2>
    <p class="subline">Periksa pilihan Anda sebelum melanjutkan pembayaran.</p>
    <div class="booking-summary">
      <div class="summary-row"><span>Lapangan</span><strong>${getSelectedCourt().name}</strong></div>
      <div class="summary-row"><span>Tanggal</span><strong>${shortDate(date)}</strong></div>
      <div class="summary-row"><span>Jam bermain</span><strong>${start}–${end}</strong></div>
      <div class="summary-row"><span>Durasi</span><strong>${hoursSelected.length} jam</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${money(total())}</strong></div>
    </div>
    <div class="policy-box"><strong>Sebelum bayar</strong>Pembayaran diselesaikan dalam 15 menit. Pembatalan oleh pengelola mendapat pengembalian dana penuh. Pindah jadwal dapat dilakukan sekali, minimal 24 jam sebelum jadwal awal.</div>
    <form id="contact-form" novalidate>
      <div class="field"><label for="customer-name">Nama lengkap</label><input id="customer-name" name="name" autocomplete="name" value="${escapeHtml(state.name)}" placeholder="Contoh: Rani Pratama" required><small id="name-error" class="error-message" role="alert"></small></div>
      <div class="field"><label for="customer-phone">Nomor WhatsApp</label><input id="customer-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="${escapeHtml(state.phone)}" placeholder="0812 3456 7890" required><small>Gunakan nomor yang aktif agar bukti booking dapat dikirim.</small></div>
      <button class="pay-button" type="submit">Bayar ${money(total())} <span aria-hidden="true">→</span></button>
    </form>
    <p class="drawer-note">Data kontak hanya digunakan untuk bukti dan perubahan pesanan.</p>
  `;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  state.activeModal = drawer;
  document.getElementById("contact-form").addEventListener("submit", handleContactSubmit);
  drawerContent.querySelector("h2").id = "drawer-title-focus";
  drawerContent.querySelector("h2").setAttribute("tabindex", "-1");
  setTimeout(() => document.getElementById("drawer-title-focus")?.focus(), 0);
}

function handleContactSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const phone = normalizePhone(form.elements.phone.value);
  const nameError = document.getElementById("name-error");
  if (name.length < 2) {
    nameError.textContent = "Masukkan nama minimal dua karakter.";
    form.elements.name.setAttribute("aria-invalid", "true");
    form.elements.name.focus();
    return;
  }
  if (!phone) {
    showToast("Masukkan nomor WhatsApp yang valid.");
    form.elements.phone.setAttribute("aria-invalid", "true");
    form.elements.phone.focus();
    return;
  }
  nameError.textContent = "";
  form.elements.name.removeAttribute("aria-invalid");
  state.name = name;
  state.phone = phone;
  closeDrawer();
  openPayment();
}

function normalizePhone(value) {
  let phone = value.replace(/[^\d+]/g, "");
  if (phone.startsWith("+62")) phone = `0${phone.slice(3)}`;
  if (!/^0\d{8,12}$/.test(phone)) return "";
  return phone;
}

function openPayment() {
  const date = bookingDate();
  state.paymentId = `A27-${Date.now().toString().slice(-6)}`;
  paymentContent.innerHTML = `
    <h2 id="payment-title">Bayar dengan QRIS</h2>
    <p class="subline">Pindai kode di bawah ini menggunakan aplikasi bank atau e-wallet Anda.</p>
    <div class="qris-choice"><span class="qris-badge" aria-hidden="true">QRIS</span><div><strong>QRIS</strong><small>Diterima untuk seluruh metode pembayaran yang didukung</small></div></div>
    <div class="countdown"><small>Bayar sebelum</small><span id="countdown">15:00</span></div>
    <div class="qr-wrap"><svg id="qr-code" viewBox="0 0 33 33" role="img" aria-label="Kode QR pembayaran QRIS untuk ${money(total())}"></svg></div>
    <div class="payment-instruction"><strong>Langkah pembayaran</strong><ol><li>Buka aplikasi bank atau e-wallet.</li><li>Pilih menu pindai QRIS.</li><li>Pastikan nominal ${money(total())} sesuai.</li></ol></div>
    <div class="payment-actions"><button type="button" id="download-qr">Simpan QR</button><button type="button" id="copy-link">Salin tautan status</button></div>
    <div class="status-box"><strong>Belum ada pembayaran</strong><p>Jangan bayar dua kali. Status akan diperbarui setelah pembayaran diterima.</p></div>
    <button class="confirm-button" type="button" id="simulate-payment">Saya sudah bayar</button>
    <p class="drawer-note">Untuk preview ini, tombol di atas mensimulasikan webhook pembayaran berhasil.</p>
  `;
  paymentModal.classList.add("is-open");
  paymentModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  state.activeModal = paymentModal;
  drawQr(state.paymentId, total());
  startCountdown();
  document.getElementById("download-qr").addEventListener("click", downloadQr);
  document.getElementById("copy-link").addEventListener("click", copyStatusLink);
  document.getElementById("simulate-payment").addEventListener("click", () => {
    clearInterval(state.countdownTimer);
    showSuccess();
  });
  setTimeout(() => paymentContent.querySelector("h2")?.focus(), 0);
  paymentContent.querySelector("h2").setAttribute("tabindex", "-1");
}

function drawQr(seed, amount) {
  const svg = document.getElementById("qr-code");
  const size = 33;
  let hash = [...`${seed}-${amount}`].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  const cells = [];
  for (let y = 0; y < size; y += 1) {
    cells[y] = [];
    for (let x = 0; x < size; x += 1) {
      hash = (hash * 1664525 + 1013904223) >>> 0;
      cells[y][x] = hash % 100 < 46;
    }
  }
  const finder = (x, y) => {
    for (let row = 0; row < 7; row += 1) for (let col = 0; col < 7; col += 1) cells[y + row][x + col] = row === 0 || row === 6 || col === 0 || col === 6 || (row > 1 && row < 5 && col > 1 && col < 5);
    for (let row = -1; row < 8; row += 1) for (let col = -1; col < 8; col += 1) if (cells[y + row]?.[x + col] !== undefined && (row === -1 || row === 7 || col === -1 || col === 7)) cells[y + row][x + col] = false;
  };
  finder(1, 1); finder(size - 8, 1); finder(1, size - 8);
  svg.innerHTML = `<rect width="33" height="33" fill="white"/>${cells.flatMap((row, y) => row.map((on, x) => on ? `<rect x="${x}" y="${y}" width="1" height="1" fill="#08151F"/>` : "")).join("")}<text x="16.5" y="31.7" text-anchor="middle" font-family="Arial" font-size="1.7" font-weight="700" fill="#08151F">QRIS · ${money(amount)}</text>`;
}

function startCountdown() {
  let remaining = 15 * 60;
  const display = document.getElementById("countdown");
  state.countdownTimer = setInterval(() => {
    remaining -= 1;
    display.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
    if (remaining <= 0) {
      clearInterval(state.countdownTimer);
      display.textContent = "00:00";
      document.getElementById("simulate-payment").disabled = true;
      document.getElementById("simulate-payment").textContent = "Pembayaran kedaluwarsa";
      showToast("Waktu pembayaran habis. Pilih jam lain untuk melanjutkan.");
    }
  }, 1000);
}

function downloadQr() {
  const svg = document.getElementById("qr-code");
  const blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `qris-${state.paymentId}.svg`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("QRIS berhasil disimpan.");
}

function copyStatusLink() {
  const link = `${location.origin}${location.pathname}?status=${state.paymentId}`;
  navigator.clipboard?.writeText(link).then(() => showToast("Tautan status berhasil disalin.")).catch(() => showToast("Tautan status: " + link));
}

function showSuccess() {
  const date = bookingDate();
  const hoursSelected = selectedHours();
  const start = hoursSelected[0].hour;
  const end = `${Number(hoursSelected[hoursSelected.length - 1].hour.split(".")[0]) + 1}.00`;
  paymentContent.innerHTML = `
    <div class="success-mark" aria-hidden="true">✓</div>
    <h2>Pembayaran diterima</h2>
    <p class="subline">Lapangan Anda sudah dikunci. Simpan kode booking untuk menunjukkan saat tiba.</p>
    <div class="booking-code"><small>KODE BOOKING</small><strong>A27-${state.paymentId.slice(-4)}</strong></div>
    <ul class="detail-list"><li><span>Lokasi</span><strong>Arena 27, Jakarta Selatan</strong></li><li><span>Lapangan</span><strong>${getSelectedCourt().name}</strong></li><li><span>Tanggal</span><strong>${shortDate(date)}</strong></li><li><span>Jam</span><strong>${start}–${end}</strong></li><li><span>Total</span><strong>${money(total())}</strong></li></ul>
    <button class="confirm-button" type="button" id="view-booking">Buka bukti booking <span aria-hidden="true">→</span></button>
    <p class="drawer-note">Bukti ini juga dapat dibuka kembali melalui tautan status pribadi.</p>
  `;
  document.getElementById("view-booking").addEventListener("click", showBookingDetail);
  showToast("Pembayaran berhasil. Slot sudah terkonfirmasi.");
}

function showBookingDetail() {
  const date = bookingDate();
  const hoursSelected = selectedHours();
  const start = hoursSelected[0].hour;
  const end = `${Number(hoursSelected[hoursSelected.length - 1].hour.split(".")[0]) + 1}.00`;
  paymentContent.innerHTML = `
    <div class="success-mark" aria-hidden="true">✓</div>
    <h2>Bukti booking</h2>
    <p class="subline">Tunjukkan kode ini kepada petugas saat tiba.</p>
    <div class="booking-code"><small>KODE BOOKING</small><strong>A27-${state.paymentId.slice(-4)}</strong></div>
    <ul class="detail-list"><li><span>Status</span><strong>Lunas</strong></li><li><span>Lokasi</span><strong>Arena 27, Jakarta Selatan</strong></li><li><span>Lapangan</span><strong>${getSelectedCourt().name}</strong></li><li><span>Tanggal</span><strong>${shortDate(date)}</strong></li><li><span>Jam bermain</span><strong>${start}–${end}</strong></li><li><span>Total</span><strong>${money(total())}</strong></li><li><span>Kontak</span><strong>${escapeHtml(state.phone)}</strong></li></ul>
    <button class="confirm-button" type="button" id="back-home">Kembali ke jadwal</button>
  `;
  document.getElementById("back-home").addEventListener("click", closePayment);
}

function closeDrawer() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.activeModal = null;
  state.returnFocus?.focus();
  state.returnFocus = null;
}

function closePayment() {
  clearInterval(state.countdownTimer);
  paymentModal.classList.remove("is-open");
  paymentModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.activeModal = null;
  state.returnFocus?.focus();
  state.returnFocus = null;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

document.querySelectorAll(".court-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".court-tab").forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    state.court = tab.dataset.court;
    state.selected.clear();
    renderSchedule();
    closeDrawer();
  });
});
document.getElementById("previous-day").addEventListener("click", () => {
  if (state.dateOffset > -1) {
    state.dateOffset -= 1;
    state.selected.clear();
    renderSchedule();
    closeDrawer();
  }
});
document.getElementById("next-day").addEventListener("click", () => {
  if (state.dateOffset < 14) {
    state.dateOffset += 1;
    state.selected.clear();
    renderSchedule();
    closeDrawer();
  }
});
document.getElementById("today-button").addEventListener("click", () => {
  state.dateOffset = 0;
  state.selected.clear();
  renderSchedule();
  closeDrawer();
});
document.querySelectorAll("[data-close-drawer]").forEach((button) => button.addEventListener("click", closeDrawer));
document.querySelectorAll("[data-close-payment]").forEach((button) => button.addEventListener("click", closePayment));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (paymentModal.classList.contains("is-open")) closePayment();
    else if (drawer.classList.contains("is-open")) closeDrawer();
    return;
  }
  if (event.key !== "Tab" || !state.activeModal) return;
  const focusable = [...state.activeModal.querySelectorAll(focusableSelector)];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.querySelector(".mobile-nav a").classList.add("is-active");
renderSchedule();
