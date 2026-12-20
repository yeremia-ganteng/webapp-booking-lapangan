# WebApp Booking Lapangan

Repo ini disiapkan untuk pengembangan proyek **WebApp Booking Lapangan**. Isi proyek masih kosong dan akan ditambahkan secara bertahap oleh tim.

- Repo: <https://github.com/yeremia-ganteng/webapp-booking-lapangan>
- Branch utama: `main`

## Aturan Dasar Kolaborasi

- `main` selalu stabil; jangan push langsung ke `main`.
- Satu tugas = satu branch = satu Pull Request.
- Mulai branch baru dari `main` terbaru:

```bash
git switch main
git pull
git switch -c feat/nama-fitur
```

- Setelah selesai, commit lalu push branch tersebut:

```bash
git add <file-yang-diubah>
git commit -m "feat: deskripsi singkat perubahan"
git push -u origin feat/nama-fitur
```

- Format pesan commit: `feat: ...`, `fix: ...`, `docs: ...`, `style: ...`, `refactor: ...`, `test: ...`, `chore: ...`.
- Buka Pull Request di GitHub, minta minimal satu anggota tim review, lalu merge dan hapus branch-nya.
- Jangan commit dependency, hasil build/test, atau file rahasia (`.env`); aturannya ada di `.gitignore`.

## Mengundang Anggota Tim

Owner dapat mengundang anggota lewat **Settings → Collaborators → Add people** dengan role **Write**:
<https://github.com/yeremia-ganteng/webapp-booking-lapangan/settings/access>

Setelah diundang, anggota tim bisa clone repo:

```bash
git clone https://github.com/yeremia-ganteng/webapp-booking-lapangan.git
```
