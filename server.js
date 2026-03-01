// const express = require('express');
// const multer = require('multer');
// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
// const fs = require('fs');
// const path = require('path');

// const app = express();
// const PORT = 3000;
// const API_KEY = "AIzaSyCeLYQFcf0kB-nWzirPlP3laJvvzE4ezzM"; // MASUKKAN API KEY
// const genAI = new GoogleGenerativeAI(API_KEY);
// const upload = multer({ dest: 'uploads/' });

// app.use(express.static('public'));

// function bersihkanResponAI(teksMentah, tahunSekarang) {
//     let bersih = teksMentah;

//     bersih = bersih.replace(/[*#`]/g, "");

//     bersih =  bersih.replace(/\[.*?\]/g, "");

//     bersih = bersih.replace(/2023|2024|2025/g, tahunSekarang);
//     bersih = bersih.replace(/1445|1446/g, "1447");


//     const regexMenimbang = /MENIMBANG/i;
//     const posisi = bersih.search(regexMenimbang);

//     if (posisi !== -1) {
//         bersih = bersih.substring(posisi);
//     }


//     bersih = bersih.replace(/\n\s*\n/g, '\n\n');

//     return bersih.trim();
// }

// // --- LOGIKA TEXT WRAPPING (SAMA) ---
// function wrapText(text, width, font, fontSize) {
//     const cleanText = text.replace(/\r\n/g, '\n').replace(/\t/g, ' ');
//     const paragraphs = cleanText.split('\n');
//     let finalLines = [];
//     paragraphs.forEach(paragraph => {
//         if (paragraph.trim() === "") { finalLines.push(""); return; }
//         const words = paragraph.split(' ');
//         let line = '';
//         for (let n = 0; n < words.length; n++) {
//             const testLine = line + words[n] + ' ';
//             const testWidth = font.widthOfTextAtSize(testLine, fontSize);
//             if (testWidth > width) { finalLines.push(line); line = words[n] + ' '; }
//             else { line = testLine; }
//         }
//         finalLines.push(line);
//     });
//     return finalLines;
// }

// // --- RUTE UTAMA ---
// // 

// // --- RUTE UTAMA: THE SECURE & BUREAUCRATIC ENGINE ---
// app.post('/cetak', upload.single('logo'), async (req, res) => {
    
//     // 1. AMBIL DATA DARI WEB
//     const { token, nama_pesantren, alamat_kop, nomor_surat, kota, tanggal, nama_pejabat, jabatan_pejabat, tentang, nama_penerima, jabatan_baru, pesan, tembusan } = req.body;
//     const fileLogo = req.file;
//     const tahunIni = new Date().getFullYear().toString();

//     // --- SISTEM KEAMANAN & PROFILING KLIEN (UPDATE V6) ---
//     console.log(`🔐 Memeriksa Token: ${token}...`);
//     let database = JSON.parse(fs.readFileSync('database.json', 'utf8'));
    
//     // Cek apakah token ada, dan apakah kuotanya masih sisa
//     if (!database[token] || database[token].kuota <= 0) {
//         return res.status(403).send("<h1>SABOTASE DIGAGALKAN!</h1><p>Token Anda Salah atau Kuota Telah Habis.</p>");
//     }
    
//     // AMBIL DATA "MENGINGAT" KHUSUS UNTUK KLIEN INI DARI DATABASE
//     const landasanHukumKlien = database[token].mengingat;

//     // Potong Kuota
//     database[token].kuota -= 1;
//     fs.writeFileSync('database.json', JSON.stringify(database, null, 2));

//     try {
//         if (!fileLogo) throw new Error("Logo wajib diupload!");

//         // 2. AI GENERATION (DENGAN SUNTIKAN LANDASAN HUKUM)
//         const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
//         const prompt = `
//             DATA: Institusi ${nama_pesantren}, Tahun ${tahunIni}.
//             TUGAS: Tulis ISI Surat Keputusan.
//             KEPUTUSAN: Mengangkat ${nama_penerima} sbg ${jabatan_baru}. Instruksi: "${pesan}".

//             DATA MENGINGAT (WAJIB PAKAI INI):
//             Gunakan teks di bawah ini secara persis untuk mengisi bagian MENGINGAT:
//             ${landasanHukumKlien}

