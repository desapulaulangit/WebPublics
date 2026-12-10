/* Pengaturan pemilik (Pak Bani).
   PIN bawaan: pakbani  -> SEGERA GANTI:
   1) buka alat-pemilik/buat-pin.html di browser, ketik PIN baru
   2) salin barisnya ke sini menggantikan baris di bawah, lalu upload ulang file ini */
const OWNER_PIN_SHA256='05939ed3aadd51cf797a48c676c5ad9ba567db8a79d35e0fea582891b9fb00c0';

/* Username Instagram Pak Bani (tanpa @). Pemain mengirim kode pendaftaran lewat DM ke akun ini. */
const OWNER_IG='desapulaulangit';

/* Kunci publik verifikasi pemain: buat lewat menu Pak Bani -> Verifikasi Warga -> Buat Kunci, lalu tempel barisnya menggantikan baris di bawah */
const OWNER_PUBKEY='BCh7sxTdenRlO8Swd0jz5HyuiefA-mW1p5xCeNDS5A6nD6U0kv7-oYzdXQBV_aqNl7ZHzE5YXo7SU56hWTp-FII';
/* Username IG yang diblokir (huruf kecil), mis. ['akun_nakal'] */
const OWNER_BLOKIR=[];

/* Repository GitHub tempat kota disinkronkan (format: namaakun/namarepo). Penonton mengambil kota dari sini. */
const SYNC_REPO='desapulaulangit/WebPublics';


const PAJAK_DB='https://pulau-langit-1eea3-default-rtdb.asia-southeast1.firebasedatabase.app';
