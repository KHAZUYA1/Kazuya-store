import React, { useMemo, useState } from "react";
import { useLanguage } from "../context/LanguageContext";

interface ReviewLocaleContent {
  role: string;
  tag: string;
  text: string;
}

interface ReviewItem {
  id: string;
  name: string;
  star: number;
  ID: ReviewLocaleContent;
  EN: ReviewLocaleContent;
}

const NAMES = [
  "Rizky Pratama",
  "Dewi Sartika",
  "Dimas Anggara",
  "Siti Aminah",
  "Ahmad Fauzi",
  "Citra Kirana",
  "Budi Santoso",
  "Hendra Gunawan",
  "Nadia Kusuma",
  "Fajar Nugroho",
  "Putri Wulandari",
  "Bagas Aditya",
  "Ayu Lestari",
  "Rendra Wijaya",
  "Tania Maharani",
  "Yusuf Ramadhan",
  "Maya Anggraini",
  "Gilang Saputra",
  "Intan Permata",
  "Arif Hidayat",
  "Larasati Putri",
  "Rian Firmansyah",
  "Dina Mariana",
  "Bayu Prakoso",
  "Salma Khairunnisa",
  "Zaki Mubarak",
  "Rina Melati",
  "Dedi Kurniawan",
  "Vina Oktaviani",
  "Hafiz Alfarizi",
  "Nurul Huda",
  "Eko Prasetyo",
  "Salsa Sabila",
  "Fikri Haikal",
  "Wulan Dari",
  "Taufik Rahman",
  "Aulia Rahma",
  "Yoga Pratama",
  "Kirana Laras",
  "Wahyu Setiawan",
  "Melinda Sari",
  "Reza Pahlevi",
  "Annisa Zahra",
  "Iqbal Maulana",
  "Tari Kusumawati",
  "Doni Iskandar",
  "Kezia Natalia",
  "Galih Santoso",
  "Ratna Dewi",
  "Andi Saputra",
  "Shinta Amelia",
  "Ilham Akbar",
  "Desi Ratnasari",
  "Bagus Wibowo",
  "Nabila Putri",
  "Farhan Hakim",
  "Cahya Ramadhan",
  "Mira Santika",
  "Kevin Pratama",
  "Lina Marlina",
  "Aditya Nugraha",
  "Sari Puspita",
  "Rama Wijaya",
  "Gita Savitri",
  "Bima Sakti",
  "Yuni Astuti",
  "Aldi Taher",
  "Fitriani Putri",
  "Dicky Chandra",
  "Mega Utami",
  "Pandu Winata",
  "Rosa Amelia",
  "Haris Munandar",
  "Tiara Andini",
  "Satria Yudha",
  "Endah Palupi",
  "Mochammad Rizki",
  "Dahlia Sari",
  "Naufal Zaky",
  "Klara Maharani",
  "Irwan Setiadi",
  "Puspita Dewi",
  "Alvin Kurnia",
  "Zahra Aulia",
  "Bambang Pamungkas",
  "Astriani Putri",
  "Candra Wijaya",
  "Novita Sari",
  "Darmawan Putra",
  "Siska Pratiwi",
  "Rudi Hartono",
  "Lestari Indah",
  "Heri Susanto",
  "Monica Anggraini",
  "Tommy Gunawan",
  "Selvia Rahmawati",
  "Fadli Zon",
  "Karina Putri",
  "Surya Dinata",
  "Mawar Melati",
  "Agung Sedayu",
  "Bela Negara",
  "Chandra Liow",
  "Dian Pelangi",
  "Eka Gustiwana",
  "Febby Rastanty",
  "Gading Marten",
  "Hana Saraswati",
  "Ivan Gunawan",
  "Jihan Fahira",
  "Kiki Fatmala",
  "Lukman Sardi",
  "Marsha Timothy",
  "Nicholas Saputra",
  "Olla Ramlan",
  "Prilly Latuconsina",
  "Qory Sandioriva",
  "Raffi Ahmad",
  "Shandy Aulia",
  "Tara Basro",
  "Uus Komika",
  "Vino Bastian",
  "Wulan Guritno",
  "Xaverius Putra",
  "Yuki Kato",
  "Zaskia Sungkar",
  "Adinda Thomas",
  "Bio One",
  "Chelsea Islan",
  "Deva Mahenra",
  "Enzy Storia",
  "Fachri Albar",
  "Gisella Anastasia",
  "Hamish Daud",
  "Iko Uwais",
  "Joe Taslim",
  "Kelly Tandiono",
  "Luna Maya",
  "Morgan Oey",
  "Nadine Chandrawinata",
  "Omar Daniel",
  "Pevita Pearce",
  "Raline Shah",
  "Samo Rafael",
  "Tatjana Saphira",
  "Umay Shahab",
  "Verrell Bramasta",
  "Widi Mulia",
  "Yayan Ruhian",
  "Zara Adhisty",
  "Al Ghazali",
  "El Rumi",
  "Dul Jaelani",
  "Maia Estianty",
  "Irwan Mussry",
  "Rossi Rahma",
  "Titi Kamal",
  "Christian Sugiono",
  "Acha Septriasa",
  "Reza Rahadian",
  "Bunga Citra Lestari",
  "Afgan Syahreza",
  "Rossa Tanjung",
  "Judika Sihotang",
  "Lyodra Ginting",
  "Tiara Kusuma",
  "Ziva Magnolya",
  "Mahalini Raharja",
  "Rizky Febian",
  "Kunto Aji",
  "Tulus Nusantara",
  "Hindia Baskara",
  "Sal Priadi",
  "Nadin Amizah",
  "Pamungkas Putra",
  "Ardhito Pramono",
  "Kaleb J",
  "Mikha Tambayong",
  "Deva Pratama",
  "Maudy Ayunda",
  "Jesse Choi",
  "Iqbaal Ramadhan",
  "Vanesha Prescilla",
  "Angga Yunanda",
  "Shenina Cinnamon",
  "Jefri Nichol",
  "Caitlin Halderman",
  "Brandon Salim",
  "Valerie Thomas",
  "Shawn Adrian",
  "Salshabilla Adriani",
  "Steffi Zamora",
  "Bastian Steel",
  "Teuku Rassya",
  "Aurel Hermansyah",
  "Atta Halilintar",
  "Thariq Halilintar",
  "Aaliyah Massaid",
  "Fuji Utami",
  "Fadly Faisal",
  "Rebecca Klopper",
  "Junior Roberts",
  "Yasmin Napper",
  "Giorgino Abraham",
  "Irish Bella",
  "Ammar Zoni",
  "Natasha Wilona",
  "Verrell Putra",
  "Febby Putri",
  "Fiersa Besari",
  "Danilla Riyadi",
  "Cholil Mahmud",
  "Jason Ranti",
  "Iwan Fals",
  "Ebiet G Ade",
  "Guruh Sukarno",
  "Fariz RM",
  "Chrisye Abadi",
  "Nike Ardilla",
  "Slankers Muda",
  "Dewa Budjana",
  "Tohpati Ario",
  "Gilang Ramadhan",
  "Indra Lesmana",
  "Syaharani Dewi",
  "Andien Aisyah",
  "Kahitna Soul",
  "Maliq D Essentials",
  "Raisa Andriana",
  "Isyana Sarasvati",
  "Gamaliél Tapiheru",
  "Audrey Tapiheru",
  "Cantika Abigail",
  "Hivi Member",
  "Barasuara Crew",
  "Feast Band",
  "Perunggu Karya",
  "Lomba Sihir",
  "Reality Club",
  "Sore Band",
  "White Shoes",
  "Moccao Group",
  "Float Project",
  "Efek Rumah Kaca",
  "Payung Teduh",
  "Pusakata Karya",
  "Banda Neira",
  "Ananda Badudu",
  "Rara Sekar",
  "Monita Tahalea",
  "Endah Widiastuti",
  "Rhesa Aditya",
  "Kartika Jahja",
  "Melanie Subono",
  "Adhitia Sofyan",
  "Teddy Adhitya",
  "Rayssa Dynta",
  "Matter Halo",
  "Kurosuke Team",
  "Vira Talisa",
  "Syarikat Idola",
  "Kelompok Penerbang",
  "The Panturas",
  "Ali Band",
  "Grrrl Gang",
  "Rub Of Rub",
  "Niskala Karya",
  "Senja Merona",
  "Pagi Cerah",
  "Cahaya Senja",
  "Bintang Timur",
  "Langit Biru",
  "Samudra Luas",
  "Gunung Agung",
  "Lembah Hijau",
];