//             INSTRUKSI FORMAT TATA USAHA NEGARA (WAJIB PATUH 100%):
//             1. DILARANG menulis Judul, Nomor, atau Kata Pembuka.
//             2. Format output WAJIB seperti ini (jangan tambah spasi/enter sembarangan):
//             MENIMBANG: a. bahwa ...
//             b. bahwa ...
//             MENGINGAT: 1. (isi dari DATA MENGINGAT di atas)
//             2. (isi dari DATA MENGINGAT di atas)
//             MEMUTUSKAN:
//             MENETAPKAN: KESATU: ...
//             KEDUA: ...
//             3. DILARANG menggunakan tanda bintang (*), pagar (#), atau huruf tebal (**).
//             4. Mulai huruf pertama dengan kata MENIMBANG:
//         `;

//         const result = await model.generateContent(prompt);
//         let teksMentah = result.response.text();
//         // ... (Sisa kode The Magic Layouting V5 ke bawah biarkan tetap sama persis!) ...
//         const isiSurat = bersihkanResponAI(teksMentah, tahunIni);

//        // 3. PDF GENERATION (ESTETIKA TATA USAHA NEGARA V2)
//         const pdfDoc = await PDFDocument.create();
//         const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
//         const timesBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        
//         let page = pdfDoc.addPage([595.28, 841.89]);
//         const { width, height } = page.getSize();

//         // --- FUNGSI BANTUAN: CETAK RATA TENGAH ---
//         // Mesin otomatis menghitung tengah kertas untuk setiap kalimat
//         const drawCenteredText = (text, yPos, font, size) => {
//             const textWidth = font.widthOfTextAtSize(text, size);
//             page.drawText(text, { x: (width - textWidth) / 2, y: yPos, size: size, font: font, color: rgb(0, 0, 0) });
//         };

//         // --- 1. KOP SURAT PROFESIONAL ---
        
//         // A. Logo (Dikunci ukurannya menjadi kotak 65x65)
//         const logoBytes = fs.readFileSync(fileLogo.path);
//         let logoImage;
//         try { logoImage = await pdfDoc.embedPng(logoBytes); } 
//         catch { logoImage = await pdfDoc.embedJpg(logoBytes); }
//         page.drawImage(logoImage, { x: 50, y: height - 110, width: 65, height: 65 });

//         // B. Teks Kop (Rata Tengah)
//         drawCenteredText(nama_pesantren.toUpperCase(), height - 60, timesBoldFont, 16);
//         drawCenteredText('SEKRETARIAT PENGURUS PUSAT', height - 80, timesBoldFont, 12);
//         drawCenteredText(alamat_kop, height - 95, timesRomanFont, 10); // Alamat pakai font biasa

//         // C. Garis Ganda Kop Surat (Tebal & Tipis)
//         page.drawLine({ start: { x: 50, y: height - 115 }, end: { x: width - 50, y: height - 115 }, thickness: 3 });
//         page.drawLine({ start: { x: 50, y: height - 119 }, end: { x: width - 50, y: height - 119 }, thickness: 1 });

//         // --- 2. JUDUL SK & TENTANG ---
        
//         // A. SURAT KEPUTUSAN (Dengan garis bawah presisi)
//         const teksJudul = 'SURAT KEPUTUSAN';
//         drawCenteredText(teksJudul, height - 150, timesBoldFont, 14);
//         const wJudul = timesBoldFont.widthOfTextAtSize(teksJudul, 14);
//         page.drawLine({ start: { x: (width - wJudul)/2, y: height - 152 }, end: { x: (width + wJudul)/2, y: height - 152 }, thickness: 1 });

//         // B. NOMOR
//         drawCenteredText(`NOMOR: ${nomor_surat}`, height - 165, timesRomanFont, 11);

//         // C. TENTANG
//         drawCenteredText('TENTANG', height - 190, timesBoldFont, 12);
        
