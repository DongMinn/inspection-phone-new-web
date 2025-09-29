import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';

import { openModal } from '../../store/slices/commonSlice';

const FinishContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  color: white;
  text-align: center;
`;

const SuccessIcon = styled.div`
  width: 80px;
  height: 80px;
  border: 4px solid white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  margin-bottom: 30px;
  animation: scaleIn 0.5s ease-out;

  @keyframes scaleIn {
    0% { transform: scale(0); }
    100% { transform: scale(1); }
  }

  &::after {
    content: '✓';
  }
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 20px;
`;

const Description = styled.p`
  font-size: 16px;
  line-height: 1.5;
  opacity: 0.9;
  max-width: 400px;
  margin-bottom: 30px;
`;

const ResultInfo = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  max-width: 400px;
  width: 100%;
`;

const ResultItem = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;

  &:last-child {
    margin-bottom: 0;
  }

  .label {
    opacity: 0.8;
  }

  .value {
    font-weight: bold;
  }
`;

const ActionButton = styled.button`
  background-color: white;
  color: #28a745;
  border: none;
  padding: 15px 30px;
  font-size: 16px;
  font-weight: bold;
  border-radius: 25px;
  cursor: pointer;
  margin: 0 10px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }
`;

const TCrackFinishTemplate = ({ setPageName }) => {
    const dispatch = useDispatch();
    const { tSubscriberInfo, resultSnapshot } = useSelector(state => state.inspection);

    useEffect(() => {
        // 결과가 없으면 에러 처리
        if (Object.keys(resultSnapshot).length === 0) {
            dispatch(openModal({
                msg: '검수 결과를 불러올 수 없습니다.',
                confirm: () => {
                    window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
                }
            }));
        }
    }, [resultSnapshot, tSubscriberInfo.nonce, dispatch]);

    const getResultMessage = () => {
        if (!resultSnapshot.code) return '검수 완료';

        switch (resultSnapshot.code) {
            case 'NC':
                return '정상 (손상 없음)';
            case 'FC':
                return '전면 화면 손상 발견';
            case 'BC':
                return '후면 손상 발견';
            case 'NP':
                return '휴대폰 미검출';
            case 'TO':
                return '검수 시간 초과';
            default:
                return '검수 완료';
        }
    };

    const getResultColor = () => {
        if (!resultSnapshot.code) return '#28a745';

        switch (resultSnapshot.code) {
            case 'NC':
                return '#28a745'; // 녹색
            case 'FC':
            case 'BC':
                return '#dc3545'; // 빨간색
            case 'NP':
            case 'TO':
                return '#ffc107'; // 노란색
            default:
                return '#28a745';
        }
    };

    const handleRetry = () => {
        window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
    };

    const handleClose = () => {
        window.location.href = 'https://tsmartsafe.com';
    };

    return (
        <FinishContainer style={{ background: `linear-gradient(135deg, ${getResultColor()} 0%, ${getResultColor()}aa 100%)` }}>
            <SuccessIcon />

            <Title>검수 완료</Title>

            <Description>
                휴대폰 검수가 완료되었습니다.
                <br />
                아래 결과를 확인해주세요.
            </Description>

            {tSubscriberInfo && (
                <ResultInfo>
                    <ResultItem>
                        <span className="label">고객명:</span>
                        <span className="value">{tSubscriberInfo.custNm}</span>
                    </ResultItem>
                    <ResultItem>
                        <span className="label">모델명:</span>
                        <span className="value">{tSubscriberInfo.eqpMdlNm}</span>
                    </ResultItem>
                    <ResultItem>
                        <span className="label">IMEI:</span>
                        <span className="value">{tSubscriberInfo.imeiNum}</span>
                    </ResultItem>
                    <ResultItem>
                        <span className="label">검수 결과:</span>
                        <span className="value">{getResultMessage()}</span>
                    </ResultItem>
                </ResultInfo>
            )}

            <div>
                <ActionButton onClick={handleRetry}>
                    동영상 재업로드
                </ActionButton>
                <ActionButton onClick={handleClose}>
                    완료
                </ActionButton>
            </div>
        </FinishContainer>
    );
};

export default TCrackFinishTemplate;
