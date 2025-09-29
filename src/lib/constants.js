export const INSPECTION_PAGE_NAME = {
    INTRO: 'INTRO',
    RECORDING: 'RECORDING',
    ANALYTICS: 'ANALYTICS',
    FINISH: 'FINISH'
};

export const INSPECTION_STATE = {
    PASS: 'PASS',
    FAIL: 'FAIL',
    RETRY: 'RETRY',
    DEFER: 'DEFER'
};

export const SMS_CODE_MAP = {
    'NC': INSPECTION_STATE.PASS,
    'FC': INSPECTION_STATE.FAIL,
    'BC': INSPECTION_STATE.FAIL,
    'NP': INSPECTION_STATE.FAIL,
    'TO': INSPECTION_STATE.FAIL
};

export const RECORDING_TYPE = {
    FILE: 'FILE',
    STREAMING: 'STREAMING'
};

export const HTTP_STATUS_CODE = {
    OK: 200,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
};

export const SKP_ERROR_MESSAGE = {
    '01': '시스템 오류가 발생했습니다.',
    '02': '가입자 정보를 찾을 수 없습니다.',
    '03': '이미 처리된 요청입니다.',
    '04': '유효하지 않은 요청입니다.',
    '05': '권한이 없습니다.',
    '99': '알 수 없는 오류가 발생했습니다.'
};

export const INSPECTION_DEFER_MODELS = [
    'SM-F711N', 'SM-F721N', 'SM-F731N', 'SM-F741N',
    'SM-F916N', 'SM-F926N', 'SM-F936N',
    'SM-F700N', 'SM-F707N', 'SM-F900F', 'SM-F907N'
];

export const EDMS_INSPECTION_PARAM = {
    bsnsFileGpKey: '',
    dcuCsfcd: 'FI0201008G',
    fileTrnmTpcd: '03',
    chnFlgCd: 'CM',
    stfno: '7900002',
    orgCd: '1000012'
};

export const EXPIRED_ERROR = '유효하지 않은 요청이거나 만료된 요청입니다.';

export const RECORDING_ERROR_MESSAGE = '카메라에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.';

export const TARGET_ERROR = '지원하지 않는 환경입니다. 모바일 브라우저에서 접속해주세요.';

export const PLATFORM = {
    MOBILE: 'MOBILE',
    DESKTOP: 'DESKTOP'
};