//         // D. ISI "TENTANG" (Jika klien mengetik judul yang sangat panjang, kita belah juga agar tetap di tengah)
//         const wrapTentang = (text, maxWidth) => {
//             const words = text.split(' ');
//             let lines = [], currentLine = '';
//             for (let word of words) {
//                 let testLine = currentLine + word + ' ';
//                 if (timesBoldFont.widthOfTextAtSize(testLine, 12) > maxWidth) {
//                     lines.push(currentLine.trim()); currentLine = word + ' ';
//                 } else { currentLine = testLine; }
//             }
//             if (currentLine) lines.push(currentLine.trim());
//             return lines;
//         };

//         const barisTentang = wrapTentang(tentang.toUpperCase(), width - 150);
//         let yTentang = height - 205;
//         for (let baris of barisTentang) {
//             drawCenteredText(baris, yTentang, timesBoldFont, 12);
//             yTentang -= 14;
//         }

//         // --- 3. MULAI ISI SK (DARI AI) ---
//         // Kita turunkan titik mulai teks "MENIMBANG" agar tidak menabrak judul TENTANG
//         let yPosition = yTentang - 25;

// // --- THE MAGIC LAYOUTING V5 (PRESISI MAHA DEWA & SPASI OTOMATIS) ---
        
//         // Membelah paksa kata yang sering digabung AI
//         let cleanIsi = isiSurat
//             .replace(/(MEMUTUSKAN\s*:?)\s*(MENETAPKAN)/gi, "$1\n$2")
//             .replace(/(MENETAPKAN\s*:?)\s*(KESATU|PERTAMA)/gi, "$1\n$2");

//         const paragraphs = cleanIsi.replace(/\r\n/g, '\n').split('\n');
        
//         // Pasukan Kata Kunci
//         const babHeaders = ["MENIMBANG", "MENGINGAT", "MEMUTUSKAN", "MENETAPKAN"];
//         const dictumHeaders = ["PERTAMA", "KEDUA", "KETIGA", "KEEMPAT", "KELIMA", "KEENAM", "KETUJUH", "KESATU"];

//         // Koordinat Kolom Absolut
//         const X_BAB = 50;       // Posisi MENIMBANG, KESATU
//         const X_COLON = 140;    // Posisi Titik Dua (:)
//         const X_BULLET = 150;   // Posisi huruf a., 1., ATAU isi teks KESATU
//         const X_CONTENT = 175;  // Posisi teks bahwa...
        
//         let activeTextX = X_CONTENT; // Memori kursor X yang dinamis
//         let firstLineProcessed = false; // Sensor untuk memberi jarak atas

//         function wrapContent(text, maxWidth, font, fontSize) {
//             const words = text.split(' ');
//             let lines = [];
//             let currentLine = '';
//             for (let word of words) {
//                 let testLine = currentLine + word + ' ';
//                 if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
//                     lines.push(currentLine.trim());
//                     currentLine = word + ' ';
//                 } else {
//                     currentLine = testLine;
//                 }
//             }
//             if (currentLine.trim() !== '') lines.push(currentLine.trim());
//             return lines;
//         }

//         // --- PROSES CETAK BARIS DEMI BARIS ---
//         for (let p of paragraphs) {
//             let textTrimmed = p.trim();
            
//             // KITA BUANG SEMUA ENTER KOSONG BAWAAN AI. KITA ATUR SENDIRI!
//             if (!textTrimmed) continue; 

//             let headerText = "";
//             let hasColon = false;
//             let bulletText = "";
//             let contentText = textTrimmed;

//             // BEDAH 1: Cari Judul Bab (MENIMBANG, dll)
//             for (let keyword of babHeaders) {
//                 let regex = new RegExp(`^(${keyword})\\s*:?\\s*(.*)`, 'i');
//                 let match = contentText.match(regex);
//                 if (match) {
//                     headerText = match[1].toUpperCase();
//                     let colonRegex = new RegExp(`^${headerText}\\s*:`, 'i');
//                     hasColon = colonRegex.test(textTrimmed);
//                     contentText = match[2].trim();
                    
//                     activeTextX = X_CONTENT; // KEMBALIKAN KURSOR KE KANAN JAUH (175)
//                     break;
//                 }
//             }

