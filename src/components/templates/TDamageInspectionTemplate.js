import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import QRCode from 'qrcode';
import styled from 'styled-components';

import { checkSubscriber } from '../../store/slices/inspectionSlice';
import { openModal, setSystemLoading } from '../../store/slices/commonSlice';
import { getUrlParams, checkMobileDevice } from '../../lib/utils';

const TDamageInspectionContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  padding: 20px;
  background-color: #f8f9fa;
`;

const Header = styled.div`
  text-align: center;
  padding: 20px 0;
  border-bottom: 2px solid #007bff;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  font-size: 24px;
  color: #333;
  margin-bottom: 10px;
`;

const Subtitle = styled.h2`
  font-size: 18px;
  color: #666;
  font-weight: normal;
`;

const GuideContainer = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const GuideItem = styled.div`
  display: flex;
  align-items: flex-start;
  margin-bottom: 15px;
  font-size: 14px;
  line-height: 1.5;

  .number {
    background-color: #007bff;
    color: white;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    font-size: 12px;
    font-weight: bold;
    flex-shrink: 0;
  }

  .text {
    flex: 1;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin: 30px 0;
`;

const ActionButton = styled.button`
  background-color: #007bff;
  color: white;
  border: none;
  padding: 15px 20px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #0056b3;
  }

  &:disabled {
    background-color: #6c757d;
    cursor: not-allowed;
  }
`;

const QRContainer = styled.div`
  text-align: center;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-top: 20px;

  img {
    max-width: 200px;
    width: 100%;
  }
`;

const Notice = styled.div`
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 6px;
  padding: 15px;
  margin: 20px 0;
  font-size: 13px;
  line-height: 1.4;
  color: #856404;
  text-align: center;
