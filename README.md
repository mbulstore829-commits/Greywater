# Greywater IoT – Simulasi UTS PRD
Simulasi dashboard pengolahan greywater (air bekas mandi) berbasis ESP32. **Dapat diuji tanpa hardware** melalui browser.

## Jalankan lokal
Buka `index.html` pada browser modern. Tidak perlu instalasi, server, database, atau perangkat fisik.

## Deploy GitHub Pages
1. Buat repository publik bernama `greywater-iot-uts`.
2. Upload seluruh isi folder ini ke root repository (index.html harus berada di root).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Branch `main`, folder `/(root)`, lalu **Save**.
6. Tunggu proses deployment; URL umumnya `https://USERNAME.github.io/greywater-iot-uts/`.

## Skenario uji untuk dosen
- Kondisi normal: proses otomatis melewati pra-filter, filtrasi, evaluasi, bak hasil.
- Sensor gagal: aktuator OFF (fail-safe).
- Level sumber rendah: pompa OFF (anti dry-run).
- Bak hasil penuh: pompa OFF dan katup tertutup.
- Kualitas di luar rentang demo: keluaran ditahan.
- Wi-Fi terputus: kontrol lokal tetap berjalan; status telemetri berubah.
- Unduh CSV: ekspor riwayat pembacaan simulasi.

## Batasan
Semua nilai sensor adalah data sintetis untuk menguji logika dashboard/kendali. Ini bukan pengukuran kualitas air dan tidak membuktikan air aman. Jangan gunakan air untuk konsumsi. Pemanfaatan non-potable wajib mengikuti uji laboratorium dan ketentuan yang berlaku.
