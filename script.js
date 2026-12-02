// =========================================================================
// 1. MENGATUR TAMPILAN TEMPLATE INPUT SESUAI JENIS INTEGRAL
// =========================================================================
function gantiTemplate(val1, val2, val3) {
const jenis = document.getElementById("jenisIntegral").value;
const wadah = document.getElementById("templateIntegran");

if (jenis === "dasar") {
    const a = val1 !== undefined ? val1 : 3;
    const b = val2 !== undefined ? val2 : -2;
    const c = val3 !== undefined ? val3 : 0;
    wadah.innerHTML = `
    ( <input type="number" id="inA" class="angka-tinta" value="${a}" step="any"> x² +
        <input type="number" id="inB" class="angka-tinta" value="${b}" step="any"> x +
        <input type="number" id="inC" class="angka-tinta" value="${c}" step="any"> )
    `;
} else if (jenis === "sub1") {
    const a = val1 !== undefined ? val1 : 2;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 3;
    wadah.innerHTML = `
    ( <input type="number" id="inA" class="angka-tinta" value="${a}" step="any"> x +
        <input type="number" id="inB" class="angka-tinta" value="${b}" step="any"> )
    <input type="number" id="inN" class="angka-tinta pangkat-tinta" value="${n}" step="any" title="Pangkat n">
    `;
} else if (jenis === "sub2") {
    const a = val1 !== undefined ? val1 : 1;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 3;
    wadah.innerHTML = `
    x ( <input type="number" id="inA" class="angka-tinta" value="${a}" step="any"> x² +
        <input type="number" id="inB" class="angka-tinta" value="${b}" step="any"> )
    <input type="number" id="inN" class="angka-tinta pangkat-tinta" value="${n}" step="any" title="Pangkat n">
    `;
} else if (jenis === "parsial") {
    const a = val1 !== undefined ? val1 : 1;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 1;
    wadah.innerHTML = `
    x ( <input type="number" id="inA" class="angka-tinta" value="${a}" step="any"> x +
        <input type="number" id="inB" class="angka-tinta" value="${b}" step="any"> )
    <input type="number" id="inN" class="angka-tinta pangkat-tinta" value="${n}" step="any" title="Pangkat n">
    `;
}
}

// Jalankan saat halaman pertama dibuka
gantiTemplate();

// Fungsi tombol preset uji cepat
function isiContoh(jenis, bA, bB, v1, v2, v3) {
document.getElementById("jenisIntegral").value = jenis;
document.getElementById("batasA").value = bA;
document.getElementById("batasB").value = bB;
gantiTemplate(v1, v2, v3);
hitungIntegral();
}

// Fungsi bantu mengubah angka desimal sederhana menjadi pecahan (misal 1.875 -> 15/8)
function kePecahan(angka) {
if (Number.isInteger(angka)) return angka.toString();
for (let penyebut = 2; penyebut <= 1000; penyebut++) {
    let pembilang = angka * penyebut;
    if (Math.abs(pembilang - Math.round(pembilang)) < 0.000001) {
    return Math.round(pembilang) + "/" + penyebut;
    }
}
return Number(angka.toFixed(4)).toString();
}

// =========================================================================
// 2. FUNGSI UTAMA PERHITUNGAN INTEGRAL & VERIFIKASI TURUNAN
// =========================================================================
function hitungIntegral() {
const jenis = document.getElementById("jenisIntegral").value;
const strA = document.getElementById("batasA").value.trim();
const strB = document.getElementById("batasB").value.trim();
const kotakHasil = document.getElementById("areaHasil");
kotakHasil.style.display = "block";

// Cek apakah batas integral tentu diisi
const adalahTentu = (strA !== "" && strB !== "");
if ((strA === "" && strB !== "") || (strA !== "" && strB === "")) {
    kotakHasil.innerHTML = `<div class="kotak-jawaban gagal"><b>Input Batas Belum Lengkap:</b> Isi kedua batas (a dan b) untuk integral tentu, atau kosongkan keduanya untuk tak tentu.</div>`;
    return;
}

const batasA = adalahTentu ? parseFloat(strA) : 0;
const batasB = adalahTentu ? parseFloat(strB) : 0;

let htmlLangkah = "";
let teksHasilTakTentu = "";
let fungsiF;         // Anti-turunan F(x)
let fungsiIntegran;  // Fungsi awal f(x)

// -----------------------------------------------------------------------
// KASUS 1: INTEGRAL DASAR POLINOMIAL ∫ (ax² + bx + c) dx
// -----------------------------------------------------------------------
if (jenis === "dasar") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const c = parseFloat(document.getElementById("inC").value) || 0;

    // Rumus kaidah pangkat: ∫ x^n dx = x^(n+1) / (n+1)
    const koefX3 = kePecahan(a / 3);
    const koefX2 = kePecahan(b / 2);

    teksHasilTakTentu = `(${koefX3})x³ + (${koefX2})x² + (${c})x`;

    htmlLangkah += `
    <div class="langkah">
        <small>Langkah 1 — Kaidah Pangkat Per Suku: &int; xⁿ dx = xⁿ⁺¹ / (n + 1)</small>
        F(x) = (${a}/3)x³ + (${b}/2)x² + (${c})x = <b>${teksHasilTakTentu}</b>
    </div>
    `;

    fungsiF = function(x) {
    return (a / 3) * Math.pow(x, 3) + (b / 2) * Math.pow(x, 2) + c * x;
    };
    fungsiIntegran = function(x) {
    return a * Math.pow(x, 2) + b * x + c;
    };
}

