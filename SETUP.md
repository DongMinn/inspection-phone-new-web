# 🚀 휴대폰 검수 시스템 실행 가이드

## 📋 사전 준비사항

### 1. 필수 소프트웨어 설치
```bash
# Node.js 18+ 설치 확인
node --version  # v18.0.0 이상

# npm 확인
npm --version   # 8.0.0 이상
```

### 2. 백엔드 서버 실행 (필수!)
**⚠️ 중요: 웹앱이 작동하려면 백엔드 API 서버가 먼저 실행되어야 합니다!**

```bash
# 백엔드 프로젝트로 이동
cd ../inspection-phone-api

# Spring Boot 서버 실행 (8080 포트)
./gradlew bootRun
# 또는
gradle bootRun
```

### 3. AI 서비스 실행 (필수!)
```bash
# AI 프로젝트로 이동  
cd ../inspection-phone-ai

# Python 가상환경 활성화
pyenv activate phone-inspection

# FastAPI 서버 실행 (8080 포트)
APP_ENVIRONMENT=local uvicorn main:app --reload --port 8080
```

## 🖥️ 프론트엔드 실행

### 1. 프로젝트 이동
```bash
cd /Users/dongminyoon/Desktop/dev/inspection-phone/inspection-web
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 개발 서버 실행
```bash
npm start
```

**실행 결과:**
```
Compiled successfully!

You can now view inspection-web in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.100:3000

Note that the development build is not optimized.
To create a production build, use npm run build.
```

## 🌐 접속 방법

### 🏠 메인 페이지
```
http://localhost:3000
```

### 👨‍💼 직원용 페이지 (URL 생성)
```
http://localhost:3000/mobile/partner/tdamageinspection?nonce=carrot-12345
```
- **기능**: QR코드 생성, URL 복사, SMS 발송
- **nonce**: 임의의 값 (carrot이 포함되면 테스트 모드)

### 👤 고객용 페이지 (실제 촬영)
```
http://localhost:3000/mobile/partner/tcrack?nonce=carrot-12345
```
- **기능**: 실제 휴대폰 검수 진행
- **nonce**: 직원용 페이지에서 생성된 값 사용

## 📱 모바일 테스트

### 1. 네트워크 IP 확인
```bash
# 내 컴퓨터 IP 주소 확인
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### 2. 모바일에서 접속
```
# 예시: 내 IP가 192.168.1.100인 경우
http://192.168.1.100:3000/mobile/partner/tcrack?nonce=carrot-12345
```

### 3. HTTPS 설정 (WebRTC 필수!)
```bash
# HTTPS로 실행 (카메라 접근을 위해 필요)
HTTPS=true npm start
```
**접속:** `https://localhost:3000`

## 🔧 전체 시스템 실행 순서

### 1단계: 백엔드 실행
```bash
# Terminal 1: Spring Boot API
cd inspection-phone-api
./gradlew bootRun
```

### 2단계: AI 서비스 실행  
```bash
# Terminal 2: FastAPI AI
cd inspection-phone-ai
pyenv activate phone-inspection
APP_ENVIRONMENT=local uvicorn main:app --reload --port 8080
```

### 3단계: 프론트엔드 실행
```bash
# Terminal 3: React App
cd inspection-web
npm start
```

### 4단계: 접속 테스트
1. **직원용**: `http://localhost:3000/mobile/partner/tdamageinspection?nonce=carrot-test`
2. **고객용**: `http://localhost:3000/mobile/partner/tcrack?nonce=carrot-test`

## 🐛 문제 해결

### 포트 충돌 오류
```bash
# 포트 사용 중인 프로세스 확인
lsof -i :3000
lsof -i :8080

# 프로세스 종료
kill -9 [PID]
```

### 카메라 접근 오류
- **해결책**: HTTPS로 실행 필요
```bash
HTTPS=true npm start
```

### API 연결 오류
- **확인사항**: 백엔드 서버(8080) 실행 상태 확인
- **해결책**: Spring Boot 서버 재시작

### 의존성 설치 오류
```bash
# 캐시 정리 후 재설치
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📊 개발 모드 vs 운영 모드

### 개발 모드 (권장)
```bash
npm start
# - 핫 리로드 지원
# - 개발자 도구 활성화
# - 상세한 에러 메시지
```

### 빌드 모드
```bash
npm run build
npm install -g serve
serve -s build -l 3000
# - 최적화된 번들
# - 운영 환경과 동일
```

## 🔍 로그 확인

### 브라우저 개발자 도구
- **F12** 또는 **우클릭 > 검사**
- **Console** 탭에서 에러 확인

### 백엔드 로그
```bash
# Spring Boot 로그 확인
tail -f logs/application.log
```

### AI 서비스 로그
```bash
# FastAPI 로그 확인  
tail -f logs/inspection.log
```

## 📞 지원

### 개발 환경 문제
- **포트**: 3000 (React), 8080 (Spring Boot, FastAPI)
- **브라우저**: Chrome, Safari 권장
- **OS**: macOS, Windows, Linux 지원

### 기능 테스트
1. **URL 생성**: tdamageinspection 페이지
2. **QR 코드**: 모바일에서 스캔 테스트  
3. **카메라**: HTTPS 환경에서 테스트
4. **AI 검수**: 실제 영상 업로드 테스트

**🎉 모든 서비스가 정상 실행되면 완전한 휴대폰 검수 시스템을 사용할 수 있습니다!**
