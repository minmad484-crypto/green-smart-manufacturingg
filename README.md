# Green Smart Manufacturing System (GSMS)

Starter website statis untuk proyek akademik **Green Smart Manufacturing**. Website ini dapat di-host gratis menggunakan GitHub Pages.

## Fitur yang tersedia
- Dashboard overview dan KPI demonstrasi.
- Peta skematis aliran industri dari supplier hingga distribusi.
- Demo simulasi front-end dengan pengaturan permintaan.
- Halaman energy monitoring.
- Halaman optimization center dengan visualisasi kandidat Pareto ilustratif.
- Experiment laboratory untuk mencatat skenario dan mengekspor CSV.
- Data & parameter mesin contoh.
- Responsive untuk desktop dan ponsel.

## Penting: batasan versi ini
Ini adalah **front-end prototype**, bukan simulator penelitian final.
- Angka KPI, energi, mesin, dan titik Pareto adalah data ilustratif.
- Tombol Run Simulation menjalankan animasi/progres demonstrasi di browser, belum menjalankan Discrete Event Simulation tervalidasi.
- Tombol Run Demo Optimization memperbarui kandidat ilustratif, belum menjalankan NSGA-II sungguhan.
- Belum ada backend, database server, integrasi FlexSim, Python, atau pymoo.
- Skenario tersimpan hanya selama halaman berjalan; ekspor CSV tersedia.

Jangan gunakan angka demo sebagai hasil penelitian atau klaim penghematan energi.

## Cara menjalankan lokal
Cukup buka `index.html` di browser. Untuk pengalaman terbaik, gunakan browser modern.

## Cara memasang di GitHub Pages
1. Login ke GitHub.
2. Buat repository baru, misalnya `green-smart-manufacturing`.
3. Upload seluruh isi folder ini ke root repository (pastikan `index.html` berada di root).
4. Buka **Settings → Pages**.
5. Pada **Build and deployment**, pilih **Deploy from a branch**.
6. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
7. Tunggu proses deployment selesai. GitHub akan menampilkan URL website pada halaman Pages.

## Struktur
```text
green-smart-manufacturing/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Pengembangan penelitian berikutnya
Untuk versi research-grade:
1. Bangun model discrete-event yang benar dengan SimPy atau FlexSim.
2. Buat energy accounting per state mesin: RUNNING, IDLE, STANDBY, OFF, setup, dan startup.
3. Hubungkan Python + pymoo (NSGA-II) ke evaluator simulasi.
4. Simpan input, random seed, hasil setiap replikasi, dan versi model.
5. Lakukan verification, validation, confidence interval, dan sensitivity analysis.
6. Hubungkan dashboard ke backend/API untuk menampilkan hasil eksperimen sebenarnya.

## Lisensi
Gunakan dan modifikasi untuk kebutuhan pembelajaran/proyek akademik.