//             // BEDAH 2: Cari Dictum (KESATU, dll) jika bukan Bab
//             if (!headerText) {
//                 for (let keyword of dictumHeaders) {
//                     let regex = new RegExp(`^(${keyword})\\s*:?\\s*(.*)`, 'i');
//                     let match = contentText.match(regex);
//                     if (match) {
//                         headerText = match[1].toUpperCase();
//                         let colonRegex = new RegExp(`^${headerText}\\s*:`, 'i');
//                         hasColon = colonRegex.test(textTrimmed);
//                         contentText = match[2].trim();
                        
//                         activeTextX = X_BULLET; // GESER KURSOR KE 150! (Setara peluru 'a.')
//                         break;
//                     }
//                 }
//             }

//             // BEDAH 3: Cari Bullet Point (a., b., 1., 2.)
//             let bulletRegex = /^([a-z0-9]+[\.\)])\s+(.*)/i;
//             let bMatch = contentText.match(bulletRegex);
//             if (bMatch) {
//                 bulletText = bMatch[1];
//                 contentText = bMatch[2].trim();
//             }

//             // --- SISTEM SPASI OTOMATIS (FIX BUG 2) ---
//             // Setiap kali menemukan Judul Bab / Dictum baru, kita suntikkan 1 baris kosong!
//             if (headerText && firstLineProcessed) {
//                 yPosition -= 14; 
//             }
//             firstLineProcessed = true;

//             // CEK KERTAS HABIS
//             if (yPosition < 150) { 
//                 page = pdfDoc.addPage([595.28, 841.89]);
//                 yPosition = height - 50;
//             }

//             // CETAK KOLOM 1 & 2
//             if (headerText) {
//                 if (headerText === "MEMUTUSKAN") {
//                     // Singgasana Tengah khusus MEMUTUSKAN
//                     let txt = headerText + (hasColon ? ":" : "");
//                     let w = timesBoldFont.widthOfTextAtSize(txt, 11);
//                     page.drawText(txt, { x: (width - w) / 2, y: yPosition, size: 11, font: timesBoldFont });
//                 } else {
//                     // Cetak Normal
//                     page.drawText(headerText, { x: X_BAB, y: yPosition, size: 11, font: timesBoldFont });
//                     page.drawText(":", { x: X_COLON, y: yPosition, size: 11, font: timesRomanFont });
//                 }
//             }

//             // CETAK KOLOM 3 (Huruf a., b., 1., 2.)
//             if (bulletText) {
//                 page.drawText(bulletText, { x: X_BULLET, y: yPosition, size: 11, font: timesRomanFont });
//             }

//             // CETAK KOLOM 4 (Isi Paragraf yang Panjang)
//             if (contentText) {
//                 // --- THE BUG FIX: SENSOR JAGA JARAK (ANTI-TUMPUK) ---
//                 // Jika ada angka peluru (1., a.), PAKSA teks geser menjauh ke X_CONTENT (175).
//                 // Jika tidak ada peluru, ikuti kursor memori normal (activeTextX).
//                 let finalX = bulletText ? X_CONTENT : activeTextX;
                
//                 // Sisa lebar kertas menyesuaikan kursor yang baru
//                 let currentMaxWidth = width - finalX - 50;
//                 let wrappedLines = wrapContent(contentText, currentMaxWidth, timesRomanFont, 11);
                
//                 for (let i = 0; i < wrappedLines.length; i++) {
//                     if (yPosition < 100) { 
//                         page = pdfDoc.addPage([595.28, 841.89]);
//                         yPosition = height - 50;
//                     }
                    
//                     // Gunakan finalX yang sudah kebal dari tumpukan
//                     page.drawText(wrappedLines[i], { x: finalX, y: yPosition, size: 11, font: timesRomanFont });
                    
//                     if (i < wrappedLines.length - 1) {
//                         yPosition -= 14; 
//                     }
//                 }
//             }
//             yPosition -= 14; // Enter normal untuk baris selanjutnya
//         }

//         // --- TANDA TANGAN ---
//         if (yPosition < 150) {
//             page = pdfDoc.addPage([595.28, 841.89]);
//             yPosition = height - 50;
//         }
//         // ... (Sisa kode tanda tangan kebawah biarkan seperti biasa)
//         const tanggalFormatted = new Date(tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
//         const xSign = width - 250;
//         let ySign = yPosition - 40;

