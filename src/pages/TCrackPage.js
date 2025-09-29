import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';

// Components
import TCrackIntroTemplate from '../components/templates/TCrackIntroTemplate';
import TCrackRecordingTemplate from '../components/templates/TCrackRecordingTemplate';
import TCrackAnalyticsTemplate from '../components/templates/TCrackAnalyticsTemplate';
import TCrackFinishTemplate from '../components/templates/TCrackFinishTemplate';

// Constants
import { INSPECTION_PAGE_NAME } from '../lib/constants';

// Utils
import { getUrlParams } from '../lib/utils';

const TCrackPageContainer = styled.div`
  width: 100%;
  height: 100vh;
  position: relative;
  
  .layout-wrapper {
    width: 100%;
    height: 100%;
  }
`;

const TCrackPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [pageName, setPageName] = useState(INSPECTION_PAGE_NAME.INTRO);

    useEffect(() => {
        // URL 파라미터에서 페이지 정보 추출
        const params = getUrlParams(location.search);
        const page = params.page || '';
        setPageName(INSPECTION_PAGE_NAME[page.toUpperCase()] || INSPECTION_PAGE_NAME.INTRO);
    }, [location.search]);

    const setShallowRoute = (name) => {
        const url = `${location.pathname}?page=${name.toLowerCase()}`;
        setPageName(name);
        navigate(url, { replace: true });
    };

    const getComponent = () => {
        switch (pageName) {
            case INSPECTION_PAGE_NAME.INTRO:
                return <TCrackIntroTemplate setPageName={setShallowRoute} />;
            case INSPECTION_PAGE_NAME.RECORDING:
                return <TCrackRecordingTemplate setPageName={setShallowRoute} />;
            case INSPECTION_PAGE_NAME.ANALYTICS:
                return <TCrackAnalyticsTemplate setPageName={setShallowRoute} />;
            case INSPECTION_PAGE_NAME.FINISH:
                return <TCrackFinishTemplate setPageName={setShallowRoute} />;
            default:
                return <TCrackIntroTemplate setPageName={setShallowRoute} />;
        }
    };

    return (
        <TCrackPageContainer>
            <div className="layout-wrapper">
                {getComponent()}
            </div>
        </TCrackPageContainer>
    );
};

export default TCrackPage;
