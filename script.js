let qrCode = new QRCodeStyling({
    width: 300,
    height: 300,
    data: "",
    image: "",
    dotsOptions: { color: "#000000", type: "rounded" },
    cornersSquareOptions: { type: "square" },
    backgroundOptions: { color: "#ffffff" },
    imageOptions: { crossOrigin: "anonymous", margin: 5 }
});

const urlInput = document.getElementById('urlInput');
const gradientColor1 = document.getElementById('gradientColor1');
const gradientColor2 = document.getElementById('gradientColor2');
const gradientType = document.getElementById('gradientType');
const eyeShape = document.getElementById('eyeShape');
const sizeInput = document.getElementById('size');
const sizeValue = document.getElementById('sizeValue');
const logoInput = document.getElementById('logo');
const historyDiv = document.getElementById('history');

let urlHistory = JSON.parse(localStorage.getItem('urlHistory')) || [];

function isValidUrl(string) {
    try { new URL(string); return true; } catch (_) { return false; }
}

function renderHistory() {
    historyDiv.innerHTML = "";
    urlHistory.forEach(url => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = url.length > 40 ? url.slice(0, 37) + '...' : url;
        div.title = url;
        div.onclick = () => { urlInput.value = url; generateQR(); };
        historyDiv.appendChild(div);
    });
}

function saveHistory(url) {
    if (!urlHistory.includes(url)) {
        urlHistory.unshift(url);
        if (urlHistory.length > 10) urlHistory.pop();
        localStorage.setItem('urlHistory', JSON.stringify(urlHistory));
        renderHistory();
    }
}

function generateQR() {
    const url = urlInput.value.trim();
    if (!url) return alert("Vui lòng nhập URL!");
    if (!isValidUrl(url)) return alert("URL không hợp lệ!");

    const size = parseInt(sizeInput.value);
    const gradientChoice = gradientType.value;
    let dotsOptions = {};
    let backgroundColor = "#ffffff"; // Màu nền mặc định

    if (gradientChoice === "none") {
        dotsOptions = { color: gradientColor1.value, type: "rounded" };
        backgroundColor = gradientColor2.value; // Sử dụng gradientColor2 cho màu nền ở chế độ none
    } else {
        dotsOptions = {
            gradient: {
                type: gradientChoice,
                rotation: 0,
                colorStops: [
                    { offset: 0, color: gradientColor1.value },
                    { offset: 1, color: gradientColor2.value }
                ]
            },
            type: "rounded"
        };
        backgroundColor = "#ffffff"; // Giữ màu trắng cho linear và radial
    }

    qrCode.update({
        width: size,
        height: size,
        data: url,
        dotsOptions: dotsOptions,
        cornersSquareOptions: { type: eyeShape.value },
        backgroundOptions: { color: backgroundColor }
    });

    if (logoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            qrCode.update({ image: e.target.result });
            qrCode.append(document.getElementById('qr'));
        };
        reader.readAsDataURL(logoInput.files[0]);
    } else {
        qrCode.update({ image: "" });
        qrCode.append(document.getElementById('qr'));
    }

    saveHistory(url);
}

document.getElementById('generateBtn').addEventListener('click', generateQR);
urlInput.addEventListener('keypress', e => { if (e.key === "Enter") generateQR(); });
sizeInput.addEventListener('input', () => sizeValue.textContent = sizeInput.value + 'px');
document.getElementById('downloadPngBtn').addEventListener('click', () => qrCode.download({ extension: "png" }));

renderHistory();