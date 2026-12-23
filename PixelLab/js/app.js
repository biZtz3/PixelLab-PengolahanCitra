const $ = s => document.querySelector(s);

const sourceCanvas = $('#sourceCanvas');
const resultCanvas = $('#resultCanvas');

const sctx = sourceCanvas.getContext('2d', {
    willReadFrequently: true
});

const rctx = resultCanvas.getContext('2d', {
    willReadFrequently: true
});

let original = null;
let currentPage = 'dashboard';
let resultReady = false;
let referenceImage = null;
let resultBlob = null;

const modules = {
    color: {
        title: 'Konversi Warna',
        desc: 'Mengubah model atau representasi warna pada citra.',
        controls: `
            <div class="field">
                <label>Metode konversi</label>
                <select id="method">
                    <option value="gray">RGB ke Grayscale</option>
                    <option value="binary">RGB ke Biner (Thresholding)</option>
                    <option value="hsv">RGB ke HSV (visualisasi H)</option>
                    <option value="ycbcr">RGB ke YCbCr (visualisasi Y)</option>
                </select>
            </div>
            <div class="field">
                <label>Threshold (untuk biner)</label>
                <input id="threshold" type="number" min="0" max="255" value="128">
            </div>
        `
    },

    arithmetic: {
        title: 'Operasi Aritmetika',
        desc: 'Operasi matematika antardua citra pada setiap kanal warna.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="add">Penjumlahan</option>
                    <option value="sub">Pengurangan</option>
                    <option value="mul">Perkalian</option>
                    <option value="div">Pembagian</option>
                </select>
            </div>
            <div class="field">
                <label>Gambar kedua</label>
                <input id="secondImage" type="file" accept="image/*">
            </div>
            <div class="field">
                <label>Faktor skala</label>
                <input id="factor" type="number" value="1" step="0.1">
            </div>
        `
    },

    logical: {
        title: 'Operasi Logika',
        desc: 'Operasi bitwise AND, OR, XOR antara dua citra serta NOT pada satu citra.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="and">AND</option>
                    <option value="or">OR</option>
                    <option value="not">NOT</option>
                    <option value="xor">XOR</option>
                </select>
            </div>
            <div class="field">
                <label>Gambar kedua (AND/OR/XOR)</label>
                <input id="secondImage" type="file" accept="image/*">
            </div>
        `
    },

    intensity: {
        title: 'Operasi Intensitas',
        desc: 'Mengatur kecerahan, kontras, dan membalik nilai intensitas piksel.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="brightness">Brightness</option>
                    <option value="contrast">Contrast</option>
                    <option value="negative">Image Negative</option>
                </select>
            </div>
            <div class="field">
                <label>Nilai brightness (-100 s.d. 100)</label>
                <input id="amount" type="number" value="30" min="-255" max="255">
            </div>
            <div class="field">
                <label>Faktor contrast</label>
                <input id="contrast" type="number" value="1.3" step="0.1" min="0" max="4">
            </div>
        `
    },

    threshold: {
        title: 'Thresholding',
        desc: 'Memisahkan objek dan latar berdasarkan nilai intensitas.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="global">Global Thresholding</option>
                    <option value="adaptive">Adaptive Thresholding (mean lokal)</option>
                </select>
            </div>
            <div class="field">
                <label>Nilai threshold global</label>
                <input id="threshold" type="number" value="128" min="0" max="255">
            </div>
            <div class="field">
                <label>Ukuran jendela adaptive (ganjil)</label>
                <input id="window" type="number" value="15" min="3" max="51" step="2">
            </div>
            <div class="field">
                <label>Konstanta C</label>
                <input id="constant" type="number" value="5">
            </div>
        `
    },

    histogram: {
        title: 'Histogram Citra',
        desc: 'Menganalisis distribusi intensitas dan melakukan transformasi histogram.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="grayhist">Histogram Grayscale</option>
                    <option value="rgbhist">Histogram RGB</option>
                    <option value="normhist">Histogram Normalisasi</option>
                    <option value="stretch">Histogram Stretching</option>
                    <option value="match">Histogram Matching</option>
                </select>
            </div>
            <div class="field">
                <label>Gambar referensi (matching)</label>
                <input id="referenceImage" type="file" accept="image/*">
            </div>
        `,
        extra: true
    },

    geometry: {
        title: 'Transformasi Geometri',
        desc: 'Mengubah posisi, orientasi, ukuran, dan pencerminan citra.',
        controls: `
            <div class="field">
                <label>Transformasi</label>
                <select id="method">
                    <option value="translate">Translasi</option>
                    <option value="rotate">Rotasi</option>
                    <option value="scale">Scaling</option>
                    <option value="flipH">Flipping Horizontal</option>
                    <option value="flipV">Flipping Vertikal</option>
                </select>
            </div>
            <div class="field">
                <label>Nilai X / skala X</label>
                <input id="xval" type="number" value="30" step="0.1">
            </div>
            <div class="field">
                <label>Nilai Y / skala Y</label>
                <input id="yval" type="number" value="30" step="0.1">
            </div>
            <div class="field">
                <label>Sudut rotasi (derajat)</label>
                <input id="angle" type="number" value="30">
            </div>
        `
    },

    edge: {
        title: 'Deteksi Tepi (Edge Detection)',
        desc: 'Mendeteksi perubahan intensitas menggunakan operator gradien Sobel dan Prewitt.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="sobel">Sobel</option>
                    <option value="prewitt">Prewitt</option>
                </select>
            </div>
            <div class="field">
                <label>Ambang hasil (0 = otomatis)</label>
                <input id="edgeThreshold" type="number" value="0" min="0" max="255">
            </div>
        `
    },

    compression: {
        title: 'Kompresi Citra',
        desc: 'Membandingkan perkiraan kompresi lossless RLE dan kompresi lossy JPEG.',
        controls: `
            <div class="field">
                <label>Metode</label>
                <select id="method">
                    <option value="jpeg">JPEG (Lossy)</option>
                    <option value="rle">Run-Length Encoding (Lossless)</option>
                </select>
            </div>
            <div class="field">
                <label>Kualitas JPEG (0.1–1.0)</label>
                <input id="quality" type="number" value="0.7" min="0.1" max="1" step="0.1">
            </div>
        `
    }
};