//         page.drawText(`Ditetapkan di: ${kota}`, { x: xSign, y: ySign, size: 11, font: timesRomanFont });
//         ySign -= 14;
//         page.drawText(`Pada Tanggal: ${tanggalFormatted}`, { x: xSign, y: ySign, size: 11, font: timesRomanFont });
//         ySign -= 30;
//         page.drawText(jabatan_pejabat.toUpperCase(), { x: xSign, y: ySign, size: 11, font: timesBoldFont });
//         ySign -= 70;
//         page.drawText(`( ${nama_pejabat} )`, { x: xSign, y: ySign, size: 11, font: timesBoldFont, underline: true });

//         // --- TANDA TANGAN FINAL ---
//         // (Kode tanda tangan Anda yang lama biarkan saja di sini)
//         // ... page.drawText(`( ${nama_pejabat} )`, { ... });

//         // --- FITUR BARU: TEMBUSAN (OPSIONAL) ---
//         // Kita taruh di pojok kiri bawah, sejajar dengan tulisan "Ditetapkan di:"
//         if (tembusan && tembusan.trim() !== "") {
//             let yTembusan = yPosition - 40; // Mulai di ketinggian yang sama dengan Tanda Tangan
            
//             // Tulis Judul Tembusan
//             page.drawText('Tembusan:', { x: 50, y: yTembusan, size: 11, font: timesBoldFont, underline: true });
//             yTembusan -= 14;

//             // Pecah teks berdasarkan koma, lalu cetak pakai angka
//             const listTembusan = tembusan.split(',');
//             for (let i = 0; i < listTembusan.length; i++) {
//                 const teksTembusan = `${i + 1}. ${listTembusan[i].trim()}`;
//                 page.drawText(teksTembusan, { x: 50, y: yTembusan, size: 11, font: timesRomanFont });
//                 yTembusan -= 14;
//             }
//         }

//         // Save & Send
//         // const pdfBytes = await pdfDoc.save(); ... (dan seterusnya)
//         // Save & Send
//         const pdfBytes = await pdfDoc.save();
//         fs.unlinkSync(fileLogo.path);
        
//         res.setHeader('Content-Type', 'application/pdf');
//         res.setHeader('Content-Disposition', `attachment; filename=SK_SEKRETARIAT_${nama_penerima.split(' ')[0]}.pdf`);
//         res.send(Buffer.from(pdfBytes));
//         console.log("✅ PDF DENGAN FORMAT KOLOM BIROKRASI ABSOLUT BERHASIL!");

//     } catch (error) {
//         console.error("❌ ERROR:", error);
//         res.status(500).send("Gagal: " + error.message);
//     }
// });
// // (KODE SERVER.JS ANDA SELESAI DI SINI, PASTIKAN app.listen ADA DI BAWAHNYA)

// app.listen(PORT, () => { console.log(`\n🚀 SAAS ANTI-HALUSINASI SIAP!`); });

require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const API_KEY = process.env.API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