const ID_ROLES = [
  "Pemula Fullstack & Web",
  "Pelaku Usaha Rumahan",
  "Freelancer Web & Otomasi",
  "Pengelola Produk Digital",
  "Mahasiswa Sistem Informasi",
  "Virtual Assistant",
  "Pekerja Kantoran & Side Project",
  "Pemilik Usaha Jasa",
  "Content & Funnel Creator",
  "Admin Operasional & Data",
];

const EN_ROLES = [
  "Fullstack & Web Beginner",
  "Home Business Owner",
  "Web & Automation Freelancer",
  "Digital Product Creator",
  "Information Systems Student",
  "Virtual Assistant",
  "Office Worker & Side Builder",
  "Service Business Owner",
  "Content & Funnel Builder",
  "Operations & Workflow Specialist",
];

const ID_TAGS = [
  "Smart-Assist AI",
  "Fullstack Blueprint",
  "Modul Starter",
  "Template & Kerangka",
  "Alur Otomasi Gemini",
  "Struktur Halaman Web",
  "Checklist & Validasi",
  "Ekosistem Resmi",
  "Paket Bertahap",
  "Aset Mandiri",
];

const EN_TAGS = [
  "Smart-Assist AI",
  "Fullstack Blueprint",
  "Starter Modules",
  "Templates & Frameworks",
  "Gemini Automation",
  "Web Page Structure",
  "Checklist & Validation",
  "Official Ecosystem",
  "Tiered Packages",
  "Independent Assets",
];