// ==============================
// NAVIGASI HALAMAN
// ==============================

function showPage(page) {
    currentPage = page;

    document.querySelectorAll('.nav-item').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });

    $('#dashboard').classList.toggle('active', page === 'dashboard');
    $('#workspace').classList.toggle('active', page !== 'dashboard');

    if (page !== 'dashboard') {
        const m = modules[page];

        $('#moduleTitle').textContent = m.title;
        $('#moduleDescription').textContent = m.desc;
        $('#controls').innerHTML = m.controls;

        $('#controlTitle').textContent = 'Pengaturan proses';
        $('#controlHint').textContent = 'Atur parameter lalu proses';

        $('#extraPanel').classList.toggle('hidden', !m.extra);

        $('#extraPanel').innerHTML = m.extra
            ? `
                <div class="panel-heading">
                    <h3>Grafik Histogram</h3>
                    <span>Distribusi intensitas</span>
                </div>
                <canvas id="histCanvas" width="760" height="220"
                    style="width:100%;max-height:220px"></canvas>
                <p class="result-info">
                    Histogram menunjukkan jumlah piksel pada setiap tingkat intensitas 0–255.
                </p>
            `
            : '';
    }
}

document.querySelectorAll('.nav-item').forEach(b => {
    b.addEventListener('click', () => showPage(b.dataset.page));
});

$('#mainUpload').addEventListener('change', e => {
    if (e.target.files[0]) {
        loadImage(e.target.files[0]);
        showPage('color');
    }
});