`;

const TDamageInspectionTemplate = () => {
    const location = useLocation();
    const dispatch = useDispatch();

    const [qrBlob, setQrBlob] = useState(null);
    const { tSubscriberInfo, loading } = useSelector(state => state.inspection);

    useEffect(() => {
        const params = getUrlParams(location.search);
        const nonce = params.nonce;

        if (nonce) {
            // 개발 모드: nonce에 'carrot'이 포함되면 백엔드 없이 테스트 가능
            if (nonce.includes('carrot')) {
                generateTestQR(nonce);
            } else {
                checkSubscriberInfo(nonce);
            }
        }
    }, [location.search, dispatch]);

    const generateTestQR = async (nonce) => {
        dispatch(setSystemLoading(true));

        try {
            // 테스트용 QR 코드 생성
            const qrUrl = `${window.location.origin}/mobile/partner/tcrack?nonce=${nonce}`;
            const qrDataUrl = await QRCode.toDataURL(qrUrl, {
                errorCorrectionLevel: 'H',
                type: 'image/jpeg',
                quality: 0.3,
                margin: 1,
            });

            setQrBlob(qrDataUrl);

            // 테스트용 가입자 정보 설정
            dispatch({
                type: 'inspection/checkSubscriber/fulfilled',
                payload: {
                    tSubscriberInfo: {
                        nonce: nonce,
                        custNm: '테스트 고객',
                        eqpMdlNm: 'Galaxy S21',
                        imeiNum: '123456789012345'
                    },
                    enableRecording: true
                }
            });
        } catch (error) {
            console.error('QR 생성 실패:', error);
        } finally {
            dispatch(setSystemLoading(false));
        }
    };

    const checkSubscriberInfo = async (nonce) => {
        dispatch(setSystemLoading(true));

        try {
            await dispatch(checkSubscriber(nonce)).unwrap();

            // QR 코드 생성
            const qrUrl = `${window.location.origin}/mobile/partner/tcrack?nonce=${nonce}`;
            const qrDataUrl = await QRCode.toDataURL(qrUrl, {
                errorCorrectionLevel: 'H',
                type: 'image/jpeg',
                quality: 0.3,
                margin: 1,
            });

            setQrBlob(qrDataUrl);
        } catch (error) {
            const errorMessage = error?.message || error?.toString() || '서버 연결에 실패했습니다. 백엔드 서버가 실행 중인지 확인해주세요.';
            dispatch(openModal({
                msg: errorMessage,
                confirm: () => {
                    window.location.href = 'https://tsmartsafe.com';
                },
                fullSizeButton: true
            }));
        } finally {
            dispatch(setSystemLoading(false));
        }
    };

    const copyUrl = () => {
        if (!document.queryCommandSupported('copy')) {
            dispatch(openModal({
                msg: '복사하기가 지원되지 않는 브라우저입니다.'
            }));
            return;
        }

        if (!tSubscriberInfo.nonce) return;

        const url = `${window.location.origin}/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;

        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.style.position = 'fixed';
        textarea.style.top = '0';
        textarea.style.left = '0';
        textarea.style.display = 'fixed';

        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);

        dispatch(openModal({
            msg: `
        <div>
          <span>클립보드에 복사되었습니다.</span><br /><br />
          <div style="text-align: left">
            <span>안정적인 동영상 촬영을 위해서 촬영 전에 꼭 확인해 주세요!</span><br /><br />
          </div>
          <div style="text-align: left">
            <span>1. 복사할 URL을 크롬(안드로이드) 또는 사파리(아이폰)에서 실행해 주세요.</span><br />
            <span>2. 내 휴대폰 글꼴을 '기본'으로 설정해주세요.</span>
          </div>
        </div>
      `,
            fullSizeButton: true
        }));
    };

    const sendSms = () => {
        if (!tSubscriberInfo.nonce) return;

        const url = `${window.location.origin}/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
        const device = checkMobileDevice();
        const smsUrl = `sms:${device === 'Android' ? '?' : '&'}body=${encodeURIComponent(url)}`;

        window.location.href = smsUrl;
    };

    const guideItems = [
        '아래의 동영상 촬영주소 복사하기 버튼 클릭',
        '복사한 동영상 촬영 주소를 타인의 휴대폰으로 전송하기',
        '전송받은 동영상 촬영주소를 클릭한 후, 타인의 휴대폰으로 가입자의 휴대폰 액정화면을 촬영하여 첨부'
    ];

    return (
        <TDamageInspectionContainer>
            <Header>
                <Title>휴대폰 동영상 촬영</Title>
                <Subtitle>절차 안내</Subtitle>
            </Header>

            <GuideContainer>
                {guideItems.map((text, index) => (
                    <GuideItem key={index}>
                        <div className="number">{index + 1}</div>
                        <div className="text">{text}</div>
                    </GuideItem>
                ))}
                <div style={{ marginTop: '15px', fontSize: '13px', color: '#666' }}>
                    &#8251; 폴드 휴대폰인 경우, 홈 전체 화면이 보이도록 접힌 부분을 펼쳐서 촬영해 주세요.
                </div>
            </GuideContainer>

            <ButtonContainer>
                <ActionButton
                    onClick={copyUrl}
                    disabled={!tSubscriberInfo.nonce || loading}
                >
                    동영상 촬영주소 복사하기
                </ActionButton>

                <ActionButton
                    onClick={sendSms}
                    disabled={!tSubscriberInfo.nonce || loading}
                >
                    동영상 URL 발송하기
                </ActionButton>
            </ButtonContainer>

            <Notice>
                * 원활한 진행을 위해서 안드로이드는 크롬 브라우저에서 아이폰은 사파리 브라우저에서 실행해 주세요<br />
                ( 진행 문의 02-1600-0682 )
            </Notice>

            {qrBlob && (
                <QRContainer>
                    <h3 style={{ marginBottom: '15px', color: '#333' }}>QR 코드로 접속</h3>
                    <img src={qrBlob} alt="QR Code" />
                </QRContainer>
            )}
        </TDamageInspectionContainer>
    );
};

export default TDamageInspectionTemplate;