// -----------------------------------------------------------------------
// KASUS 2: SUBSTITUSI 1 -> ∫ (ax + b)ⁿ dx
// -----------------------------------------------------------------------
else if (jenis === "sub1") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    // Validasi Fitur Wajib #5: Tolak a = 0 atau n = -1
    if (a === 0 || n === -1 || isNaN(n)) {
    kotakHasil.innerHTML = `<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0 dan nilai <b>n</b> tidak boleh <b>−1</b> (karena pembagian dengan nol / menghasilkan bentuk ln).</div>`;
    return;
    }

    const nBaru = n + 1;
    const penyebut = a * nBaru;
    teksHasilTakTentu = `(${a}x + ${b})^${nBaru} / (${penyebut})`;

    htmlLangkah += `
    <div class="langkah">
        <small>Langkah 1 — Pemisalan Substitusi</small>
        Misal <b>u = ${a}x + ${b}</b>, maka <b>du = ${a} dx</b> &rArr; <b>dx = du / ${a}</b>
    </div>
    <div class="langkah">
        <small>Langkah 2 — Integrasi terhadap u</small>
        &int; u^${n} (du / ${a}) = u^${nBaru} / (${a} &middot; ${nBaru}) = <b>${teksHasilTakTentu}</b>
    </div>
    `;

    if (adalahTentu) {
    const uA = a * batasA + b;
    const uB = a * batasB + b;
    htmlLangkah += `
        <div class="langkah">
        <small>Langkah 3 — Perubahan Batas u</small>
        Saat x = ${batasA} &rarr; <b>u = ${uA}</b> &nbsp;|&nbsp; Saat x = ${batasB} &rarr; <b>u = ${uB}</b>
        </div>
    `;
    }

    fungsiF = function(x) {
    return Math.pow(a * x + b, nBaru) / penyebut;
    };
    fungsiIntegran = function(x) {
    return Math.pow(a * x + b, n);
    };
}

// -----------------------------------------------------------------------
// KASUS 3: SUBSTITUSI 2 -> ∫ x(ax² + b)ⁿ dx
// -----------------------------------------------------------------------
else if (jenis === "sub2") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    if (a === 0 || n === -1 || isNaN(n)) {
    kotakHasil.innerHTML = `<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0 dan nilai <b>n</b> tidak boleh <b>−1</b> pada templat substitusi.</div>`;
    return;
    }

    const nBaru = n + 1;
    const penyebut = 2 * a * nBaru;
    teksHasilTakTentu = `(${a}x² + ${b})^${nBaru} / (${penyebut})`;

    htmlLangkah += `
    <div class="langkah">
        <small>Langkah 1 — Pemisalan Substitusi</small>
        Misal <b>u = ${a}x² + ${b}</b>, maka <b>du = ${2 * a}x dx</b> &rArr; <b>x dx = du / ${2 * a}</b>
    </div>
    <div class="langkah">
        <small>Langkah 2 — Integrasi terhadap u</small>
        &int; u^${n} (du / ${2 * a}) = u^${nBaru} / (${2 * a} &middot; ${nBaru}) = <b>${teksHasilTakTentu}</b>
    </div>
    `;

    if (adalahTentu) {
    const uA = a * Math.pow(batasA, 2) + b;
    const uB = a * Math.pow(batasB, 2) + b;
    htmlLangkah += `
        <div class="langkah">
        <small>Langkah 3 — Perubahan Batas u</small>
        Saat x = ${batasA} &rarr; <b>u = ${uA}</b> &nbsp;|&nbsp; Saat x = ${batasB} &rarr; <b>u = ${uB}</b>
        </div>
    `;
    }

    fungsiF = function(x) {
    return Math.pow(a * Math.pow(x, 2) + b, nBaru) / penyebut;
    };
    fungsiIntegran = function(x) {
    return x * Math.pow(a * Math.pow(x, 2) + b, n);
    };
}