$('#imageUpload').addEventListener('change', e => {
    if (e.target.files[0]) {
        loadImage(e.target.files[0]);
    }
});


// ==============================
// MEMUAT GAMBAR
// ==============================

function loadImage(file) {
    const img = new Image();

    img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));

        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        sourceCanvas.width = resultCanvas.width = w;
        sourceCanvas.height = resultCanvas.height = h;

        sctx.clearRect(0, 0, w, h);
        sctx.drawImage(img, 0, 0, w, h);

        original = sctx.getImageData(0, 0, w, h);

        sourceCanvas.style.display = 'block';
        $('#sourcePlaceholder').style.display = 'none';

        rctx.clearRect(0, 0, w, h);

        resultCanvas.style.display = 'none';
        $('#resultPlaceholder').style.display = 'block';

        $('#imageStatus').textContent =
            `${file.name} • ${img.width} × ${img.height}`;

        $('#resultInfo').textContent =
            'Gambar berhasil dimuat. Pilih metode pengolahan.';

        resultReady = false;
        resultBlob = null;

        $('#downloadBtn').disabled = true;
    };

    img.src = URL.createObjectURL(file);
}


// ==============================
// FUNGSI DASAR PENGOLAHAN CITRA
// ==============================

function clamp(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
}

function gray(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
}

function getSecond(fileInput) {
    return new Promise((resolve, reject) => {
        const f = $(fileInput)?.files[0];

        if (!f) {
            reject(new Error('Silakan pilih gambar kedua terlebih dahulu.'));
            return;
        }

        const im = new Image();

        im.onload = () => {
            const c = document.createElement('canvas');

            c.width = original.width;
            c.height = original.height;

            const ctx = c.getContext('2d');

            ctx.drawImage(im, 0, 0, c.width, c.height);

            resolve(ctx.getImageData(0, 0, c.width, c.height));
        };

        im.onerror = () => {
            reject(new Error('Gambar kedua tidak dapat dibaca.'));
        };

        im.src = URL.createObjectURL(f);
    });
}

function put(data) {
    rctx.putImageData(data, 0, 0);

    resultCanvas.style.display = 'block';
    $('#resultPlaceholder').style.display = 'none';

    resultReady = true;
    resultBlob = null;

    $('#downloadBtn').disabled = false;
}

function copyOriginal() {
    return new ImageData(
        new Uint8ClampedArray(original.data),
        original.width,
        original.height
    );
}


// ==============================
// HISTOGRAM
// ==============================

