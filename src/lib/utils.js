import AES from 'aes-js';

// 암호화 키 (실제 환경에서는 환경변수로 관리)
const ENCRYPT_KEY = 'abcdefghijklmnopqrstuvxyz0123456'; // 32byte
const IV = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36];

// AES 암호화
export const e = (text) => {
    try {
        // 패딩 처리
        const textBytes = AES.utils.utf8.toBytes(text);
        const mod = textBytes.length % 16;
        let paddedText = text;

        if (mod !== 0) {
            paddedText += ''.padStart(16 - mod);
        }

        const paddedTextBytes = AES.utils.utf8.toBytes(paddedText);
        const aesCbc = new AES.ModeOfOperation.cbc(AES.utils.utf8.toBytes(ENCRYPT_KEY), IV);
        const encryptedBytes = aesCbc.encrypt(paddedTextBytes);

        return AES.utils.hex.fromBytes(encryptedBytes);
    } catch (error) {
        console.error('Encryption error:', error);
        return text;
    }
};

// AES 복호화
export const d = (encryptedHex) => {
    try {
        const encryptedBytes = AES.utils.hex.toBytes(encryptedHex);
        const aesCbc = new AES.ModeOfOperation.cbc(AES.utils.utf8.toBytes(ENCRYPT_KEY), IV);
        const decryptedBytes = aesCbc.decrypt(encryptedBytes);

        return AES.utils.utf8.fromBytes(decryptedBytes).trim();
    } catch (error) {
        console.error('Decryption error:', error);
        return encryptedHex;
    }
};

// 모바일 디바이스 체크
export const checkMobileDevice = () => {
    const userAgent = navigator.userAgent;

    if (/android/i.test(userAgent)) {
        return 'Android';
    }

    if (/iPad|iPhone|iPod/.test(userAgent)) {
        return 'iOS';
    }

    return 'Desktop';
};

// 브라우저 체크
export const checkBrowser = () => {
    const userAgent = navigator.userAgent;

    if (userAgent.indexOf('Chrome') > -1) {
        return 'Chrome';
    } else if (userAgent.indexOf('Safari') > -1) {
        return 'Safari';
    } else if (userAgent.indexOf('Firefox') > -1) {
        return 'Firefox';
    } else if (userAgent.indexOf('Edge') > -1) {
        return 'Edge';
    }

    return 'Unknown';
};

// URL 파라미터 파싱
export const getUrlParams = (url = window.location.search) => {
    const params = new URLSearchParams(url);
    const result = {};

    for (let [key, value] of params) {
        result[key] = value;
    }

    return result;
};

// 날짜 포맷팅
export const formatDate = (date, format = 'YYYY-MM-DD') => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    switch (format) {
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`;
        case 'yyyyMMdd':
            return `${year}${month}${day}`;
        default:
            return `${year}-${month}-${day}`;
    }
};

// 파일 크기 포맷팅
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 디바운스
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// 스로틀
export const throttle = (func, limit) => {
    let inThrottle;
    return function () {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};