// -----------------------------------------------------------------------
// KASUS 4: INTEGRAL PARSIAL -> ∫ x(ax + b)ⁿ dx
// -----------------------------------------------------------------------
else if (jenis === "parsial") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    if (a === 0 || n === -1 || n === -2 || isNaN(n)) {
    kotakHasil.innerHTML = `<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0, serta nilai <b>n</b> tidak boleh <b>−1</b> atau <b>−2</b> pada integral parsial.</div>`;
    return;
    }

    const n1 = n + 1;
    const n2 = n + 2;
    const peny1 = a * n1;
    const peny2 = a * a * n1 * n2;

    teksHasilTakTentu = `x(${a}x + ${b})^${n1} / (${peny1}) − (${a}x + ${b})^${n2} / (${peny2})`;

    htmlLangkah += `
    <div class="langkah">
        <small>Langkah 1 — Pemilihan u dan dv (Rumus: &int; u dv = uv − &int; v du)</small>
        Pilih <b>u = x</b> &rArr; <b>du = dx</b><br>
        Pilih <b>dv = (${a}x + ${b})^${n} dx</b> &rArr; <b>v = (${a}x + ${b})^${n1} / (${peny1})</b>
    </div>
    <div class="langkah">
        <small>Langkah 2 — Substitusi ke Rumus Parsial</small>
        uv − &int; v du = x(${a}x + ${b})^${n1}/(${peny1}) − &int; [(${a}x + ${b})^${n1}/(${peny1})] dx<br>
        Hasil F(x) = <b>${teksHasilTakTentu}</b>
    </div>
    `;

    fungsiF = function(x) {
    const suku1 = (x * Math.pow(a * x + b, n1)) / peny1;
    const suku2 = Math.pow(a * x + b, n2) / peny2;
    return suku1 - suku2;
    };
    fungsiIntegran = function(x) {
    return x * Math.pow(a * x + b, n);
    };
}

// -----------------------------------------------------------------------
// 3. TAMPILKAN HASIL TAK TENTU (+ C) ATAU TENTU (TANPA C)
// -----------------------------------------------------------------------
let bannerHasil = "";
if (!adalahTentu) {
    bannerHasil = `
    <div class="kotak-jawaban sukses">
        <b>Hasil Integral Tak Tentu:</b><br>
        F(x) = ${teksHasilTakTentu} + C
    </div>
    `;
} else {
    const nilaiB = fungsiF(batasB);
    const nilaiA = fungsiF(batasA);
    const hasilTentu = nilaiB - nilaiA;

    htmlLangkah += `
    <div class="langkah">
        <small>Evaluasi Integral Tentu: F(b) − F(a)</small>
        F(${batasB}) − F(${batasA}) = (${Number(nilaiB.toFixed(6))}) − (${Number(nilaiA.toFixed(6))}) = <b>${kePecahan(hasilTentu)}</b>
    </div>
    `;

    bannerHasil = `
    <div class="kotak-jawaban sukses">
        <b>Hasil Integral Tentu (&int; dari ${batasA} ke ${batasB}):</b><br>
        Nilai = <b>${kePecahan(hasilTentu)}</b> (desimal: ${Number(hasilTentu.toFixed(4))})<br>
        <span style="font-size:0.85rem; color:#166534;">Anti-turunan: F(x) = ${teksHasilTakTentu}</span>
    </div>
    `;
}

// -----------------------------------------------------------------------
// 4. VERIFIKASI HASIL DENGAN MENURUNKAN F(x) DI x = 0, 1, DAN 2
//    Menggunakan turunan numerik selisih pusat: F'(x) ≈ [F(x+h) - F(x-h)] / 2h
// -----------------------------------------------------------------------
const h = 0.00001;
let tabelVerifikasi = `
    <div class="langkah">
    <small>Verifikasi Turunan: Membandingkan F'(x) dengan Integran Awal f(x) pada x = 0, 1, 2</small>
    <table>
        <tr>
        <th>Titik x</th>
        <th>Nilai Integran f(x)</th>
        <th>Nilai Turunan F'(x)</th>
        <th>Status</th>
        </tr>
`;

[0, 1, 2].forEach(function(titikX) {
    const nilaiAsli = fungsiIntegran(titikX);
    const turunanF = (fungsiF(titikX + h) - fungsiF(titikX - h)) / (2 * h);
    const cocok = Math.abs(nilaiAsli - turunanF) < 0.001;

    tabelVerifikasi += `
    <tr>
        <td>x = ${titikX}</td>
        <td>${Number(nilaiAsli.toFixed(4))}</td>
        <td>${Number(turunanF.toFixed(4))}</td>
        <td>${cocok ? "Lulus ✔" : "Tidak Cocok ✘"}</td>
    </tr>
    `;
});

tabelVerifikasi += `</table></div>`;

kotakHasil.innerHTML = bannerHasil + htmlLangkah + tabelVerifikasi;
}