# Panduan Kolaborasi Tim

Panduan singkat agar beberapa orang bisa mengerjakan repo ini bersamaan tanpa saling menimpa perubahan.

Repo: <https://github.com/yeremia-ganteng/webapp-booking-lapangan> (publik)

## 1. Model Kolaborasi

| Peran | Bisa apa? | Cara mendapat akses |
| --- | --- | --- |
| Owner | Semua akses: undang anggota, atur repo, merge | Pemilik repo |
| Collaborator | Clone, push branch, buka PR, review, merge | Diundang owner |
| Kontributor luar / publik | Clone & fork, buka Pull Request dari fork | Tanpa undangan |

### Owner: mengundang tim sebagai collaborator

1. Buka <https://github.com/yeremia-ganteng/webapp-booking-lapangan/settings/access>.
2. Klik **Add people**, cari GitHub username atau email anggota, pilih role **Write**, lalu kirim undangan.
3. Minta anggota menerima undangan lewat email/notifikasi GitHub. Alternatifnya, salin **invite link** di halaman yang sama dan kirim ke tim.
4. Anggota yang belum punya akun GitHub perlu daftar dulu di <https://github.com/signup>.

## 2. Persiapan Awal (sekali saja)

```bash
git config --global user.name "Nama Anda"
git config --global user.email "email@anda.com"

git clone https://github.com/yeremia-ganteng/webapp-booking-lapangan.git
cd webapp-booking-lapangan
npm install
npx playwright install chromium
```

Saat push pertama, Git Credential Manager akan meminta login GitHub (lewat browser). Setelah itu kredensial tersimpan dan tidak perlu login lagi.

## 3. Aturan Main

- `main` adalah versi stabil. **Jangan push langsung ke `main`.**
- Satu tugas = satu branch = satu Pull Request (PR).
- Selalu mulai branch baru dari `main` yang terbaru.
- PR kecil lebih cepat direview. Sertakan screenshot bila mengubah tampilan.
- Jangan commit `node_modules/`, `test-results/`, `.env`, atau rahasia lain — semuanya sudah ada di `.gitignore`.

Opsional (disarankan saat tim sudah berjalan): owner bisa mengaktifkan proteksi `main` di **Settings → Rules** agar perubahan hanya masuk lewat Pull Request.

## 4. Alur Kerja Harian

### a. Mulai tugas baru

```bash
git switch main
git pull
git switch -c feat/filter-tanggal
```

Penamaan branch:

- `feat/nama-fitur` — fitur baru, contoh `feat/filter-lapangan`
- `fix/nama-bug` — perbaikan bug, contoh `fix/validasi-whatsapp`
- `docs/...`, `style/...`, `refactor/...`, `test/...`, `chore/...`

### b. Kerjakan, cek, lalu commit

```bash
git status            # lihat file yang berubah
git diff              # lihat detail perubahan
npm test              # pastikan test tetap lulus
git add app.js styles.css
git commit -m "feat: tambah filter tanggal jadwal"
```

Format pesan commit (Conventional Commits, boleh bahasa Indonesia):

| Prefix | Untuk perubahan |
| --- | --- |
| `feat:` | fitur baru |
| `fix:` | perbaikan bug |
| `docs:` | dokumentasi |
| `style:` | tampilan/format tanpa mengubah logika |
| `refactor:` | merapikan kode tanpa mengubah perilaku |
| `test:` | menambah/mengubah test |
| `chore:` | tooling, konfigurasi, dependency |

### c. Push dan buka Pull Request

```bash
git push -u origin feat/filter-tanggal
```

Setelah push, GitHub menampilkan link untuk membuat PR. Bisa juga lewat tab **Pull requests → New pull request**, pilih `base: main` ← `compare: feat/filter-tanggal`.

Tulis di deskripsi PR:

- Apa yang diubah dan kenapa
- Cara mengetesnya (langkah manual atau test yang ditambah)
- Screenshot sebelum/sesudah untuk perubahan UI
- `Closes #12` bila PR menyelesaikan Issue #12

### d. Review dan merge

1. Minta minimal satu anggota tim review lewat tab **Files changed → Review changes** (Approve / Request changes).
2. Pastikan test lulus (`npm test` di lokal; saat ini belum ada CI otomatis).
3. Reviewer/owner klik **Merge pull request**, lalu **Delete branch**.
4. Tarik perubahan ke lokal:

```bash
git switch main
git pull
git fetch --prune
git branch -d feat/filter-tanggal
```

## 5. Menyelaraskan Branch yang Sedang Dikerjakan

Jika `main` sudah maju dan branch Anda ketinggalan:

```bash
git switch feat/filter-tanggal
git fetch origin
git merge origin/main
```

Selesaikan konflik bila ada (lihat bagian berikut), commit, lalu `git push`.

## 6. Mengatasi Konflik Merge

Konflik terjadi bila dua orang mengubah baris yang sama. `git status` akan menandai file yang bermasalah, dan Git menandai bagian konflik di dalam file:

```text
<<<<<<< HEAD
kode dari branch Anda
=======
kode dari main
>>>>>>> origin/main
```

Langkah penyelesaian:

1. Buka file yang konflik, diskusikan dengan pemilik perubahan lain bila perlu.
2. Edit: pilih atau gabungkan kode yang benar, lalu hapus penanda `<<<<<<<`, `=======`, `>>>>>>>`.
3. Jalankan `npm test` untuk memastikan tidak ada yang rusak.
4. Tandai selesai dan lanjutkan:

```bash
git add <file-yang-diperbaiki>
git commit
git push
```

Jika bingung di tengah jalan, batalkan merge dengan aman:

```bash
git merge --abort
```

Jangan menyelesaikan konflik dengan `git push --force` ke branch bersama, terutama `main`.

## 7. Perintah Git yang Sering Dipakai

| Kebutuhan | Perintah |
| --- | --- |
| Lihat riwayat grafis | `git log --oneline --graph --decorate --all` |
| Lihat daftar branch | `git branch -a` |
| Pindah branch | `git switch nama-branch` |
| Batalkan perubahan file (belum di-stage) | `git restore path/ke/file` |
| Keluarkan file dari staging (perubahan tetap ada) | `git restore --staged path/ke/file` |
| Simpan perubahan sementara | `git stash` lalu `git stash pop` |
| Cek branch remote terbaru tanpa mengubah file | `git fetch --prune` |

## 8. Koordinasi Tugas dengan Issues

- Buat satu Issue untuk tiap tugas/bug agar jelas siapa mengerjakan apa.
- Gunakan label seperti `bug`, `enhancement`, `documentation`, dan assign ke anggota.
- Hubungkan PR dengan Issue (`Closes #nomor`) agar Issue tertutup otomatis saat PR di-merge.
- Untuk papan tugas visual, aktifkan tab **Projects** di repo.