const COMMENTS_ID_250: string[] = [
  "Jujur dulu tuh aku sering copy-paste kode AI tapi pas error bengong sendiri. Di sini pelan-pelan dibikin ngeh alurnya, jadi nggak sekadar nyalin.",
  "Bagus sih, nggak muter-muter. Langsung kelihatan mana yang harus dipahami dulu sebelum nyoba bikin alur yang lebih ramai.",
  "Menurut saya materinya cukup tertib dan terukur untuk dipelajari secara bertahap tanpa mengabaikan aspek keamanan ekosistem.",
  "Seru juga pas bagian validasinya, berasa dicek beneran paham atau cuma nebak-nebak doang hehe.",
  "Gak bikin pusing di awal. Biasanya baca materi baru langsung kena istilah aneh-aneh, ini lumayan ramah buat pemula.",
  "Saya paling menghargai bagian penekanan pada platform resmi. Banyak tool instan yang bikin was-was kalau dipakai jangka panjang.",
  "Lumayan banget buat nyicil belajar malam hari abis beres kerjaan kantor. Nggak kerasa dipaksa ngebut.",
  "Dulu mikir fullstack itu ribet banget, ternyata kalau dipecah per bagian dan dicek konsepnya pelan-pelan masih masuk akal kok.",
  "Catatan-catatannya kepake buat ngerapiin alur kerja klien. Nggak berantakan kayak sebelumnya.",
  "Suka sama gaya validasinya—nggak langsung nyodorin jawaban jadi, jadi otak ikut mikir.",
  "Untuk kebutuhan operasional harian, pendekatan seperti ini jauh lebih aman dan mudah dipertanggungjawabkan.",
  "Akhirnya paham bedanya sekadar bikin jalan sama bikin alur yang beneran rapi dan gampang dirawat.",
  "Wkwk ketahuan banget pas ngerjain validasi kemarin, bagian logika dasar ternyata masih agak goyah. Bagus sih biar ketahuan dari awal.",
  "Strukturnya jelas. Enak buat dijadiin patokan pas lagi nyusun halaman atau alur bantu kerja.",
  "Nggak ada janji muluk-muluk, malah bikin lebih sadar soal tanggung jawab dan kejelasan sistem yang kita pakai.",
  "Cocok buat yang tipenya pengen ngerti dari akar, bukan cuma kejar cepat beres tapi nggak ngerti isinya.",
  "Lumayan ngebantu pas lagi nyusun otomasi ringan di Gemini, setidaknya arahnya nggak ngawur.",
  "Dari segi penyampaian cukup komunikatif dan tetap menjaga ketepatan konsep teknis.",
  "Asik sih, alurnya nyambung dari satu tahap ke tahap lain. Jadi nggak ngerasa belajar terpotong-potong.",
  "Aku suka karena ngingetin buat ngecek ulang sebelum eksekusi. Sering banget dulu kelewat hal kecil yang bikin buang waktu.",
  "Materi ini memberikan kerangka berpikir yang cukup sistematis bagi pengguna yang ingin membangun pemahaman jangka panjang.",
  "Jarang-jarang nemu materi yang ngebahas keamanan dan kejelasan ekosistem dengan bahasa yang gampang dicerna gini.",
  "Buat yang lagi ngerintis side project sambil kerja, ritme kayak gini pas banget sih.",
  "Dulu sering keburu buru pengen jadi hasilnya, akhirnya bongkar pasang lagi. Sekarang belajar ngerancang dulu.",
  "Validasinya bikin nggak gampang puas sama jawaban yang kelihatannya bener padahal masih ngambang.",
  "Bagian fondasi web-nya ngebantu banget nyambungin potongan-potongan yang selama ini cuma aku denger istilahnya doang.",
  "Singkatnya: rapi, masuk akal, dan nggak bikin overthinking kebanyakan teori nggak kepake.",
  "Sangat membantu untuk melatih ketelitian konsep sebelum melangkah ke implementasi yang lebih luas.",
  "Keren sih, berasa punya checkpoint sendiri tiap selesai satu bagian.",
  "Aku jadi lebih mikir dua kali kalau mau pakai layanan pihak ketiga yang alur atau legalitasnya nggak jelas.",
  "Nggak kaku, tapi tetap ada isinya. Enak dibaca sambil praktik pelan-pelan.",
  "Membantu banget buat merapikan catatan dan alur kerja biar nggak ilang entah ke mana pas proyek nambah.",
  "Menurutku bagian paling ngena itu pas diingetin soal pemahaman struktur daripada cuma ngandelin instan.",
  "Cocok buat latihan disiplin mikir runtut. Kadang kita lompat-lompat karena pengen cepet, padahal dasarnya belum kuat.",
  "Struktur pembahasannya cukup matang untuk dijadikan pijakan awal sebelum mendalami topik lebih spesifik.",
  "Enak dipakainya, nggak bikin ngerasa ketinggalan jauh meskipun belajarnya agak pelan.",
  "Pas banget buat ngebenerin kebiasaan lama yang asal tempel skrip tanpa ngecek dampaknya.",
  "Alur otomasi dan validasinya bikin kerjaan terasa lebih terarah, nggak asal jalan lalu lupa cara kerjanya.",
  "Jujur ngebantu banget buat ngurangin rasa bingung pas mulai nyusun proyek dari kosong.",
  "Fokusnya ke pemahaman dan ekosistem resmi bikin lebih tenang pas nyusun aset digital.",
  "Ada bagian yang bikin mikir keras dikit, tapi pas udah ketemu benang merahnya rasanya lega banget.",
  "Sangat relevan buat yang pengen punya pegangan jelas tanpa harus tersesat di tutorial yang saling bertabrakan.",
  "Gaya bahasanya pas—nggak terlalu menggurui, tapi tetep ngasih arah yang jelas.",
  "Membantu saya membedakan mana bagian penting yang wajib dikuasai dan mana yang sifatnya pelengkap.",
  "Lumayan bikin cara nyusun prompt dan alur kerja jadi lebih terstruktur, nggak asal ketik.",
  "Buat pemula kayak aku, penjelasan bertahap kayak gini jauh lebih nyelamatin daripada langsung loncat jauh.",
  "Bagus buat ngebangun kebiasaan ngecek ulang sebelum lanjut ke langkah berikutnya.",
  "Kelihatan banget kalau alurnya disusun buat ngelatih pemahaman, bukan sekadar ngasih contekan.",
  "Sangat membantu untuk menjaga kerapian alur kerja di tengah kesibukan rutin.",
  "Aku ngerasa lebih pede baca struktur halaman dan alur sistem setelah ngikutin bagian dasarnya.",
  "Nggak bikin cepet bosen karena tiap tahap ada hal konkret yang bisa dicek pemahamannya.",
  "Memberikan sudut pandang yang cukup berimbang antara praktik dan kejelasan konsep.",
  "Sangat berguna buat yang mau bangun kemandirian pelan-pelan tanpa bergantung penuh sama orang lain.",
  "Kadang hal sepele kayak urutan logika sering kelewat, nah di sini lumayan diasah.",
  "Rapi, jelas, dan nggak muter-muter. Pas buat yang suka belajar terstruktur.",
  "Membantu banget pas lagi nyusun kerangka kerja biar nggak bolak-balik revisi karena salah arah dari awal.",
  "Menurut saya pendekatan validasi interaktif ini efektif untuk menguji pemahaman secara jujur.",
  "Asik buat dijadiin pengingat biar nggak gampang tergoda jalan pintas yang berisiko.",
  "Semakin ke sini makin kelihatan gimana tiap bagian saling nyambung satu sama lain.",
  "Cocok banget buat yang pengen ngerti cara kerja sistemnya, bukan cuma tahu tombol mana yang diklik.",
  "Ngebantu banget ngatur waktu belajar karena materinya terpecah jelas per fokus.",
  "Bagian keamanan ekosistemnya bikin lebih teliti sebelum milih alat bantu buat usaha.",
  "Gak bertele-tele, langsung ke inti yang dibutuhkan buat nyusun langkah kerja.",
  "Membantu saya menata ulang cara kerja agar lebih tertib dan mudah ditinjau kembali.",
  "Seru sih, pas validasi kadang baru sadar kalau tadi nangkepnya setengah-setengah.",
  "Sangat membantu buat yang baru mulai merapikan proyek web pertama biar nggak berantakan.",
  "Memberi gambaran yang lebih jernih tentang bagaimana alur data dan interaksi berjalan.",
  "Enak buat dibaca ulang kalau sewaktu-waktu lupa konsep dasarnya.",
  "Membantu mengurangi kebiasaan asal coba-coba tanpa rencana yang jelas.",
  "Pendekatannya cukup realistis dan membumi untuk dipraktikkan di proyek sehari-hari.",
  "Bikin lebih sadar pentingnya pondasi kuat sebelum nambah fitur atau otomasi yang lebih rumit.",
  "Lumayan banget buat melatih kesabaran dan ketelitian pas lagi nyusun alur.",
  "Strukturnya bikin gampang nyari bagian tertentu kalau lagi butuh review ulang.",
  "Sangat bermanfaat bagi yang ingin membangun alur kerja digital yang lebih rapi dan aman.",
  "Gak bikin kaget, karena tiap langkah dijelasin konteksnya dulu.",
  "Membantu banget buat nyusun prioritas belajar di sela-sela aktivitas utama.",
  "Validasinya ngebantu ngecek apakah beneran paham atau cuma hafal istilah doang.",
  "Memberikan kejelasan arah yang cukup solid untuk tahap pembelajaran bertahap.",
  "Asik buat ngelatih pola pikir runtut sebelum mulai nulis kode lebih banyak.",
  "Membantu saya lebih hati-hati menilai kelayakan dan keamanan platform digital.",
  "Jauh lebih masuk akal daripada belajar acak yang bikin bingung sendiri di tengah jalan.",
  "Bagian penjelasannya gampang diikuti, nggak bikin kepala langsung ngebul.",
  "Sangat membantu dalam merancang alur kerja yang lebih konsisten dan terukur.",
  "Bikin lebih paham kenapa fondasi itu penting, apalagi kalau mau ngembangin pelan-pelan.",
  "Cocok buat yang pengen belajar mandiri tapi tetep pengen ada rambu-rambunya.",
  "Membantu merapikan cara mendokumentasikan langkah kerja biar gampang diingat.",
  "Memberi wawasan yang cukup praktis terkait tata kelola dan kejelasan sistem.",
  "Enak sih, alurnya terasa natural dan nggak dipaksain.",
  "Membantu mengurangi kesalahan berulang karena terbiasa ngecek konsep di awal.",
  "Sangat relevan untuk kebutuhan membangun aset digital secara bertahap.",
  "Bikin lebih terbiasa mikir kritis sebelum nerima hasil keluaran mentah.",
  "Lumayan banget buat jadi pegangan saat merapikan struktur proyek.",
  "Penjelasannya tenang dan terarah, cocok buat yang nggak suka materi terburu-buru.",
  "Membantu saya menyusun langkah kerja yang lebih jelas dari rencana sampai eksekusi.",
  "Bagus buat ngebiasain diri evaluasi mandiri setelah selesai satu tahap.",
  "Membantu memahami hubungan antarbagian tanpa bikin pusing detail yang belum perlu.",
  "Cocok buat siapa aja yang pengen bangun dasar yang kuat dari awal.",
  "Memberikan panduan yang terukur untuk menjaga kerapian dan keamanan alur kerja.",
  "Lumayan banget buat ngebantu ngurai hal yang awalnya kelihatan rumit.",
  "Membantu saya lebih disiplin ngecek kesiapan konsep sebelum lanjut.",
  "Ambil modul starternya dulu buat ngetes ritme, ternyata enak banget dan nggak bikin kewalahan.",
  "Template strukturnya ngebantu banget waktu ngerapiin halaman produk biar nggak asal tempel blok.",
  "Dari list produk yang ada, bagian checklist & validasi paling kepake buat ngecek ulang sebelum rilis.",
  "Nggak harus langsung ambil paket paling besar—mulai dari modul dasar aja udah kelihatan alurnya.",
  "Panduan alur otomasi di katalog bikin kerjaan rutin mingguan jadi lebih rapi dan gampang dipantau.",
  "Bagian kerangka landing & alur halaman ngebantu nyusun urutan informasi yang lebih masuk akal.",
  "Saya cobain salah satu modul pelengkap dulu, akhirnya ngeh gimana bagian ini nyambung ke sistem utama.",
  "Enak karena tiap item di katalog punya fungsi yang jelas, bukan sekadar numpuk file tanpa arah.",
  "Paket bertahapnya bikin lebih fleksibel—bisa disesuaikan sama kebutuhan dan waktu belajar masing-masing.",
  "Catatan panduan di modul tambahan ngebantu saya menghindari salah langkah saat merapikan alur kerja.",
  "Coba modul dasar dulu buat pemanasan, eh malah jadi ketagihan ngecek alur di bagian berikutnya.",
  "Bagian kerangka template ngebantu banget biar tampilan halaman nggak asal jadi tapi punya urutan jelas.",
  "Lumayan irit waktu karena di list produk udah dipilah mana yang buat pemula dan mana yang lanjutan.",
  "Saya ambil item pendukung dulu buat ngerapiin catatan proses, hasilnya jauh lebih tertib.",
  "Nggak perlu bingung milih dari awal, tinggal sesuaikan sama bagian mana yang lagi pengen diberesin.",
  "Modul pelengkap soal alur kerja bikin tugas berulang jadi jauh lebih gampang dirapihin.",
  "Enak sih, kerangka yang ada di katalog nggak bikin kita harus mikir ulang susunan dasar dari nol.",
  "Buat yang baru nyoba-nyoba, mulai dari modul pengantar aja udah cukup ngebuka wawasan.",
  "Bagian panduan pengecekan di katalog ngebantu banget biar nggak ada langkah yang kelewat.",
  "Saya pakai salah satu template alurnya buat merapikan struktur informasi sebelum dibagikan.",
  "Kelihatan rapi karena tiap produk di daftar punya peran spesifik, nggak tumpang tindih.",
  "Cocok buat dicicil satu per satu sesuai kebutuhan proyek yang lagi dipegang.",
  "Modul pendukungnya bikin transisi antarlangkah jadi lebih mulus dan nggak kaku.",
  "Suka banget sama pendekatan bertahapnya, jadi nggak ngerasa diburu-buru habisin semuanya sekaligus.",
  "Bagian kerangka kerja di list produk ngebantu menyatukan ide yang tadinya masih kepisah-pisah.",
  "Lumayan ngebantu buat merapikan alur respon dan catatan tanpa bikin sistem jadi berbelit.",
  "Dari beberapa pilihan di katalog, modul struktur alur paling sering saya buka ulang.",
  "Enak buat yang pengen punya pegangan praktis sebelum menyusun halaman atau alur baru.",
  "Membantu saya menata ulang bagian yang tadinya cuma dikerjakan secara dadakan.",
  "Pilihan paketnya bikin lebih leluasa menyesuaikan dengan ritme belajar masing-masing.",
  "Modul dasar fullstack-nya ngebantu banget ngejelasin peran tiap bagian tanpa istilah yang bikin kaku.",
  "Bagian template alur kerja bikin proses menyusun langkah jadi jauh lebih singkat.",
  "Saya ambil modul tambahan untuk validasi konsep, ternyata ngebantu banget ngecek pemahaman sendiri.",
  "Katalognya terstruktur dengan baik sehingga mudah dipilih sesuai tahap kebutuhan saat ini.",
  "Sangat membantu buat yang pengen merapikan alur kerja harian dengan cara yang lebih tertib.",
  "Modul pengantarnya bikin nggak canggung lagi saat mulai menyusun struktur halaman.",
  "Bagian panduan ekosistem resmi ngebantu banget menghindari pilihan yang berisiko.",
  "Enak dipakai sebagai referensi cepat saat sedang merapikan alur proyek.",
  "Mulai dari modul kecil dulu, lalu pelan-pelan ngerasa alur besarnya makin kelihatan.",
  "Membantu banget buat menyusun urutan langkah agar tidak ada bagian yang terbalik.",
  "Kerangka di katalog cukup jelas untuk dijadikan dasar sebelum disesuaikan lebih lanjut.",
  "Suka karena materinya nggak muter-muter, langsung ke pokok alur yang dibutuhkan.",
  "Modul pelengkapnya ngebantu merapikan detail-detail kecil yang sering bikin bingung.",
  "Cocok buat yang ingin belajar terarah tanpa merasa tertekan harus cepat selesai.",
  "Bagian checklist sangat berguna buat memastikan kesiapan sebelum lanjut ke tahap berikutnya.",
  "Membantu saya melihat bagaimana alur otomasi ringan bisa dirapikan dengan aman.",
  "Enak karena setiap bagian saling melengkapi dan punya tujuan yang jelas.",
  "Pilihan di list produk memudahkan saya memilih sesuai bagian mana yang lagi butuh perbaikan.",
  "Membantu mengurangi kebiasaan asal susun saat membuat alur halaman atau proses.",
  "Struktur pembelajarannya terasa runtut dari awal hingga akhir.",
  "Sangat membantu untuk melatih kebiasaan mengecek ulang konsep sebelum praktik.",
  "Modul dasarnya pas banget buat membangun rasa percaya diri di awal.",
  "Bagian panduan alur membantu menyusun langkah secara lebih logis.",
  "Enak buat dibaca sambil langsung mencatat hal penting untuk proyek sendiri.",
  "Membantu saya lebih berhati-hati memilih alat bantu yang sesuai dengan kebutuhan.",
  "Kerangka kerja yang ada cukup praktis untuk diterapkan bertahap.",
  "Sangat membantu menjaga kerapian alur ketika mengerjakan beberapa hal sekaligus.",
  "Modul pendukungnya memberi tambahan insight yang relevan dengan praktik.",
  "Cocok buat yang mengutamakan pemahaman bertahap dibanding jalan pintas.",
  "Membantu saya merapikan catatan proses agar lebih mudah ditinjau ulang.",
  "Alurnya terasa jelas dan tidak membuat bingung harus mulai dari mana.",
  "Bagian validasi membantu menguji apakah konsepnya sudah benar-benar dipahami.",
  "Sangat berguna untuk menata ulang proyek yang sebelumnya kurang terstruktur.",
  "Enak diikuti karena penjelasannya bertahap dan tidak melompat-lompat.",
  "Membantu saya lebih teliti terhadap detail kecil yang sering terlewat.",
  "Pilihan bertahap di katalog membuat proses belajar terasa lebih fleksibel.",
  "Membantu menyusun alur kerja yang lebih teratur dan mudah diikuti.",
  "Sangat membantu untuk membangun fondasi yang kuat sebelum menambah kerumitan.",
  "Memberi kejelasan tentang cara menjaga keamanan dan kejelasan ekosistem.",
  "Cocok buat yang ingin belajar mandiri dengan ritme yang tenang.",
  "Membantu saya membedakan langkah prioritas dan langkah pendukung.",
  "Struktur materinya membuat proses review mandiri menjadi jauh lebih mudah.",
  "Sangat bermanfaat untuk merapikan alur kerja di tengah jadwal yang padat.",
  "Membantu saya lebih kritis sebelum menerima hasil keluaran yang belum dicek.",
  "Enak dijadikan pegangan saat menyusun kerangka awal sebuah proyek.",
  "Membantu mengurangi kebingungan saat merancang alur dari titik nol.",
  "Sangat relevan untuk membangun aset digital secara bertahap dan terukur.",
  "Memberi sudut pandang yang jelas tentang pentingnya pemahaman struktur.",
  "Cocok buat siapa saja yang ingin belajar bertahap tanpa terburu-buru.",
  "Membantu saya menjaga konsistensi alur dari satu tahap ke tahap berikutnya.",
  "Penjelasannya runtut dan membantu melatih cara berpikir sistematis.",
  "Sangat berguna untuk membiasakan diri melakukan pengecekan mandiri.",
  "Membantu menata ulang urutan kerja agar lebih efisien dan rapi.",
  "Memberikan kejelasan tentang bagaimana bagian-bagian sistem saling terhubung.",
  "Enak dipakai sebagai bahan evaluasi setelah menyelesaikan satu bagian.",
  "Membantu saya menghindari keputusan terburu-buru saat memilih alur.",
  "Sangat membantu dalam menyusun alur kerja yang aman dan terkendali.",
  "Cocok buat yang ingin memperkuat dasar sebelum melangkah lebih jauh.",
  "Membantu saya lebih sadar pentingnya kejelasan sumber dan ekosistem.",
  "Struktur pembahasannya membantu mengurangi rasa kewalahan saat mulai belajar.",
  "Sangat bermanfaat untuk merapikan langkah kerja agar mudah ditelusuri.",
  "Membantu saya menyusun prioritas belajar secara lebih realistis.",
  "Memberikan panduan yang praktis untuk menjaga kerapian struktur.",
  "Enak diikuti karena setiap bagian memiliki konteks yang jelas.",
  "Membantu saya lebih disiplin mengecek pemahaman sebelum lanjut.",
  "Sangat relevan untuk kebutuhan menyusun alur web dan otomasi ringan.",
  "Cocok buat yang ingin membangun kemandirian secara bertahap.",
  "Membantu saya menata ulang proses kerja agar tidak tumpang tindih.",
  "Memberikan kejelasan arah yang membantu saat merapikan proyek.",
  "Sangat berguna untuk melatih ketelitian dan kesabaran dalam menyusun alur.",
  "Membantu saya menjaga kualitas kerja tetap stabil dari waktu ke waktu.",
  "Penjelasannya tenang dan membantu memahami konsep secara bertahap.",
  "Sangat membantu untuk menutup celah pemahaman sebelum pindah ke tahap lain.",
  "Cocok buat yang ingin belajar dengan terarah tanpa tekanan berlebihan.",
  "Membantu saya merapikan alur berpikir saat menghadapi kendala teknis.",
  "Memberikan kerangka yang jelas sehingga setiap langkah lebih terukur.",
  "Enak dijadikan acuan saat menyusun ulang alur kerja yang berantakan.",
  "Membantu saya lebih teliti menilai kelayakan sebelum menerapkan sesuatu.",
  "Sangat bermanfaat untuk membangun kebiasaan kerja yang tertib dan aman.",
  "Cocok buat yang menghargai proses belajar bertahap dan terstruktur.",
  "Membantu saya melihat gambaran besar alur sebelum masuk ke detail.",
  "Memberikan kejelasan tentang pentingnya fondasi sebelum menambah fitur.",
  "Sangat membantu untuk menyusun langkah kerja yang runtut dan mudah dipahami.",
  "Enak dipakai untuk melatih pola pikir terstruktur secara konsisten.",
  "Membantu saya lebih bijak menentukan alur yang paling sesuai kebutuhan.",
  "Sangat berguna untuk menjaga kerapian catatan dan langkah kerja.",
  "Cocok buat yang ingin membangun pemahaman jangka panjang dengan tenang.",
  "Membantu saya mengurangi kesalahan akibat terburu-buru saat menyusun alur.",
  "Memberikan panduan yang jelas untuk menjaga kejelasan ekosistem.",
  "Sangat membantu untuk melatih ketepatan konsep secara bertahap.",
  "Enak diikuti karena alurnya tersusun rapi dari awal.",
  "Membantu saya merapikan struktur proyek agar lebih mudah dikembangkan.",
  "Sangat bermanfaat untuk membiasakan diri mengecek ulang sebelum melangkah.",
  "Cocok buat yang ingin belajar secara mandiri namun tetap terarah.",
  "Membantu saya menyusun alur kerja yang lebih tenang dan terencana.",
  "Memberikan kejelasan tentang bagaimana setiap bagian berperan dalam sistem.",
  "Sangat membantu untuk menjaga fokus pada hal-hal yang paling mendasar.",
  "Enak dijadikan referensi saat menata ulang langkah kerja.",
  "Membantu saya lebih cermat memperhatikan detail yang sering terlewat.",
  "Sangat relevan untuk siapa saja yang ingin belajar dari dasar dengan rapi.",
  "Cocok buat yang ingin membangun kebiasaan kerja yang terukur.",
  "Membantu saya merapikan alur agar lebih mudah dipantau perkembangannya.",
  "Memberikan kejelasan tentang pentingnya validasi pemahaman di tiap tahap.",
  "Sangat membantu untuk memperkuat dasar sebelum mencoba alur yang lebih luas.",
  "Enak diikuti karena penjelasannya tidak berbelit-belit.",
  "Membantu saya menyusun urutan kerja yang lebih masuk akal.",
  "Sangat bermanfaat untuk menjaga kerapian dan keamanan alur digital.",
  "Cocok buat yang ingin belajar bertahap dengan pendekatan yang realistis.",
  "Membantu saya mengurangi keraguan saat menyusun struktur dari awal.",
  "Memberikan panduan yang jelas untuk melatih cara berpikir runtut.",
  "Sangat membantu untuk menutup bagian yang masih kurang jelas pemahamannya.",
  "Enak dipakai sebagai pegangan saat merapikan proses kerja sehari-hari.",
  "Membantu saya lebih sadar pentingnya kejelasan alur sejak tahap awal.",
  "Sangat berguna untuk membangun kemandirian dalam memahami sistem.",
  "Cocok buat yang ingin belajar dengan ritme konsisten dan terarah.",
  "Membantu saya merapikan alur kerja agar lebih mudah ditinjau kembali.",
  "Memberikan kejelasan tentang cara menjaga ketertiban struktur proyek.",
  "Sangat membantu untuk melatih ketelitian sebelum melangkah ke tahap berikut.",
  "Enak diikuti karena setiap bagian tersusun dengan urutan yang jelas.",
  "Membantu saya menyusun rencana kerja yang lebih rapi dan terukur.",
  "Sangat bermanfaat untuk menjaga konsistensi pemahaman di setiap tahap.",
  "Cocok buat yang ingin membangun fondasi kuat secara bertahap dan aman.",
  "Membantu saya menutup celah-celah pemahaman agar alur kerja makin mantap.",
];

