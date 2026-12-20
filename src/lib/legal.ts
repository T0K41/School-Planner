/** Legal text, English + Bahasa Melayu. Replace CONTACT_EMAIL and review with a professional before a wide public launch. */
export const CONTACT_EMAIL = "zul22ana@gmail.com";
export const LAST_UPDATED = "20 Dec 2026";

export interface Section { h: [string, string]; p: Array<[string, string]>; list?: Array<[string, string]> }

export const PRIVACY: Section[] = [
  { h: ["Who we are", "Siapa kami"], p: [[
    "Rancang+ is a school planner app for students and parents. This policy explains what information the app collects, how it is used and what choices you have.",
    "Rancang+ ialah aplikasi perancang sekolah untuk pelajar dan ibu bapa. Dasar ini menerangkan maklumat yang dikumpul oleh aplikasi, bagaimana ia digunakan dan pilihan yang anda ada."]] },
  { h: ["Information we collect", "Maklumat yang kami kumpul"], p: [["We collect only what the app needs to work:", "Kami hanya mengumpul apa yang diperlukan oleh aplikasi:"]],
    list: [
      ["Your Google account name, email address and profile picture, when you sign in with Google.", "Nama akaun Google, alamat emel dan gambar profil anda, apabila anda log masuk dengan Google."],
      ["Profile details you enter: role (primary student, secondary student, parent or teacher), name, gender, optional phone number, school name, year or form, class, school session and an optional profile photo.", "Butiran profil yang anda masukkan: peranan (pelajar sekolah rendah, pelajar sekolah menengah, ibu bapa atau guru), nama, jantina, nombor telefon (pilihan), nama sekolah, tahun atau tingkatan, kelas, sesi sekolah dan gambar profil (pilihan)."],
      ["Planner data you create: subjects, timetable, homework, exams, notes and calendar events.", "Data perancang yang anda cipta: subjek, jadual, kerja sekolah, peperiksaan, nota dan acara kalendar."],
      ["Child records a parent adds by hand: the child's name, gender, school details and that child's subjects, timetable, homework and exams.", "Rekod anak yang ditambah oleh ibu bapa secara manual: nama, jantina, butiran sekolah anak itu serta subjek, jadual, kerja sekolah dan peperiksaannya."],
      ["Class data: a teacher creates classes and posts homework, timetables and notices to them. A student or parent who joins with a class code is recorded as a member of that class. A teacher only sees how many people joined, never who they are, and cannot see any student's planner.", "Data kelas: guru mencipta kelas dan menghantar tugasan, jadual dan pengumuman ke kelas itu. Pelajar atau ibu bapa yang menyertai dengan kod kelas direkodkan sebagai ahli kelas. Guru hanya nampak bilangan yang menyertai, bukan siapa mereka, dan tidak dapat melihat perancang mana-mana pelajar."],
      ["Timetable photos: if you use Scan timetable, the photo you choose is sent to an AI provider (Google Gemini or Anthropic Claude) only to read the lessons in it. We do not store the photo. We keep a daily count of scans per account to limit use.", "Gambar jadual: jika anda guna Imbas jadual, gambar yang dipilih dihantar kepada penyedia AI (Google Gemini atau Anthropic Claude) hanya untuk membaca kelas di dalamnya. Kami tidak menyimpan gambar itu. Kami menyimpan kiraan imbasan harian bagi setiap akaun untuk mengehadkan penggunaan."],
      ["Account link data: one-time link codes and the links between a parent account and a student account.", "Data pautan akaun: kod pautan sekali guna dan pautan antara akaun ibu bapa dengan akaun pelajar."],
    ] },
  { h: ["Children and young people", "Kanak-kanak dan remaja"], p: [[
    "Rancang+ is meant for students to use with the knowledge of a parent or guardian. When a primary-school student creates an account, they confirm that a parent or guardian knows and agrees, and we record the date of that confirmation. Parents who add information about a child should only enter details they are comfortable storing, and may delete it at any time. We do not knowingly use children's information for advertising or profiling.",
    "Rancang+ dibuat untuk pelajar menggunakannya dengan pengetahuan ibu bapa atau penjaga. Apabila pelajar sekolah rendah mencipta akaun, mereka mengesahkan bahawa ibu bapa atau penjaga tahu dan bersetuju, dan kami merekodkan tarikh pengesahan itu. Ibu bapa yang menambah maklumat tentang anak hanya perlu memasukkan butiran yang mereka selesa untuk disimpan, dan boleh memadamnya pada bila-bila masa. Kami tidak menggunakan maklumat kanak-kanak untuk pengiklanan atau pemprofilan."]] },
  { h: ["How we use it", "Bagaimana kami menggunakannya"], p: [[
    "To sign you in, show your own planner, let linked parents view a student's timetable, homework and exams, and send you in-app alerts. We do not sell your information and we do not show advertising.",
    "Untuk log masuk anda, memaparkan perancang anda sendiri, membenarkan ibu bapa yang dipautkan melihat jadual, kerja sekolah dan peperiksaan pelajar, serta menunjukkan notifikasi dalam aplikasi. Kami tidak menjual maklumat anda dan tidak memaparkan iklan."]] },
  { h: ["Who can see your information", "Siapa boleh melihat maklumat anda"], p: [[
    "Your planner is private to your account. If a student creates a link code and a parent enters it, that parent can view the student's subjects, timetable, homework and exams, but cannot change them, and cannot see the student's notes, journal entries or personal events. A student or parent can remove the link at any time.",
    "Perancang anda adalah peribadi kepada akaun anda. Jika pelajar mencipta kod pautan dan ibu bapa memasukkannya, ibu bapa itu boleh melihat subjek, jadual, kerja sekolah dan peperiksaan pelajar, tetapi tidak boleh mengubahnya dan tidak boleh melihat nota, entri jurnal atau acara peribadi pelajar. Pelajar atau ibu bapa boleh membuang pautan pada bila-bila masa."],
    ["We use these service providers to run the app: Google (sign-in), Supabase (database, authentication and file storage), Vercel (hosting) and, only when you scan a timetable, Google or Anthropic (AI reading of the photo). They process data on our behalf, and their servers may be outside Malaysia.",
     "Kami menggunakan penyedia perkhidmatan ini untuk menjalankan aplikasi: Google (log masuk), Supabase (pangkalan data, pengesahan dan storan fail), Vercel (pengehosan) dan, hanya apabila anda mengimbas jadual, Google atau Anthropic (bacaan AI pada gambar). Mereka memproses data bagi pihak kami dan pelayan mereka mungkin berada di luar Malaysia."],
    ["Rancang+ is free. The Settings page has an optional DuitNow QR for voluntary support. Payments are made in your own banking app; we do not collect or store payment details through Rancang+.", "Rancang+ percuma. Halaman Tetapan ada DuitNow QR pilihan untuk sokongan sukarela. Pembayaran dibuat dalam app bank anda sendiri; kami tidak mengumpul atau menyimpan butiran pembayaran melalui Rancang+."]] },
  { h: ["Security", "Keselamatan"], p: [[
    "Data is sent over HTTPS and every database table is protected so that an account can only read its own rows. No online service can be guaranteed to be completely secure, so please keep your Google account safe.",
    "Data dihantar melalui HTTPS dan setiap jadual pangkalan data dilindungi supaya sesebuah akaun hanya boleh membaca datanya sendiri. Tiada perkhidmatan dalam talian yang boleh dijamin selamat sepenuhnya, jadi sila jaga keselamatan akaun Google anda."]] },
  { h: ["Cookies and local storage", "Kuki dan storan setempat"], p: [[
    "The app keeps your sign-in session and your language choice in your browser. We do not use advertising trackers. We use privacy-friendly visitor statistics (page views, country and device type) that do not use cookies and do not identify you.",
    "Aplikasi menyimpan sesi log masuk dan pilihan bahasa anda dalam pelayar anda. Kami tidak menggunakan penjejak iklan. Kami menggunakan statistik pelawat mesra privasi (paparan halaman, negara dan jenis peranti) yang tidak menggunakan kuki dan tidak mengenal pasti anda."]] },
  { h: ["Keeping and deleting your data", "Menyimpan dan memadam data anda"], p: [[
    "We keep your data while your account is active. You can edit or delete most items inside the app; deleting a child record also deletes that child's planner. To delete your whole account and all its data, go to Settings and choose Delete account. This is permanent and removes everything, including journal entries and notes. If you cannot sign in, email us and we will do it.",
    "Kami menyimpan data anda selagi akaun aktif. Anda boleh mengubah atau memadam kebanyakan item dalam aplikasi; memadam rekod anak turut memadam perancang anak itu. Untuk memadam seluruh akaun dan semua datanya, pergi ke Tetapan dan pilih Padam akaun. Ini kekal dan memadam segalanya, termasuk entri jurnal dan nota. Jika anda tidak dapat log masuk, e-mel kami dan kami akan melakukannya."]] },
  { h: ["Your choices", "Pilihan anda"], p: [[
    "You may ask to see, correct or delete the information we hold about you. Use the contact address below.",
    "Anda boleh meminta untuk melihat, membetulkan atau memadam maklumat yang kami simpan tentang anda. Gunakan alamat hubungan di bawah."]] },
  { h: ["Changes to this policy", "Perubahan pada dasar ini"], p: [[
    "If we change this policy we will update the date at the top of this page.",
    "Jika kami mengubah dasar ini, kami akan mengemas kini tarikh di bahagian atas halaman ini."]] },
];

