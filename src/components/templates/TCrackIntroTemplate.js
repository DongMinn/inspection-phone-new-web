import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';

import { checkSubscriber } from '../../store/slices/inspectionSlice';
import { openModal, setSystemLoading } from '../../store/slices/commonSlice';
import { getUrlParams, checkMobileDevice } from '../../lib/utils';
import { INSPECTION_PAGE_NAME, TARGET_ERROR } from '../../lib/constants';

const TCrackIntroContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 20px;
  line-height: 1.3;
`;

const Description = styled.p`
  font-size: 16px;
  line-height: 1.5;
  margin-bottom: 40px;
  opacity: 0.9;
  max-width: 400px;
`;

const StartButton = styled.button`
  background-color: #fff;
  color: #667eea;
  border: none;
  padding: 15px 40px;
  font-size: 18px;
  font-weight: bold;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ErrorMessage = styled.div`
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  padding: 15px;
  margin-top: 20px;
  color: #ffcccb;
  font-size: 14px;
`;

const TCrackIntroTemplate = ({ setPageName }) => {
    const location = useLocation();
    const dispatch = useDispatch();

    const { enableRecording, loading, error, tSubscriberInfo } = useSelector(state => state.inspection);

    useEffect(() => {
        // 모바일 디바이스 체크
        const device = checkMobileDevice();
        if (device === 'Desktop') {
            dispatch(openModal({
                msg: TARGET_ERROR,
                confirm: () => {
                    window.location.href = 'https://tsmartsafe.com';
                },
                fullSizeButton: true
            }));
            return;
        }

        // URL에서 nonce 추출하여 가입자 정보 조회
        const params = getUrlParams(location.search);
        const nonce = params.nonce;

        if (nonce) {
            dispatch(setSystemLoading(true));
            dispatch(checkSubscriber(nonce))
                .unwrap()
                .then(() => {
                    dispatch(setSystemLoading(false));
                })
                .catch((error) => {
                    dispatch(setSystemLoading(false));
                    dispatch(openModal({
                        msg: error,
                        confirm: () => {
                            window.location.href = 'https://tsmartsafe.com';
                        },
                        fullSizeButton: true
                    }));
                });
        } else {
            dispatch(openModal({
                msg: '잘못된 접근입니다.',
                confirm: () => {
                    window.location.href = 'https://tsmartsafe.com';
                },
                fullSizeButton: true
            }));
        }
    }, [location.search, dispatch]);

    const handleStartInspection = () => {
        if (enableRecording) {
            setPageName(INSPECTION_PAGE_NAME.RECORDING);
        }
    };

    return (
        <TCrackIntroContainer>
            <Title>
                휴대폰 검수 시스템
                <br />
                시작하기
            </Title>

            <Description>
                휴대폰의 외관 손상을 검사합니다.
                <br />
                화면의 안내에 따라 촬영해주세요.
            </Description>

            {tSubscriberInfo?.custNm && (
                <Description>
                    고객명: {tSubscriberInfo.custNm}
                    <br />
                    모델명: {tSubscriberInfo.eqpMdlNm}
                </Description>
            )}

            <StartButton
                onClick={handleStartInspection}
                disabled={!enableRecording || loading}
            >
                {loading ? '확인 중...' : '검수 시작'}
            </StartButton>

            {error && (
                <ErrorMessage>
                    {error}
                </ErrorMessage>
            )}
        </TCrackIntroContainer>
    );
};

export default TCrackIntroTemplate;