function drawHistogram(data, mode) {
    const c = $('#histCanvas');

    if (!c) return;

    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    ctx.clearRect(0, 0, W, H);

    const bins = Array.from(
        { length: 3 },
        () => new Array(256).fill(0)
    );

    for (let i = 0; i < data.data.length; i += 4) {
        const r = data.data[i];
        const g = data.data[i + 1];
        const b = data.data[i + 2];

        if (mode === 'rgbhist') {
            bins[0][r]++;
            bins[1][g]++;
            bins[2][b]++;
        } else {
            bins[0][Math.round(gray(r, g, b))]++;
        }
    }

    const max = Math.max(...bins.flat(), 1);

    ctx.strokeStyle = '#e5eaf0';
    ctx.lineWidth = 1;

    for (let j = 0; j < 4; j++) {
        let y = H - 20 - j * (H - 35) / 3;

        ctx.beginPath();
        ctx.moveTo(35, y);
        ctx.lineTo(W - 8, y);
        ctx.stroke();
    }

    const colors = mode === 'rgbhist'
        ? ['#d9534f', '#39a66a', '#3979c6']
        : ['#526b86'];

    bins.forEach((arr, k) => {
        ctx.beginPath();
        ctx.strokeStyle = colors[k];
        ctx.lineWidth = 1.4;

        arr.forEach((v, i) => {
            const x = 35 + i * (W - 45) / 255;
            const y = H - 20 - (v / max) * (H - 35);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    });

    ctx.fillStyle = '#718096';
    ctx.font = '11px Arial';

    ctx.fillText('0', 30, H - 5);
    ctx.fillText('255', W - 30, H - 5);
    ctx.fillText('Jumlah piksel', 4, 12);
}

function histogramStretch(data) {
    let min = 255;
    let max = 0;

    for (let i = 0; i < data.data.length; i += 4) {
        let v = gray(
            data.data[i],
            data.data[i + 1],
            data.data[i + 2]
        );

        min = Math.min(min, v);
        max = Math.max(max, v);
    }

    let out = copyOriginal();

    for (let i = 0; i < out.data.length; i += 4) {
        let v = max === min
            ? gray(out.data[i], out.data[i + 1], out.data[i + 2])
            : (gray(out.data[i], out.data[i + 1], out.data[i + 2]) - min)
                * 255 / (max - min);

        out.data[i] = out.data[i + 1] = out.data[i + 2] = clamp(v);
    }

    return {
        out,
        info: `Histogram stretching: intensitas minimum ${min} dan maksimum ${max} dipetakan ke rentang 0–255.`
    };
}


// ==============================
// DETEKSI TEPI
// ==============================

function convolution(data, kx, ky) {
    const w = data.width;
    const h = data.height;
    const src = data.data;

    let max = 0;
    let mag = new Float32Array(w * h);

    for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
            let sx = 0;
            let sy = 0;

            for (let j = -1; j <= 1; j++) {
                for (let i = -1; i <= 1; i++) {
                    let idx = ((y + j) * w + x + i) * 4;

                    let v = gray(
                        src[idx],
                        src[idx + 1],
                        src[idx + 2]
                    );

                    sx += v * kx[j + 1][i + 1];
                    sy += v * ky[j + 1][i + 1];
                }
            }

            let m = Math.sqrt(sx * sx + sy * sy);

            mag[y * w + x] = m;
            max = Math.max(max, m);
        }
    }

    return { mag, max };
}


// ==============================
// PROSES PENGOLAHAN GAMBAR
// ==============================