export const TERMS: Section[] = [
  { h: ["Using Rancang+", "Menggunakan Rancang+"], p: [[
    "By signing in you agree to these terms and to the Privacy Policy. If you do not agree, please do not use the app.",
    "Dengan log masuk, anda bersetuju dengan syarat ini dan Dasar Privasi. Jika anda tidak bersetuju, sila jangan gunakan aplikasi ini."]] },
  { h: ["Your account", "Akaun anda"], p: [[
    "You sign in with Google and are responsible for activity on your account. Students should use the app with the knowledge of a parent or guardian. Give accurate information and keep your Google account secure.",
    "Anda log masuk dengan Google dan bertanggungjawab ke atas aktiviti dalam akaun anda. Pelajar patut menggunakan aplikasi ini dengan pengetahuan ibu bapa atau penjaga. Berikan maklumat yang tepat dan pastikan akaun Google anda selamat."]] },
  { h: ["Acceptable use", "Penggunaan yang dibenarkan"], p: [["Please do not:", "Sila jangan:"]],
    list: [
      ["try to access another person's data or the app's systems without permission;", "cuba mengakses data orang lain atau sistem aplikasi tanpa kebenaran;"],
      ["store unlawful, abusive or harmful content;", "menyimpan kandungan yang menyalahi undang-undang, kasar atau berbahaya;"],
      ["share a link code with someone you do not trust, or use the app to monitor someone without their knowledge.", "berkongsi kod pautan dengan orang yang anda tidak percayai, atau menggunakan aplikasi untuk memantau seseorang tanpa pengetahuan mereka."],
    ] },
  { h: ["Your content", "Kandungan anda"], p: [[
    "The subjects, notes and other information you enter belong to you. You allow the app to store and display it to you, and to a parent you have linked, as described in the Privacy Policy.",
    "Subjek, nota dan maklumat lain yang anda masukkan adalah milik anda. Anda membenarkan aplikasi menyimpan dan memaparkannya kepada anda, dan kepada ibu bapa yang anda pautkan, seperti yang diterangkan dalam Dasar Privasi."]] },
  { h: ["Availability and accuracy", "Ketersediaan dan ketepatan"], p: [[
    "Rancang+ is provided as is. It is a planning aid: always check important dates, such as exams, with your school. We may change or stop features, and we cannot promise the app will always be available or error free.",
    "Rancang+ disediakan seadanya. Ia hanyalah alat bantu perancangan: sentiasa semak tarikh penting, seperti peperiksaan, dengan pihak sekolah. Kami boleh mengubah atau menghentikan ciri, dan tidak boleh menjanjikan aplikasi sentiasa tersedia atau bebas daripada ralat."]] },
  { h: ["Limit of responsibility", "Had tanggungjawab"], p: [[
    "To the extent the law allows, we are not responsible for losses that result from missed or wrong reminders, or from the app being unavailable.",
    "setakat yang dibenarkan oleh undang-undang, kami tidak bertanggungjawab atas kerugian akibat peringatan yang terlepas atau salah, atau aplikasi yang tidak tersedia."]] },
  { h: ["Ending your use", "Menamatkan penggunaan"], p: [[
    "You can stop using the app at any time and ask us to delete your account. We may suspend accounts that break these terms.",
    "Anda boleh berhenti menggunakan aplikasi pada bila-bila masa dan meminta kami memadam akaun anda. Kami boleh menggantung akaun yang melanggar syarat ini."]] },
  { h: ["Changes", "Perubahan"], p: [[
    "We may update these terms. The date at the top shows the latest version; continuing to use the app means you accept the update.",
    "Kami boleh mengemas kini syarat ini. Tarikh di atas menunjukkan versi terkini; terus menggunakan aplikasi bermakna anda menerima kemas kini itu."]] },
];
