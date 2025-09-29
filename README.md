# 휴대폰 검수 시스템 (React + Redux)

기존 Next.js + MobX 프로젝트를 React + Redux + Styled Components로 완전히 재구현한 프로젝트입니다.

## 🚀 기술 스택

- **React 18** - 사용자 인터페이스
- **Redux Toolkit** - 상태 관리
- **React Router** - 라우팅
- **Styled Components** - CSS-in-JS 스타일링
- **Axios** - HTTP 클라이언트
- **WebRTC** - 실시간 영상 처리

## 📁 프로젝트 구조

```
src/
├── components/
│   ├── common/           # 공통 컴포넌트
│   │   ├── SystemModal.js
│   │   └── Loading.js
│   └── templates/        # 페이지 템플릿
│       ├── TCrackIntroTemplate.js
│       ├── TCrackRecordingTemplate.js
│       ├── TCrackAnalyticsTemplate.js
│       ├── TCrackFinishTemplate.js
│       └── TDamageInspectionTemplate.js
├── pages/               # 페이지 컴포넌트
│   ├── HomePage.js
│   ├── TCrackPage.js
│   └── TDamageInspectionPage.js
├── store/               # Redux 상태 관리
│   ├── store.js
│   └── slices/
│       ├── inspectionSlice.js
│       ├── webrtcSlice.js
│       └── commonSlice.js
├── services/            # API 서비스
│   ├── InspectionRepository.js
│   ├── MciRepository.js
│   └── EdmsRepository.js
├── models/              # 데이터 모델
│   ├── TSubscriberInfo.js
│   └── InspectionRecord.js
├── lib/                 # 유틸리티
│   ├── constants.js
│   └── utils.js
├── styles/              # 스타일
│   └── GlobalStyle.js
└── App.js              # 메인 앱 컴포넌트
```

## 🎯 주요 기능

### 👨‍💼 직원용 화면
- **URL**: `/mobile/partner/tdamageinspection`
- **기능**: 
  - 가입자 정보 조회
  - 검수용 URL 생성
  - QR코드 생성
  - SMS 발송

### 👤 고객용 화면
- **URL**: `/mobile/partner/tcrack`
- **기능**:
  - 4단계 검수 프로세스
    1. 소개 및 가입자 인증
    2. 5단계 영상 촬영 (전면/후면/설정/정보/시리얼번호)
    3. AI 분석 진행
    4. 결과 확인
  - WebRTC 기반 실시간 영상 촬영
  - AI 크랙 검출

## 🛠 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 개발 서버 실행
```bash
npm start
```
- 브라우저에서 http://localhost:3000 접속

### 3. 빌드
```bash
npm run build
```

## 📱 사용 방법

### 직원용 (URL 생성)
1. `/mobile/partner/tdamageinspection?nonce=xxx` 접속
2. 가입자 정보 확인
3. "동영상 촬영주소 복사하기" 클릭
4. 생성된 URL을 고객에게 전달 (복사 또는 SMS)

### 고객용 (실제 촬영)
1. 직원이 전달한 URL 접속
2. 촬영 전 확인사항 체크
3. 휴대폰 브랜드 선택
4. 5단계 영상 촬영 진행
   - 전면 화면 (검정색 액정)
   - 후면 화면
   - 설정 메뉴 진입
   - 휴대폰 정보 확인
   - 시리얼 번호 촬영
5. AI 분석 대기
6. 검수 결과 확인

## 🔄 API 연동

### Backend API 서버
- **개발**: `http://localhost:8080`
- **프록시 설정**: `package.json`의 `"proxy"` 필드

### 주요 API 엔드포인트
- `GET /dis/api/co/crack-inspection/sk/subscriber/{nonce}` - 가입자 정보 조회
- `POST /dis/api/co/crack-inspection/sk/crack-inspection` - 파일 업로드 검수
- `POST /dis/api/co/media/sk/{nonce}/crack-inspection` - WebRTC 검수
- `POST /dis/api/co/crack-inspection/sk/result` - 검수 결과 전송

## 🎨 스타일링

### Styled Components 사용
```javascript
import styled from 'styled-components';

const StyledButton = styled.button`
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  
  &:hover {
    background-color: #0056b3;
  }
`;
```

### 반응형 디자인
- 모바일 우선 설계
- 데스크톱 대응
- 미디어 쿼리 활용

## 🔧 Redux 상태 관리

### Store 구조
```javascript
{
  inspection: {
    tSubscriberInfo: {},
    uploadFile: null,
    currentPage: 'INTRO',
    enableRecording: false,
    // ...
  },
  webrtc: {
    stream: null,
    mediaRecorder: null,
    isRecording: false,
    // ...
  },
  common: {
    loading: false,
    modal: { isOpen: false },
    // ...
  }
}
```

### 사용 예시
```javascript
import { useSelector, useDispatch } from 'react-redux';
import { checkSubscriber } from '../store/slices/inspectionSlice';

const MyComponent = () => {
  const dispatch = useDispatch();
  const { tSubscriberInfo, loading } = useSelector(state => state.inspection);
  
  const handleCheck = async (nonce) => {
    await dispatch(checkSubscriber(nonce));
  };
  
  return <div>{tSubscriberInfo.custNm}</div>;
};
```

## 🚨 주의사항

### 보안
- AES 암호화/복호화 적용
- 환경변수로 민감 정보 관리
- HTTPS 필수 (WebRTC 요구사항)

### 브라우저 호환성
- **권장**: Chrome (Android), Safari (iOS)
- WebRTC 지원 브라우저 필요
- 카메라 권한 허용 필요

### 성능
- 영상 파일 크기 제한 (512MB)
- 촬영 시간 제한 (2분)
- 메모리 누수 방지 (스트림 정리)

## 🐛 트러블슈팅

### 카메라 접근 오류
- HTTPS 환경에서만 WebRTC 동작
- 브라우저 카메라 권한 확인
- 후면 카메라 사용 설정

### 파일 업로드 실패
- 네트워크 연결 확인
- 파일 크기 제한 확인
- 서버 응답 시간 확인

### 검수 결과 오류
- AI 서비스 연결 상태 확인
- 영상 품질 및 길이 확인
- 타임스탬프 데이터 확인

## 📞 문의

- **개발 문의**: 02-1600-0682
- **기술 지원**: 시스템 관리자

## 📝 변경사항

### v1.0.0
- Next.js + MobX → React + Redux 완전 재구현
- Styled Components 스타일링 적용
- React Router 라우팅 구현
- Redux Toolkit 상태 관리
- 모든 기능 동일하게 구현 완료
