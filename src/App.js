import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUserAgent } from './store/slices/commonSlice';

// Pages
import TCrackPage from './pages/TCrackPage';
import TDamageInspectionPage from './pages/TDamageInspectionPage';
import HomePage from './pages/HomePage';

// Components
import SystemModal from './components/common/SystemModal';
import Loading from './components/common/Loading';

// Utils
import { checkMobileDevice } from './lib/utils';

function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        // 사용자 에이전트 설정
        dispatch(setUserAgent(navigator.userAgent));

        // 앱 초기화
        initializeApp();
    }, [dispatch]);

    const initializeApp = () => {
        // 더블 터치 방지
        let lastTouchEnd = 0;
        document.addEventListener('touchend', function (event) {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, false);

        // iOS 확대/축소 방지
        document.addEventListener('gesturestart', function (e) {
            e.preventDefault();
        });

        // IE 체크 및 경고
        const isIE = /MSIE|Trident/.test(navigator.userAgent);
        if (isIE) {
            alert('Internet Explorer는 지원하지 않습니다. Chrome, Safari, Firefox 등의 브라우저를 사용해주세요.');
        }
    };

    return (
        <div className="App">
            <Routes>
                {/* 홈 페이지 */}
                <Route path="/" element={<HomePage />} />

                {/* 모바일 페이지들 */}
                <Route path="/mobile/partner/tcrack" element={<TCrackPage />} />
                <Route path="/mobile/partner/tdamageinspection" element={<TDamageInspectionPage />} />

                {/* 데스크톱 페이지들 (모바일과 동일한 컴포넌트 사용) */}
                <Route path="/desktop/partner/tcrack" element={<TCrackPage />} />
                <Route path="/desktop/partner/tdamageinspection" element={<TDamageInspectionPage />} />

                {/* 기본 리다이렉트 */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* 전역 컴포넌트들 */}
            <SystemModal />
            <Loading />
        </div>
    );
}

export default App;
