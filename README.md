# Arena 27 — WebApp Booking Lapangan

Preview web app untuk booking lapangan olahraga (futsal, badminton, dan basket): cek jadwal yang kosong, pilih jam, isi data pemesan, lalu "bayar" lewat QRIS. Bukti booking bisa dibuka lewat tautan pribadi.

> **Status:** preview / prototipe front-end. Data jadwal dan pembayaran masih disimulasikan di browser — belum ada backend maupun payment gateway sungguhan.

## Fitur

- Jadwal per lapangan (Futsal, Badminton, Basket) dengan pilihan tanggal.
- Pilih satu atau beberapa slot jam; harga menyesuaikan jam reguler/malam.
- Form pemesan dengan validasi nama dan nomor WhatsApp.
- Simulasi pembayaran QRIS dengan hitung mundur dan bukti booking.
- Tampilan responsif untuk desktop dan mobile.

## Teknologi

- HTML, CSS, dan JavaScript vanilla — tanpa framework atau build step.
- Node.js (>= 20) + [Playwright](https://playwright.dev/) untuk test UI.
- Python 3.9+ untuk server preview lokal (`tests/serve_preview.py`).

## Struktur Proyek

```text
.
├── app.js                       # Logika jadwal, booking, pembayaran, bukti booking
├── styles.css                   # Seluruh styling (desktop & mobile)
├── preview/
│   └── index.html               # Halaman utama preview
├── preview-assets/              # Ilustrasi SVG lapangan
├── tests/
│   ├── serve_preview.py         # Server statis lokal di port 4173
│   ├── ui-preview.spec.js       # Test Playwright (JavaScript)
│   └── ui_preview_test.py       # Test Playwright (Python/pytest)
├── playwright.config.js
└── package.json
```

## Menjalankan di Lokal

Prasyarat: Git, Node.js 20+, dan Python 3.9+.

```bash
git clone https://github.com/yeremia-ganteng/webapp-booking-lapangan.git
cd webapp-booking-lapangan
npm install
npm run serve
```

Buka <http://127.0.0.1:4173/preview/> di browser. Hentikan server dengan `Ctrl+C`.

Jika perintah `python` tidak tersedia (umum di Linux/macOS), jalankan langsung:

```bash
python3 tests/serve_preview.py
```

## Menjalankan Test

```bash
npx playwright install chromium   # sekali saja, unduh browser untuk Playwright
npm test                          # test UI Playwright
```

Opsional, test versi Python:

```bash
pip install pytest pytest-playwright
playwright install chromium
npm run test:python
```

Jika ingin memakai Chromium yang sudah terpasang tanpa mengunduh ulang, set environment variable `PLAYWRIGHT_CHROMIUM_PATH` ke path executable Chrome/Chromium sebelum menjalankan `npm test`.

## Kolaborasi Tim

Repo ini **publik**: siapa pun bisa melihat dan meng-clone. Untuk bisa push langsung ke repo, owner perlu mengundang anggota sebagai collaborator (Settings → Collaborators → **Add people**).

Alur kerja branch, commit, Pull Request, review, dan penyelesaian konflik dijelaskan di [CONTRIBUTING.md](CONTRIBUTING.md).
