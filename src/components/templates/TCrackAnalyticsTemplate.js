import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled, { keyframes } from 'styled-components';

import { crackInspectionForRecorder } from '../../store/slices/inspectionSlice';
import { openModal } from '../../store/slices/commonSlice';
import { INSPECTION_PAGE_NAME } from '../../lib/constants';

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

const AnalyticsContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  padding: 20px;
`;

const LoadingIcon = styled.div`
  width: 80px;
  height: 80px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite, ${pulse} 2s ease-in-out infinite;
  margin-bottom: 30px;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 15px;
`;

const Description = styled.p`
  font-size: 16px;
  line-height: 1.5;
  opacity: 0.9;
  max-width: 300px;
`;

const ProgressBar = styled.div`
  width: 200px;
  height: 6px;
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  margin: 20px 0;
  overflow: hidden;

  &::after {
    content: '';
    display: block;
    height: 100%;
    background-color: white;
    border-radius: 3px;
    animation: progress 3s ease-in-out infinite;
  }

  @keyframes progress {
    0% { width: 0%; }
    50% { width: 70%; }
    100% { width: 100%; }
  }
`;

const TCrackAnalyticsTemplate = ({ setPageName }) => {
    const dispatch = useDispatch();
    const { uploadFile, tSubscriberInfo, resultSnapshot, loading } = useSelector(state => state.inspection);

    useEffect(() => {
        if (Object.keys(resultSnapshot).length > 0) {
            // 이미 결과가 있으면 완료 페이지로
            window.location.href = `${window.location.pathname}?nonce=${tSubscriberInfo.nonce}`;
            return;
        }

        // 파일 업로드 방식으로 검수 진행
        if (uploadFile) {
            performInspection();
        }
    }, [uploadFile, resultSnapshot, tSubscriberInfo.nonce, dispatch]);

    const performInspection = async () => {
        try {
            const result = await dispatch(crackInspectionForRecorder()).unwrap();

            if (!result.isSuccess) {
                throw new Error(result.errMsg);
            }

            // 검수 완료 후 결과 페이지로 이동
            setPageName(INSPECTION_PAGE_NAME.FINISH);
        } catch (error) {
            console.error('Inspection error:', error);
            dispatch(openModal({
                msg: error,
                fullSizeButton: true,
                confirm: () => {
                    window.location.href = `${window.location.pathname}?nonce=${tSubscriberInfo.nonce}`;
                }
            }));
        }
    };

    return (
        <AnalyticsContainer>
            <LoadingIcon />

            <Title>AI 검수 진행 중</Title>

            <Description>
                업로드된 영상을 분석하고 있습니다.
                <br />
                잠시만 기다려주세요.
            </Description>

            <ProgressBar />

            <Description style={{ fontSize: '14px', marginTop: '20px' }}>
                * 분석에는 1-2분 정도 소요됩니다.
            </Description>
        </AnalyticsContainer>
    );
};

export default TCrackAnalyticsTemplate;