// Kita pakai bodyParser biasa karena tidak ada upload file gambar dari web lagi
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// --- ALGOJO PEMBERSIH TEKS ---
function bersihkanResponAI(teksMentah, tahunSekarang) {
    let bersih = teksMentah.replace(/[*#`]/g, "").replace(/\[.*?\]/g, "");
    bersih = bersih.replace(/2023|2024|2025/g, tahunSekarang);
    const posisi = bersih.search(/MENIMBANG/i);
    if (posisi !== -1) bersih = bersih.substring(posisi);
    return bersih.trim();
}

// --- RUTE UTAMA: THE WHITE-LABEL ENGINE ---
app.post('/cetak', async (req, res) => {
    
    // 1. AMBIL DATA DARI WEB (Lebih sedikit, lebih cerdas)
    const { token, nomor_surat, tentang, kota, tanggal, jenis_sk, sasaran, pesan, nama_pejabat, jabatan_pejabat, tembusan } = req.body;
    const tahunIni = new Date().getFullYear().toString();

    // --- SISTEM KEAMANAN & PROFILING KLIEN ---
    console.log(`🔐 Memeriksa Token: ${token}...`);
    let database = JSON.parse(fs.readFileSync('database.json', 'utf8'));
    
    if (!database[token] || database[token].kuota <= 0) {
        return res.status(403).send("<h1>SABOTASE DIGAGALKAN!</h1><p>Token Anda Salah atau Kuota Telah Habis.</p>");
    }
    
    const landasanHukumKlien = database[token].mengingat;
    const namaFileKop = database[token].file_kop; // NAMA FILE KOP DARI DATABASE

    database[token].kuota -= 1;
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));

    try {
        // 2. AI GENERATION (Multi-Purpose Prompt)
        console.log(`🤖 AI Meracik SK Jenis: ${jenis_sk}...`);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const prompt = `
            TUGAS: Tulis ISI Surat Keputusan (SK).
            TAHUN: ${tahunIni}.
            
            DETAIL KEPUTUSAN:
            - Jenis SK: ${jenis_sk}
            - Sasaran: ${sasaran}
            - Instruksi: "${pesan}" (Terjemahkan menjadi pasal-pasal birokrasi yang tegas).

            DATA MENGINGAT (WAJIB PAKAI INI):
            ${landasanHukumKlien}

            INSTRUKSI FORMAT TATA USAHA NEGARA (WAJIB PATUH 100%):
            1. DILARANG menulis Judul SK, Nomor, atau TENTANG.
            2. Format output WAJIB seperti ini:
            MENIMBANG: a. bahwa ...
            b. bahwa ...
            MENGINGAT: 1. (isi dari DATA MENGINGAT)
            2. (isi dari DATA MENGINGAT)
            MEMUTUSKAN:
            MENETAPKAN: KESATU: ...
            KEDUA: ...
            3. DILARANG menggunakan tanda bintang (*), pagar (#), huruf tebal (**).
            4. Mulai kalimat pertama persis dengan kata MENIMBANG:
            5. ANTI-HALUSINASI (PENTING): DILARANG KERAS menebak, mengarang, atau memanjangkan singkatan. Jika user menulis "BP", biarkan "BP", JANGAN diubah menjadi "Badan Perwakilan". Pertahankan nama, istilah, dan singkatan persis seperti input user!
        `;

        const result = await model.generateContent(prompt);
        let teksMentah = result.response.text();
        let cleanIsi = bersihkanResponAI(teksMentah, tahunIni);
        cleanIsi = cleanIsi.replace(/(MEMUTUSKAN\s*:?)\s*(MENETAPKAN)/gi, "$1\n$2")
                           .replace(/(MENETAPKAN\s*:?)\s*(KESATU|PERTAMA)/gi, "$1\n$2");

        // 3. PDF GENERATION
        const pdfDoc = await PDFDocument.create();
        const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const timesBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        
        let page = pdfDoc.addPage([595.28, 841.89]);
        const { width, height } = page.getSize();

        const drawCenteredText = (text, yPos, font, size) => {
            const textWidth = font.widthOfTextAtSize(text, size);
            page.drawText(text, { x: (width - textWidth) / 2, y: yPos, size: size, font: font, color: rgb(0, 0, 0) });
        };

        // --- 1. FITUR WHITE-LABEL: GAMBAR KOP SURAT OTOMATIS ---
        try {
            const kopPath = path.join(__dirname, namaFileKop);
            if (fs.existsSync(kopPath)) {
                const kopBytes = fs.readFileSync(kopPath);
                let kopImage;
                try { kopImage = await pdfDoc.embedPng(kopBytes); } 
                catch { kopImage = await pdfDoc.embedJpg(kopBytes); }
                
                // Menyesuaikan gambar Kop agar lebarnya pas dengan kertas A4 (Kiri-Kanan margin 40)
                const imgDims = kopImage.scaleToFit(width - 80, 120); 
                page.drawImage(kopImage, { 
                    x: (width - imgDims.width) / 2, // Posisi di tengah
                    y: height - imgDims.height - 20, // Nempel di atas kertas
                    width: imgDims.width, 
                    height: imgDims.height 
                });
            } else {
                console.log(`⚠️ Gambar Kop Surat ${namaFileKop} tidak ditemukan di folder!`);
            }
        } catch (e) { console.log("Gagal memuat Kop Surat:", e); }

        // --- 2. JUDUL SK & TENTANG ---
        let yJudul = height - 160; // Mulai di bawah gambar kop surat
        
        const teksJudul = 'SURAT KEPUTUSAN';
        drawCenteredText(teksJudul, yJudul, timesBoldFont, 14);
        const wJudul = timesBoldFont.widthOfTextAtSize(teksJudul, 14);
        page.drawLine({ start: { x: (width - wJudul)/2, y: yJudul - 2 }, end: { x: (width + wJudul)/2, y: yJudul - 2 }, thickness: 1 });

        yJudul -= 15;
        drawCenteredText(`NOMOR: ${nomor_surat}`, yJudul, timesRomanFont, 11);

        yJudul -= 25;
        drawCenteredText('TENTANG', yJudul, timesBoldFont, 12);
        
        // Membelah TENTANG jika terlalu panjang
        const wrapTentang = (text, maxWidth) => {
            const words = text.split(' ');
            let lines = [], currentLine = '';
            for (let word of words) {
                let testLine = currentLine + word + ' ';
                if (timesBoldFont.widthOfTextAtSize(testLine, 12) > maxWidth) {
                    lines.push(currentLine.trim()); currentLine = word + ' ';
                } else { currentLine = testLine; }
            }
            if (currentLine) lines.push(currentLine.trim());
            return lines;
        };

        const barisTentang = wrapTentang(tentang.toUpperCase(), width - 150);
        yJudul -= 15;
        for (let baris of barisTentang) {
            drawCenteredText(baris, yJudul, timesBoldFont, 12);
            yJudul -= 14;
        }

        // --- 3. MULAI ISI SK (DARI AI) ---
        let yPosition = yJudul - 25; 
        const paragraphs = cleanIsi.replace(/\r\n/g, '\n').split('\n');

        const babHeaders = ["MENIMBANG", "MENGINGAT", "MEMUTUSKAN", "MENETAPKAN"];
        const dictumHeaders = ["PERTAMA", "KEDUA", "KETIGA", "KEEMPAT", "KELIMA", "KEENAM", "KETUJUH", "KESATU"];

        const X_BAB = 50, X_COLON = 140, X_BULLET = 150, X_CONTENT = 175;  
        let activeTextX = X_CONTENT; 
        let firstLineProcessed = false; 

        function wrapContent(text, maxWidth, font, fontSize) {
            const words = text.split(' ');
            let lines = [], currentLine = '';
            for (let word of words) {
                let testLine = currentLine + word + ' ';
                if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                    lines.push(currentLine.trim()); currentLine = word + ' ';
                } else { currentLine = testLine; }
            }
            if (currentLine.trim() !== '') lines.push(currentLine.trim());
            return lines;
        }

        for (let p of paragraphs) {
            let textTrimmed = p.trim();
            if (!textTrimmed) continue; 

            let headerText = "", hasColon = false, bulletText = "", contentText = textTrimmed;

            for (let keyword of babHeaders) {
                let regex = new RegExp(`^(${keyword})\\s*:?\\s*(.*)`, 'i');
                let match = contentText.match(regex);
                if (match) {
                    headerText = match[1].toUpperCase();
                    hasColon = new RegExp(`^${headerText}\\s*:`, 'i').test(textTrimmed);
                    contentText = match[2].trim();
                    activeTextX = X_CONTENT; 
                    break;
                }
            }

            if (!headerText) {
                for (let keyword of dictumHeaders) {
                    let regex = new RegExp(`^(${keyword})\\s*:?\\s*(.*)`, 'i');
                    let match = contentText.match(regex);
                    if (match) {
                        headerText = match[1].toUpperCase();
                        hasColon = new RegExp(`^${headerText}\\s*:`, 'i').test(textTrimmed);
                        contentText = match[2].trim();
                        activeTextX = X_BULLET; 
                        break;
                    }
                }
            }

            let bulletRegex = /^([a-z0-9]+[\.\)])\s+(.*)/i;
            let bMatch = contentText.match(bulletRegex);
            if (bMatch) {
                bulletText = bMatch[1];
                contentText = bMatch[2].trim();
            }

            if (headerText && firstLineProcessed) yPosition -= 14; 
            firstLineProcessed = true;

            if (yPosition < 150) { 
                page = pdfDoc.addPage([595.28, 841.89]);
                yPosition = height - 50;
            }

            if (headerText) {
                if (headerText === "MEMUTUSKAN") {
                    let txt = headerText + (hasColon ? ":" : "");
                    let w = timesBoldFont.widthOfTextAtSize(txt, 11);
                    page.drawText(txt, { x: (width - w) / 2, y: yPosition, size: 11, font: timesBoldFont });
                } else {
                    page.drawText(headerText, { x: X_BAB, y: yPosition, size: 11, font: timesBoldFont });
                    page.drawText(":", { x: X_COLON, y: yPosition, size: 11, font: timesRomanFont });
                }
            }

            if (bulletText) page.drawText(bulletText, { x: X_BULLET, y: yPosition, size: 11, font: timesRomanFont });

            if (contentText) {
                let finalX = bulletText ? X_CONTENT : activeTextX;
                let currentMaxWidth = width - finalX - 50;
                let wrappedLines = wrapContent(contentText, currentMaxWidth, timesRomanFont, 11);
                
                for (let i = 0; i < wrappedLines.length; i++) {
                    if (yPosition < 100) { 
                        page = pdfDoc.addPage([595.28, 841.89]);
                        yPosition = height - 50;
                    }
                    page.drawText(wrappedLines[i], { x: finalX, y: yPosition, size: 11, font: timesRomanFont });
                    if (i < wrappedLines.length - 1) yPosition -= 14; 
                }
            }
            yPosition -= 14; 
        }

        // --- TANDA TANGAN FINAL & TEMBUSAN (ANTI-TEMBUS KERTAS) ---
        
        // 1. Hitung dulu butuh ruang berapa piksel?
        let ruangDibutuhkan = 180; // Ruang aman default untuk tanda tangan
        if (tembusan && tembusan.trim() !== "") {
            ruangDibutuhkan += (tembusan.split(',').length * 15); // Tambah ruang kalau tembusan panjang
        }

        // 2. Sensor Kertas Cerdas
        if (yPosition < ruangDibutuhkan) {
            page = pdfDoc.addPage([595.28, 841.89]);
            yPosition = height - 50;
        }
        
        // 3. Eksekusi Tanda Tangan (Kanan)
        const tanggalFormatted = new Date(tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        const xSign = width - 250;
        let ySign = yPosition - 40; 

        page.drawText(`Ditetapkan di: ${kota}`, { x: xSign, y: ySign, size: 11, font: timesRomanFont });
        ySign -= 14;
        page.drawText(`Pada Tanggal: ${tanggalFormatted}`, { x: xSign, y: ySign, size: 11, font: timesRomanFont });
        
        let yJabatan = ySign - 30;
        page.drawText(jabatan_pejabat.toUpperCase(), { x: xSign, y: yJabatan, size: 11, font: timesBoldFont });
        
        let yNamaPejabat = yJabatan - 70;
        page.drawText(`( ${nama_pejabat} )`, { x: xSign, y: yNamaPejabat, size: 11, font: timesBoldFont, underline: true });

        // 4. Eksekusi Tembusan (Kiri) - Dinaikkan posisinya
        if (tembusan && tembusan.trim() !== "") {
            // Posisi Y Tembusan sekarang sejajar dengan teks "Pada Tanggal:" agar lebih naik dan proporsional
            let yTembusan = yJabatan; 
            
            page.drawText('Tembusan:', { x: 50, y: yTembusan, size: 11, font: timesBoldFont, underline: true });
            yTembusan -= 14;

            const listTembusan = tembusan.split(',');
            for (let i = 0; i < listTembusan.length; i++) {
                const teksTembusan = `${i + 1}. ${listTembusan[i].trim()}`;
                page.drawText(teksTembusan, { x: 50, y: yTembusan, size: 11, font: timesRomanFont });
                yTembusan -= 14;
            }
        }

        // Save & Send
        const pdfBytes = await pdfDoc.save();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=SK_RESMI.pdf`);
        res.send(Buffer.from(pdfBytes));
        console.log("✅ PDF V1.0 FINAL RELEASE BERHASIL DICETAK!");

    } catch (error) {
        console.error("❌ ERROR:", error);
        res.status(500).send("Gagal: " + error.message);
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 SAAS ADMINISTRASI V1.0 SIAP! BUKA: http://localhost:${PORT}`);
});