const COMMENTS_EN_250: string[] = [
  "Honestly, I used to paste AI code and freeze whenever something broke. Walking through the flow step by step here finally made it click.",
  "No fluff—right away you see what needs to be understood before building anything bigger.",
  "The material feels structured and measured enough to study gradually without overlooking ecosystem safety.",
  "The validation part is fun too—it actually checks if you get it instead of letting you guess and move on.",
  "Doesn’t overwhelm you on day one with heavy jargon right out of the gate.",
  "I really appreciate the focus on official platforms. Random shortcuts always make me uneasy long-term.",
  "Pretty solid for squeezing in study time after work without feeling rushed.",
  "Used to think fullstack felt way too heavy, but breaking it down and checking concepts makes it doable.",
  "The notes helped me clean up client workflows that used to be all over the place.",
  "Like that it doesn’t just hand over finished answers—makes your brain actually work.",
  "For everyday operations, this kind of structured approach feels safer and easier to stand behind.",
  "Finally see the difference between making something run once and keeping it clean and maintainable.",
  "Haha totally caught me during validation—turns out my basic logic still had a few gaps. Good to spot early.",
  "Clear structure. Easy to use as a reference when mapping out pages or helper flows.",
  "No hype, just a grounded reminder about system clarity and taking responsibility for what you build.",
  "Great if you want to understand from the ground up rather than rushing through things you can’t explain.",
  "Super helpful when putting together light Gemini automations so I don’t just wing it.",
  "Communicative tone while keeping technical concepts accurate.",
  "Flows nicely from one step to the next so it doesn’t feel disjointed.",
  "Helps me double-check before executing—used to skip tiny things that cost hours later.",
  "Gives a systematic way to think for anyone aiming for lasting understanding.",
  "Rare to see ecosystem safety and clarity explained this plainly.",
  "Fits nicely if you’re doing a side project around a full-time job.",
  "Used to rush to the finish line and redo things twice; now I plan the flow first.",
  "Validation stops you from settling for answers that only sound half-right.",
  "The web basics helped connect terms I had only heard floating around before.",
  "In short: neat, logical, and doesn’t drown you in unnecessary theory.",
  "Helps build conceptual care before moving into broader implementation.",
  "Nice having clear checkpoints after each part.",
  "Makes me think twice before trusting third-party tools with unclear terms.",
  "Not stiff at all, still packed with practical substance.",
  "Helps keep notes and workflows organized instead of scattered across random files.",
  "The part about grasping structure over shortcuts really stood out to me.",
  "Good practice for thinking in order instead of jumping ahead on weak basics.",
  "Mature, well-paced walkthrough that works well as a starting baseline.",
  "Easy to keep up with even when progress is slow and steady.",
  "Great for fixing old habits of pasting snippets without checking side effects.",
  "Validation and workflow structure make tasks feel intentional rather than random.",
  "Honestly cut down a lot of confusion when starting a project from scratch.",
  "Focusing on official ecosystems gives peace of mind when building digital assets.",
  "A couple of checks made me think twice, and getting it right felt really rewarding.",
  "Relevant if you want clear direction without getting lost in conflicting tutorials.",
  "Tone hits a nice balance—not preachy, still clear on direction.",
  "Helps separate core pieces worth mastering from nice-to-have extras.",
  "Made my prompt and workflow habits much more deliberate.",
  "As a beginner, gradual steps save a lot of frustration compared to big leaps.",
  "Good habit-builder for checking understanding before moving on.",
  "Clearly built to train comprehension rather than just hand out copy-paste lines.",
  "Helpful for keeping workflows tidy amid busy routines.",
  "Feel much more confident reading page and system flows after the basics.",
  "Keeps things engaging with concrete checkpoints along the way.",
  "Balanced take connecting hands-on work with clear concepts.",
  "Useful if you want to build independence gradually.",
  "Small logic order details are easy to miss—nice to sharpen those here.",
  "Clean, clear, no winding detours. Good for structured learners.",
  "Helps map out work early so I’m not constantly backtracking.",
  "Interactive checks are an honest way to test real grasp.",
  "Good reminder not to fall for risky shortcuts.",
  "Easier to see how the pieces fit together the further you go.",
  "Great if you want to know how things actually work, not just which button to click.",
  "Makes scheduling study time easier since topics are clearly separated.",
  "Ecosystem safety notes make you more careful picking tools for a business.",
  "Straight to what’s needed to outline practical steps.",
  "Helps organize how I work so it’s easier to review later.",
  "Fun when a validation check shows you only caught half of an idea.",
  "Helpful when tidying up a first web project so it doesn’t turn messy.",
  "Gives a clearer picture of how data and user interactions move through a flow.",
  "Handy to revisit whenever basic concepts need a refresher.",
  "Cuts down on trial-and-error without a plan.",
  "Grounded and realistic for everyday project work.",
  "Reinforces why strong basics matter before adding heavier automation.",
  "Helps build patience and attention to detail while mapping flows.",
  "Easy to jump back to specific parts when reviewing.",
  "Valuable for building cleaner, safer digital workflows.",
  "Doesn’t feel abrupt since context is set before each step.",
  "Helps prioritize study sessions around main commitments.",
  "Checks help tell real understanding apart from memorizing words.",
  "Solid direction for steady, step-by-step learning.",
  "Good for training orderly thinking before writing more code.",
  "Makes me evaluate platform reliability more carefully.",
  "Much more sensible than scattered learning that leaves you stuck midway.",
  "Explanations are easy to follow without making your head spin.",
  "Helpful for designing consistent, measurable workflows.",
  "Makes it obvious why foundations matter when growing gradually.",
  "Great for self-paced learners who still want clear guardrails.",
  "Helps document steps simply so they’re easy to recall.",
  "Practical perspective on system clarity and upkeep.",
  "Feels natural rather than forced.",
  "Reduces repeat mistakes by checking concepts up front.",
  "Relevant for building digital assets step by step.",
  "Encourages a critical eye before accepting raw output.",
  "Solid reference when cleaning up project structure.",
  "Calm, guided pacing—great if you dislike rushed lessons.",
  "Helps map steps clearly from planning to trying things out.",
  "Nice prompt for doing a quick self-check after each stage.",
  "Clarifies how parts relate without bogging down in premature details.",
  "Suited to anyone building solid basics from the start.",
  "Clear guidance for keeping workflows neat and safe.",
  "Helps unpack things that looked complicated at first glance.",
  "Makes me more disciplined about checking readiness before moving on.",
  "Started with the starter module to test the pace—super manageable and not overwhelming at all.",
  "The layout templates helped tidy up product pages instead of dropping random blocks.",
  "Out of the catalog items, the checklist & validation guide was especially useful before publishing.",
  "No need to jump straight to the top tier—starting with a basic module already shows the flow.",
  "The automation guides in the product list make weekly routines cleaner and easier to track.",
  "Page structure blueprints helped me arrange information in a much more logical order.",
  "Tried one of the add-on modules first and saw clearly how it ties into the core setup.",
  "Nice that every item in the catalog has a clear purpose rather than dumping unorganized files.",
  "Tiered options keep things flexible so you can match your current needs and study time.",
  "Notes in the supplementary modules helped me avoid common missteps when organizing workflows.",
  "Picked up a starter module as a warm-up and ended up checking the next stages right away.",
  "Template outlines made page layout cleaner instead of guessing block order.",
  "Catalog items are clearly grouped so it’s easy to spot beginner vs. deeper pieces.",
  "Tried a supporting module for tracking notes and kept my routine much neater.",
  "No guesswork picking items—easy to match with what needs attention right now.",
  "Workflow add-ons made recurring tasks easier to keep in order.",
  "Catalog frameworks save time reinventing basic structure from scratch.",
  "Starting with an intro module gave a clear opening perspective.",
  "Review checklists in the catalog helped catch skipped steps early.",
  "Used a layout guide to organize info cleanly before sharing.",
  "Each catalog item serves a distinct role without overlapping clutter.",
  "Easy to work through item by item around active projects.",
  "Supporting modules smooth out transitions between steps.",
  "Gradual structure removes the pressure to finish everything at once.",
  "Catalog frameworks helped connect scattered ideas into one flow.",
  "Useful for keeping response notes and steps tidy without overcomplicating things.",
  "Among the catalog picks, the flow structure guide is the one I revisit most.",
  "Practical reference before putting together a new page or workflow.",
  "Helped reorganize steps that used to be handled on the fly.",
  "Flexible tiers make it easy to adapt to personal study pacing.",
  "Fullstack starter pieces explain each layer’s role without stiff jargon.",
  "Workflow templates cut down the time needed to outline steps.",
  "Grabbed an extra validation module and found it great for honest self-checks.",
  "Catalog organization makes choosing based on current stage straightforward.",
  "Helpful for bringing more order to daily digital tasks.",
  "Intro modules ease the hesitation when setting up page structure.",
  "Official ecosystem notes help steer clear of risky shortcuts.",
  "Handy quick reference while tidying up project flows.",
  "Started small and gradually saw how the broader pieces connect.",
  "Helps keep step order logical so nothing gets flipped.",
  "Catalog outlines give a solid base to tailor further.",
  "Direct and focused on the core flow needed.",
  "Extra modules help polish small details that often trip people up.",
  "Suited to steady, self-paced learning without rush.",
  "Checklists are practical for verifying readiness before moving ahead.",
  "Shows how light automation can be organized safely.",
  "Sections fit together with clear intent.",
  "Catalog choices make it easy to target whichever area needs work.",
  "Less random arrangement when drafting page or process flows.",
  "Logical progression from start to finish.",
  "Encourages checking concepts before jumping into practice.",
  "Basic modules build confidence early on.",
  "Flow guides help sequence steps more logically.",
  "Easy to read alongside quick notes for your own setup.",
  "Makes tool selection more thoughtful and need-driven.",
  "Practical frameworks that apply step by step.",
  "Keeps workflows neat when juggling multiple tasks.",
  "Add-on notes provide useful practical context.",
  "Fits those who value gradual grasp over shortcuts.",
  "Helps keep process notes tidy for easy review.",
  "Clear sequence so you aren’t guessing where to start.",
  "Validation helps test whether concepts truly stick.",
  "Useful for reorganizing projects that started messy.",
  "Smooth pacing without abrupt jumps.",
  "Sharpens attention to small overlooked details.",
  "Tiered catalog choices keep learning flexible.",
  "Helps build organized, easy-to-follow workflows.",
  "Strengthens foundations before adding complexity.",
  "Clarifies how to maintain ecosystem clarity and safety.",
  "Fits calm, self-directed study habits.",
  "Helps separate priority steps from secondary ones.",
  "Structured layout makes self-review much simpler.",
  "Helpful for keeping workflows tidy during busy stretches.",
  "Encourages critical review before accepting unverified output.",
  "Solid anchor when drafting an initial project outline.",
  "Reduces confusion when sketching a flow from zero.",
  "Relevant for building digital assets steadily and measurably.",
  "Clear perspective on why structure matters.",
  "Suited to anyone learning gradually without rush.",
  "Helps keep flow consistency from stage to stage.",
  "Orderly walkthrough that trains systematic thinking.",
  "Useful habit-builder for regular self-checks.",
  "Helps reorder steps for cleaner, more efficient work.",
  "Clarifies how system pieces relate to one another.",
  "Handy evaluation check after finishing a section.",
  "Helps avoid rushed choices when picking a flow.",
  "Supports safe, controlled workflow design.",
  "Strong base before moving into wider topics.",
  "Raises awareness of clear sources and ecosystems.",
  "Structure reduces feeling overwhelmed at the start.",
  "Helpful for keeping steps neat and traceable.",
  "Supports setting realistic study priorities.",
  "Practical guidance for keeping structure tidy.",
  "Easy to follow with clear context in each part.",
  "Encourages discipline in checking grasp before advancing.",
  "Relevant when setting up web and lightweight automation flows.",
  "Fits building independence gradually.",
  "Helps untangle overlapping task steps.",
  "Provides clear direction when reorganizing projects.",
  "Useful for practicing care and patience in flow design.",
  "Helps keep work quality steady over time.",
  "Calm explanations that support gradual understanding.",
  "Helps close gaps before moving to the next stage.",
  "Suited to focused learning without excess pressure.",
  "Helps keep thinking orderly during technical hurdles.",
  "Clear frame that makes each step measurable.",
  "Handy reference when untangling messy workflows.",
  "Encourages careful suitability checks before adopting.",
  "Supports orderly, safe working habits.",
  "Fits those who appreciate structured, step-by-step learning.",
  "Helps see the big picture before diving into details.",
  "Clarifies why foundations come before extra features.",
  "Helps outline steps clearly and logically.",
  "Good for practicing structured thinking consistently.",
  "Helps pick flows that fit real needs.",
  "Useful for keeping notes and steps neat.",
  "Great for calm, long-term foundational learning.",
  "Reduces mistakes caused by rushing flow setup.",
  "Clear guidance for maintaining ecosystem clarity.",
  "Helpful for practicing conceptual accuracy gradually.",
  "Easy to follow with an orderly sequence from the start.",
  "Helps tidy project structure for easier growth.",
  "Encourages double-checking before moving ahead.",
  "Suited to independent learners who want clear direction.",
  "Helps plan calmer, better-structured workflows.",
  "Clarifies how each part contributes within a system.",
  "Keeps focus on what is most fundamental.",
  "Handy reference when reorganizing steps.",
  "Sharpens attention to details easy to miss.",
  "Relevant for anyone starting from basics in an orderly way.",
  "Fits building measurable working habits.",
  "Helps keep flows neat so progress is easy to track.",
  "Clarifies why stage validation matters.",
  "Strengthens basics before trying broader flows.",
  "Easy to follow without convoluted wording.",
  "Helps arrange work order more logically.",
  "Supports keeping digital flows neat and safe.",
  "Fits gradual learning with a realistic approach.",
  "Less hesitation when structuring from scratch.",
  "Clear guidance for training orderly thinking.",
  "Helps close remaining gaps in understanding.",
  "Handy reference for everyday routine workflows.",
  "Raises awareness of clear flow early on.",
  "Useful for building independence in understanding systems.",
  "Fits a steady, well-directed study pace.",
  "Helps keep workflows neat for easier review.",
  "Clarifies how to keep project structure orderly.",
  "Helpful for practicing care before moving to the next step.",
  "Easy to follow with each part in logical sequence.",
  "Helps plan work clearly and measurably.",
  "Supports steady comprehension across stages.",
  "Fits building strong foundations gradually and safely.",
  "Helps close knowledge gaps so workflows feel solid.",
];