async function processImage() {
    if (!original) {
        alert('Unggah gambar terlebih dahulu.');
        return;
    }

    const page = currentPage;
    const method = $('#method')?.value;

    let out = copyOriginal();
    let info = '';

    try {

        // KONVERSI WARNA
        if (page === 'color') {
            const t = Number($('#threshold').value) || 128;

            for (let i = 0; i < out.data.length; i += 4) {
                let r = out.data[i];
                let g = out.data[i + 1];
                let b = out.data[i + 2];

                let v = gray(r, g, b);

                if (method === 'gray') {
                    out.data[i] = out.data[i + 1] =
                        out.data[i + 2] = clamp(v);
                }

                if (method === 'binary') {
                    out.data[i] = out.data[i + 1] =
                        out.data[i + 2] = v >= t ? 255 : 0;
                }

                if (method === 'hsv') {
                    let mx = Math.max(r, g, b);
                    let mn = Math.min(r, g, b);
                    let d = mx - mn;
                    let h = 0;

                    if (d) {
                        if (mx === r) {
                            h = 60 * (((g - b) / d) % 6);
                        } else if (mx === g) {
                            h = 60 * ((b - r) / d + 2);
                        } else {
                            h = 60 * ((r - g) / d + 4);
                        }
                    }

                    h = (h + 360) % 360;

                    out.data[i] = clamp(h / 360 * 255);
                    out.data[i + 1] = clamp(mx ? d / mx * 255 : 0);
                    out.data[i + 2] = mx;
                }

                if (method === 'ycbcr') {
                    let y = 0.299 * r + 0.587 * g + 0.114 * b;
                    let cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                    let cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

                    out.data[i] = clamp(y);
                    out.data[i + 1] = clamp(cb);
                    out.data[i + 2] = clamp(cr);
                }
            }

            info = ({
                gray: 'Grayscale menggunakan rumus Y = 0,299R + 0,587G + 0,114B.',
                binary: `Biner: piksel dengan intensitas ≥ ${t} menjadi putih, sisanya hitam.`,
                hsv: 'Visualisasi HSV: kanal H dipetakan ke merah, S ke hijau, dan V ke biru agar dapat ditampilkan sebagai RGB.',
                ycbcr: 'Visualisasi YCbCr: kanal Y, Cb, dan Cr masing-masing ditempatkan pada kanal tampilan R, G, dan B.'
            })[method];

        // OPERASI ARITMETIKA DAN LOGIKA
        } else if (page === 'arithmetic' || page === 'logical') {

            if (method !== 'not') {
                let second = await getSecond('#secondImage');

                for (let i = 0; i < out.data.length; i += 4) {
                    for (let c = 0; c < 3; c++) {
                        let a = original.data[i + c];
                        let b = second.data[i + c];
                        let v = 0;

                        if (page === 'arithmetic') {
                            let f = Number($('#factor').value) || 1;

                            v = method === 'add'
                                ? a + b
                                : method === 'sub'
                                    ? a - b
                                    : method === 'mul'
                                        ? a * b * f
                                        : b === 0 ? 255 : a / b;

                        } else {
                            v = method === 'and'
                                ? (a & b)
                                : method === 'or'
                                    ? (a | b)
                                    : (a ^ b);
                        }

                        out.data[i + c] = clamp(v);
                    }
                }

                info = page === 'arithmetic'
                    ? `Operasi ${method} dilakukan per kanal, kemudian hasil dibatasi pada rentang 0–255.`
                    : `Operasi bitwise ${method.toUpperCase()} dilakukan pada nilai biner tiap kanal warna.`;

            } else {
                for (let i = 0; i < out.data.length; i += 4) {
                    for (let c = 0; c < 3; c++) {
                        out.data[i + c] = 255 - original.data[i + c];
                    }
                }

                info = 'NOT membalik setiap bit pada nilai kanal warna (setara dengan 255 - nilai kanal untuk 8-bit).';
            }

        // OPERASI INTENSITAS
        } else if (page === 'intensity') {
            const amount = Number($('#amount').value) || 0;
            const f = Number($('#contrast').value) || 1;

            for (let i = 0; i < out.data.length; i += 4) {
                for (let c = 0; c < 3; c++) {
                    let a = original.data[i + c];

                    out.data[i + c] = clamp(
                        method === 'brightness'
                            ? a + amount
                            : method === 'contrast'
                                ? (a - 128) * f + 128
                                : 255 - a
                    );
                }
            }

            info = method === 'brightness'
                ? `Brightness menggeser intensitas sebesar ${amount}.`
                : method === 'contrast'
                    ? `Contrast menggunakan I' = (I - 128) × ${f} + 128.`
                    : 'Negative menggunakan I’ = 255 − I.';

        // THRESHOLDING
        } else if (page === 'threshold') {
            const t = Number($('#threshold').value) || 128;
            const w = Math.max(3, Number($('#window').value) || 15) | 1;
            const C = Number($('#constant').value) || 0;

            const W = out.width;
            const H = out.height;
            const src = original.data;

            if (method === 'global') {
                for (let i = 0; i < src.length; i += 4) {
                    let v = gray(src[i], src[i + 1], src[i + 2]) >= t
                        ? 255 : 0;

                    out.data[i] = out.data[i + 1] = out.data[i + 2] = v;
                }

                info = `Global thresholding menggunakan satu nilai ambang T = ${t}.`;

            } else {
                let integral = new Float64Array((W + 1) * (H + 1));

                for (let y = 1; y <= H; y++) {
                    let row = 0;

                    for (let x = 1; x <= W; x++) {
                        let idx = ((y - 1) * W + x - 1) * 4;

                        row += gray(src[idx], src[idx + 1], src[idx + 2]);

                        integral[y * (W + 1) + x] =
                            integral[(y - 1) * (W + 1) + x] + row;
                    }
                }

                let rad = Math.floor(w / 2);

                for (let y = 0; y < H; y++) {
                    for (let x = 0; x < W; x++) {
                        let x1 = Math.max(0, x - rad);
                        let x2 = Math.min(W - 1, x + rad);
                        let y1 = Math.max(0, y - rad);
                        let y2 = Math.min(H - 1, y + rad);

                        let A = integral[y1 * (W + 1) + x1];
                        let B = integral[y1 * (W + 1) + x2 + 1];
                        let D = integral[(y2 + 1) * (W + 1) + x1];
                        let E = integral[(y2 + 1) * (W + 1) + x2 + 1];

                        let mean = (E - B - D + A) /
                            ((x2 - x1 + 1) * (y2 - y1 + 1));

                        let idx = (y * W + x) * 4;

                        let v = gray(src[idx], src[idx + 1], src[idx + 2]) > mean - C
                            ? 255 : 0;

                        out.data[idx] = out.data[idx + 1] = out.data[idx + 2] = v;
                    }
                }

                info = `Adaptive thresholding menghitung rata-rata lokal pada jendela ${w}×${w}, kemudian mengurangi konstanta C = ${C}.`;
            }

        // HISTOGRAM
        } else if (page === 'histogram') {

            if (
                method === 'grayhist' ||
                method === 'rgbhist' ||
                method === 'normhist'
            ) {
                drawHistogram(
                    original,
                    method === 'rgbhist' ? 'rgbhist' : 'grayhist'
                );

                info = method === 'normhist'
                    ? 'Histogram normalisasi menampilkan proporsi jumlah piksel pada setiap tingkat intensitas.'
                    : 'Histogram dihitung dari citra asli. Grafik ditampilkan pada panel histogram.';

                if (method === 'normhist') {
                    const c = $('#histCanvas');
                    const ctx = c.getContext('2d');

                    ctx.fillStyle = '#718096';
                    ctx.font = '12px Arial';

                    ctx.fillText(
                        'Normalisasi: frekuensi setiap bin dibagi total piksel (bentuk kurva tetap sama).',
                        45,
                        30
                    );
                }

            } else if (method === 'stretch') {
                let z = histogramStretch(original);

                out = z.out;
                info = z.info;

            } else {
                let second = await getSecond('#referenceImage');

                let h1 = new Array(256).fill(0);
                let h2 = new Array(256).fill(0);

                let n = original.width * original.height;

                for (let i = 0; i < original.data.length; i += 4) {
                    h1[Math.round(gray(
                        original.data[i],
                        original.data[i + 1],
                        original.data[i + 2]
                    ))]++;

                    h2[Math.round(gray(
                        second.data[i],
                        second.data[i + 1],
                        second.data[i + 2]
                    ))]++;
                }

                let c1 = [];
                let c2 = [];

                let a = 0;
                let b = 0;

                for (let j = 0; j < 256; j++) {
                    a += h1[j] / n;
                    b += h2[j] / n;

                    c1[j] = a;
                    c2[j] = b;
                }

                let map = c1.map(v => {
                    let j = 0;

                    while (j < 255 && c2[j] < v) {
                        j++;
                    }

                    return j;
                });

                for (let i = 0; i < out.data.length; i += 4) {
                    let v = map[Math.round(gray(
                        out.data[i],
                        out.data[i + 1],
                        out.data[i + 2]
                    ))];

                    out.data[i] = out.data[i + 1] = out.data[i + 2] = v;
                }

                info = 'Histogram matching memetakan distribusi kumulatif citra sumber agar mendekati distribusi citra referensi.';
            }

        // TRANSFORMASI GEOMETRI
        } else if (page === 'geometry') {
            const w = original.width;
            const h = original.height;
            const methodG = method;

            let temp = document.createElement('canvas');
            let ctx = temp.getContext('2d');

            temp.width = w;
            temp.height = h;

            ctx.save();

            if (methodG === 'translate') {
                let x = Number($('#xval').value) || 0;
                let y = Number($('#yval').value) || 0;

                ctx.drawImage(sourceCanvas, x, y);

                info = `Translasi menggeser citra sebesar x=${x}px dan y=${y}px.`;
            }

            if (methodG === 'rotate') {
                let a = (Number($('#angle').value) || 0) * Math.PI / 180;

                ctx.translate(w / 2, h / 2);
                ctx.rotate(a);
                ctx.drawImage(sourceCanvas, -w / 2, -h / 2);

                info = `Rotasi sebesar ${$('#angle').value} derajat terhadap titik pusat citra.`;
            }

            if (methodG === 'scale') {
                let sx = Math.max(0.1, Number($('#xval').value) || 1);
                let sy = Math.max(0.1, Number($('#yval').value) || 1);

                ctx.translate(w / 2, h / 2);
                ctx.scale(sx, sy);
                ctx.drawImage(sourceCanvas, -w / 2, -h / 2);

                info = `Scaling menggunakan faktor skala X=${sx} dan Y=${sy}.`;
            }

            if (methodG === 'flipH' || methodG === 'flipV') {
                ctx.translate(
                    methodG === 'flipH' ? w : 0,
                    methodG === 'flipV' ? h : 0
                );

                ctx.scale(
                    methodG === 'flipH' ? -1 : 1,
                    methodG === 'flipV' ? -1 : 1
                );

                ctx.drawImage(sourceCanvas, 0, 0);

                info = methodG === 'flipH'
                    ? 'Flipping horizontal mencerminkan citra terhadap sumbu vertikal.'
                    : 'Flipping vertikal mencerminkan citra terhadap sumbu horizontal.';
            }

            ctx.restore();

            out = ctx.getImageData(0, 0, w, h);

        // DETEKSI TEPI
        } else if (page === 'edge') {
            let kx;
            let ky;

            if (method === 'sobel') {
                kx = [
                    [-1, 0, 1],
                    [-2, 0, 2],
                    [-1, 0, 1]
                ];

                ky = [
                    [-1, -2, -1],
                    [0, 0, 0],
                    [1, 2, 1]
                ];

            } else {
                kx = [
                    [-1, 0, 1],
                    [-1, 0, 1],
                    [-1, 0, 1]
                ];

                ky = [
                    [-1, -1, -1],
                    [0, 0, 0],
                    [1, 1, 1]
                ];
            }

            let { mag, max } = convolution(original, kx, ky);
            let t = Number($('#edgeThreshold').value) || 0;

            for (let p = 0; p < mag.length; p++) {
                let v = t
                    ? (mag[p] >= t ? 255 : 0)
                    : clamp(max ? mag[p] * 255 / max : 0);

                let i = p * 4;

                out.data[i] = out.data[i + 1] = out.data[i + 2] = v;
                out.data[i + 3] = 255;
            }

            info = `Operator ${method.toUpperCase()} menghitung gradien horizontal dan vertikal. Magnitudo tepi G = √(Gx² + Gy²). Nilai gradien maksimum sebelum normalisasi: ${max.toFixed(1)}.`;

        // KOMPRESI CITRA
        } else if (page === 'compression') {

            if (method === 'jpeg') {

                // Mengambil nilai kualitas JPEG
                const q = Math.max(
                    0.1,
                    Math.min(1, Number($('#quality').value) || 0.7)
                );

                // Membuat canvas sementara
                const jpegCanvas = document.createElement('canvas');

                jpegCanvas.width = sourceCanvas.width;
                jpegCanvas.height = sourceCanvas.height;

                const jpegCtx = jpegCanvas.getContext('2d');

                // Menggambar gambar asli ke canvas sementara
                jpegCtx.drawImage(sourceCanvas, 0, 0);

                // Mengubah gambar menjadi format JPEG
                const blob = await new Promise(resolve => {
                    jpegCanvas.toBlob(resolve, 'image/jpeg', q);
                });

                if (!blob) {
                    throw new Error('Browser gagal membuat file JPEG. Coba gunakan browser lain.');
                }

                // Membuat URL sementara dari hasil JPEG
                const tempURL = URL.createObjectURL(blob);
                const im = new Image();

                try {
                    await new Promise((resolve, reject) => {
                        im.onload = resolve;
                        im.onerror = reject;
                        im.src = tempURL;
                    });

                    // Menampilkan gambar hasil kompresi
                    rctx.clearRect(
                        0,
                        0,
                        resultCanvas.width,
                        resultCanvas.height
                    );

                    rctx.drawImage(
                        im,
                        0,
                        0,
                        resultCanvas.width,
                        resultCanvas.height
                    );

                } finally {
                    URL.revokeObjectURL(tempURL);
                }

                resultCanvas.style.display = 'block';
                $('#resultPlaceholder').style.display = 'none';

                resultReady = true;

                // Menyimpan blob agar dapat diunduh sebagai JPEG
                resultBlob = blob;

                $('#downloadBtn').disabled = false;

                // Menghitung ukuran data
                const raw = original.data.length;
                const ratio = (1 - blob.size / raw) * 100;

                info = `JPEG quality ${q}. Ukuran data RGBA mentah sekitar ${raw.toLocaleString()} byte, hasil JPEG ${blob.size.toLocaleString()} byte (perbandingan perkiraan ${ratio.toFixed(1)}%). JPEG bersifat lossy.`;

                $('#resultInfo').textContent = info;

                return;

            } else {
                let bytes = original.data;
                let encoded = 0;
                let runs = 0;

                for (let i = 0; i < bytes.length;) {
                    let val = bytes[i];
                    let count = 1;

                    while (
                        i + count < bytes.length &&
                        bytes[i + count] === val &&
                        count < 255
                    ) {
                        count++;
                    }

                    encoded += 2;
                    runs++;
                    i += count;
                }

                info = `Simulasi RLE pada urutan byte RGBA: ${bytes.length.toLocaleString()} byte input menjadi perkiraan ${encoded.toLocaleString()} byte pasangan (nilai, panjang). Rasio ukuran ${(encoded / bytes.length * 100).toFixed(1)}%. Hasil bergantung pada pola data; implementasi ini mengukur RLE, bukan membuat file gambar standar.`;
            }
        }

        if (
            !(page === 'histogram' &&
            (method === 'grayhist' || method === 'rgbhist' || method === 'normhist'))
        ) {
            put(out);
        }

        $('#resultInfo').textContent = info;

    } catch (err) {
        alert(err.message || 'Terjadi kesalahan saat memproses gambar.');
    }
}


// ==============================
// TOMBOL PROSES, RESET, DOWNLOAD
// ==============================

$('#processBtn').addEventListener('click', processImage);

$('#resetBtn').addEventListener('click', () => {
    if (!original) return;

    resultBlob = null;

    rctx.clearRect(
        0,
        0,
        resultCanvas.width,
        resultCanvas.height
    );

    resultCanvas.style.display = 'none';
    $('#resultPlaceholder').style.display = 'block';

    $('#resultInfo').textContent =
        'Hasil direset. Gambar asli tetap tersedia.';

    resultReady = false;
    $('#downloadBtn').disabled = true;
});

$('#downloadBtn').addEventListener('click', () => {
    if (!resultReady) return;

    const a = document.createElement('a');

    if (resultBlob) {
        const url = URL.createObjectURL(resultBlob);

        a.download = 'pixellab-hasil.jpg';
        a.href = url;
        a.click();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

    } else {
        a.download = 'pixellab-hasil.png';
        a.href = resultCanvas.toDataURL('image/png');
        a.click();
    }
});


// Membuka halaman dashboard saat website dijalankan
showPage('dashboard');