const getNameAt = (index: number): string => {
  const base = NAMES[index % NAMES.length].trim();
  const cycle = Math.floor(index / NAMES.length);
  return cycle === 0 ? base : `${base} ${cycle + 1}`;
};

const build250Reviews = (): ReviewItem[] => {
  return Array.from({ length: 250 }, (_, index) => {
    const name = getNameAt(index);
    const idRole = ID_ROLES[index % ID_ROLES.length];
    const enRole = EN_ROLES[index % EN_ROLES.length];
    const idTag = ID_TAGS[index % ID_TAGS.length];
    const enTag = EN_TAGS[index % EN_TAGS.length];

    return {
      id: `review-${index + 1}`,
      name,
      star: 5,
      ID: {
        role: idRole,
        tag: idTag,
        text: COMMENTS_ID_250[index],
      },
      EN: {
        role: enRole,
        tag: enTag,
        text: COMMENTS_EN_250[index],
      },
    };
  });
};

const defaultReviews: ReviewItem[] = build250Reviews();

const Testimonials: React.FC = () => {
  const { currentLang, dictionary } = useLanguage() as {
    currentLang: string;
    dictionary?: any;
  };

  const [isHolding, setIsHolding] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("ALL");
  const [offsetShift, setOffsetShift] = useState<number>(0);

  const lang: "ID" | "EN" = currentLang === "EN" ? "EN" : "ID";
  const dictTestimonials = dictionary?.testimonials?.[lang] || {};

  const sectionCopy = {
    eyebrow:
      lang === "EN"
        ? "gerbangdigital.com • Community Notes"
        : "gerbangdigital.com • Catatan Peserta",
    titlePart1:
      dictTestimonials.titlePart1 ||
      (lang === "EN" ? "Learner Notes &" : "Kata"),
    titlePart2:
      dictTestimonials.titlePart2 || (lang === "EN" ? "Use Cases" : "Mereka"),
    subtitle:
      dictTestimonials.subtitle ||
      (lang === "EN"
        ? "Practical feedback on Smart-Assist AI validation and from-scratch Fullstack Web foundations."
        : "Testimoni penggunaan Smart-Assist AI dan kurikulum Fullstack Web."),
    allLabel: lang === "EN" ? "All Notes" : "Semua",
    shuffleLabel: lang === "EN" ? "Shift Notes" : "Acak Urutan",
  };

  const reviewsList = useMemo(() => {
    return Array.isArray(dictTestimonials.items) &&
      dictTestimonials.items.length > 0
      ? dictTestimonials.items.map((item: any, idx: number) => {
          const fallback = defaultReviews[idx % defaultReviews.length];
          return {
            name: item.name || fallback.name,
            star: Number(item.star) || fallback.star,
            role: item.role || fallback[lang].role,
            tag: item.tag || fallback[lang].tag,
            text: item.text || fallback[lang].text,
          };
        })
      : defaultReviews.map((item) => ({
          name: item.name,
          star: item.star,
          role: item[lang].role,
          tag: item[lang].tag,
          text: item[lang].text,
        }));
  }, [dictTestimonials.items, lang]);

  const tagOptions = useMemo(() => {
    const tags = lang === "EN" ? EN_TAGS : ID_TAGS;
    return ["ALL", ...tags];
  }, [lang]);

  const visibleReviews = useMemo(() => {
    const base =
      selectedTag === "ALL"
        ? reviewsList
        : reviewsList.filter((r: any) => r.tag === selectedTag);
    const list = base.length > 0 ? base : reviewsList;
    if (offsetShift === 0) return list;
    const shift = offsetShift % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [reviewsList, selectedTag, offsetShift]);

  const trackItems = [...visibleReviews, ...visibleReviews];

  return (
    <section
      id="testimonials"
      className="tm-font-clean py-12 sm:py-16 overflow-hidden relative z-10"
    >
      <style>{`
        .tm-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .tm-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .tm-text-3d {
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.3),
            0 10px 24px rgba(16, 185, 129, 0.18);
        }
        @keyframes tmSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .tm-sheen {
          position: relative;
          overflow: hidden;
        }
        .tm-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 38%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.11), transparent);
          transform: translateX(-140%) skewX(-18deg);
          pointer-events: none;
        }
        .tm-sheen:hover::after {
          animation: tmSheen 1.1s ease-out;
        }
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-left {
          animation: scroll-left 540s linear infinite;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider">
              {sectionCopy.eyebrow}
            </span>
            <h2 className="tm-font-artistic tm-text-3d italic font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight mt-2 pr-1">
              {sectionCopy.titlePart1}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                {sectionCopy.titlePart2}
              </span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm max-w-2xl">
              {sectionCopy.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
              {visibleReviews.length} {lang === "EN" ? "entries" : "catatan"}
            </span>
            <button
              type="button"
              onClick={() => setOffsetShift((prev) => prev + 13)}
              className="text-[11px] font-bold px-3 py-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              ↻ {sectionCopy.shuffleLabel}
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          {tagOptions.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(tag);
                  setOffsetShift(0);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all ${
                  active
                    ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 border-transparent shadow-sm shadow-emerald-500/20"
                    : "bg-white/90 dark:bg-[#0d141e] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/40"
                }`}
              >
                {tag === "ALL" ? sectionCopy.allLabel : tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full">
        <div className="hidden sm:block absolute top-0 left-0 w-16 h-full bg-gradient-to-r from-white dark:from-[#06090f] to-transparent z-20 pointer-events-none" />
        <div className="hidden sm:block absolute top-0 right-0 w-16 h-full bg-gradient-to-l from-white dark:from-[#06090f] to-transparent z-20 pointer-events-none" />

        <div
          onPointerDown={() => setIsHolding(true)}
          onPointerUp={() => setIsHolding(false)}
          onPointerLeave={() => setIsHolding(false)}
          onPointerCancel={() => setIsHolding(false)}
          style={{
            animationPlayState: isHolding ? "paused" : undefined,
          }}
          className="flex gap-3.5 sm:gap-5 animate-scroll-left w-max hover:[animation-play-state:paused] select-none touch-pan-x cursor-grab active:cursor-grabbing px-3 sm:px-6"
        >
          {trackItems.map((review: any, i: number) => (
            <div
              key={`${review.name}-${i}`}
              className="tm-sheen w-[275px] sm:w-[350px] bg-white dark:bg-[#0d141e] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-white/10 hover:-translate-y-1 hover:border-emerald-400/55 hover:shadow-[0_16px_34px_rgba(16,185,129,0.14)] transition-all duration-200 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex justify-between items-center gap-2">
                <div className="flex text-amber-400 text-xs">
                  {[...Array(review.star)].map((_, n) => (
                    <span key={n}>★</span>
                  ))}
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full truncate">
                  {review.tag}
                </span>
              </div>

              <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                “{review.text}”
              </p>

              <div className="flex items-center gap-2.5 mt-auto pt-3 border-t border-slate-100 dark:border-white/10">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center text-slate-950 tm-font-artistic italic font-bold text-sm shrink-0">
                  {review.name.trim().charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs truncate">
                    {review.name.trim()}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {review.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
