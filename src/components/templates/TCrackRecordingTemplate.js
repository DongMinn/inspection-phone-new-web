import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';
import ysFixWebmDuration from 'fix-webm-duration';

import {
    findMediaStream,
    setMediaRecorder,
    setRecordingStartTime,
    setIsRecording,
    setVideoTimeStamp,
    clearStream,
    getRecorder,
    getEncoderType
} from '../../store/slices/webrtcSlice';

import { setUploadFile } from '../../store/slices/inspectionSlice';
import { openModal } from '../../store/slices/commonSlice';
import { INSPECTION_PAGE_NAME, RECORDING_ERROR_MESSAGE, TARGET_ERROR } from '../../lib/constants';

const RecordingContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100vh;
  background: black;
  overflow: hidden;
`;

const VideoElement = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ControlOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
`;

const TopControls = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
`;

const StepInfo = styled.div`
  background: rgba(0, 0, 0, 0.7);
  padding: 15px;
  border-radius: 8px;
  text-align: center;
  color: white;
  margin: 20px;
`;

const BottomControls = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
`;

const ControlButton = styled.button`
  background: ${props => props.primary ? '#ff4444' : 'rgba(255, 255, 255, 0.2)'};
  color: white;
  border: 2px solid ${props => props.primary ? '#ff4444' : 'white'};
  border-radius: 50px;
  padding: 15px 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.primary ? '#cc3333' : 'rgba(255, 255, 255, 0.3)'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CheckList = styled.div`
  background: rgba(0, 0, 0, 0.8);
  padding: 20px;
  border-radius: 8px;
  color: white;
  margin: 20px;
`;

const CheckItem = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;

  input[type="checkbox"] {
    margin-right: 10px;
    transform: scale(1.2);
  }
`;

const STEP_MESSAGES = [
    {
        title: '전면 촬영',
        message: '전원 버튼을 눌러 화면이 꺼진 상태로 만든 후<br /><span class="bold">검정색 액정 화면</span>을 잘 보이게 해주세요.',
        limit: 3000,
        wait: true,
    },
    {
        title: '후면 촬영',
        message: '휴대폰을 뒤집어 <span class="bold">휴대폰 후면</span>을 잘 보이게 해주세요.',
        limit: 3000,
        wait: true,
    },
    {
        title: '설정 탭 가기',
        message: '다시 휴대폰을 뒤집어 홈화면을 켜고<br /><span class="bold">[설정]</span>에 들어가는 과정을 보여주세요',
        limit: 0,
    },
    {
        title: '휴대폰정보 가기',
        message: '<span class="bold">[설정]</span> 화면에서 아래로 스크롤하여<br/><span class="bold">[휴대전화 정보]</span>에 들어가는 과정을 보여주세요',
        iosMessage: '<span class="bold">[일반]</span> 화면에서 아래로 스크롤하여 <span class="bold">[정보]</span> 에 들어가는 과정을 보여주세요',
        limit: 0,
    },
    {
        title: '시리얼 번호 촬영',
        message: '<span class="bold">[휴대전화 정보]</span> 화면 속 <span class="bold">시리얼 번호</span>가<br /> 잘 보이게 해주세요.',
        iosMessage: '<span class="bold">[정보]</span> 화면 속 <span class="bold">IMEI</span>가 잘 보이게 해주세요',
        limit: 3000,
        wait: true,
    },
];

const CHECK_LIST = {
    noti1: { state: false, message: '휴대폰 케이스를 제거하셨나요?<br/>(파손된 강화유리, 보호필름도 제거해주세요)' },
    noti2: { state: false, message: '화면의 얼룩이나 이물질을 제거하셨나요?' },
    noti3: { state: false, message: '빛반사가 없는 곳으로 이동하셨나요?' },
    noti4: { state: false, message: 'Always on Display(잠금화면 상태에서 시계 등이 표시되는 설정)을 해제하셨나요?<br />(해제하지 않으면 화면이 꺼진 검정색 액정 화면이 파손된 것으로 인식될 수 있습니다)' },
};

const TCrackRecordingTemplate = ({ setPageName }) => {
    const videoRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const recordingTimerRef = useRef(null);

    const dispatch = useDispatch();
    const { stream, isRecording, videoTimeStamp } = useSelector(state => state.webrtc);
    const { enableRecording, tSubscriberInfo } = useSelector(state => state.inspection);

    const [currentStep, setCurrentStep] = useState(1);
    const [currentRecordingIndex, setCurrentRecordingIndex] = useState(0);
    const [checkList, setCheckList] = useState(CHECK_LIST);
    const [selectedBrand, setSelectedBrand] = useState('');
    const [screenWidth, setScreenWidth] = useState(0);
    const [screenHeight, setScreenHeight] = useState(0);

    useEffect(() => {
        if (!enableRecording) {
            dispatch(openModal({
                msg: TARGET_ERROR,
                confirm: () => {
                    window.location.href = 'https://tsmartsafe.com';
                },
            }));
            return;
        }

        // 화면 크기 설정
        setScreenHeight(window.innerHeight);
        setScreenWidth(window.innerWidth);

        // 카메라 스트림 초기화
        initializeCamera();

        return () => {
            cleanup();
        };
    }, [enableRecording, dispatch]);

    const initializeCamera = async () => {
        try {
            const mediaStream = await dispatch(findMediaStream()).unwrap();
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.play();
            }
        } catch (error) {
            dispatch(openModal({
                msg: RECORDING_ERROR_MESSAGE,
                confirm: () => {
                    window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
                }
            }));
        }
    };

    const cleanup = () => {
        if (recordingTimerRef.current) {
            clearTimeout(recordingTimerRef.current);
        }
        dispatch(clearStream());
    };

    const enableNoticeNext = () => {
        return Object.values(checkList).every(item => item.state);
    };

    const handleCheckBox = (key, value) => {
        setCheckList(prev => ({
            ...prev,
            [key]: { ...prev[key], state: value }
        }));
    };

    const onClickNext = () => {
        setCurrentStep(currentStep + 1);
    };

    const startRecording = async () => {
        if (!stream) return;

        try {
            dispatch(setVideoTimeStamp([]));
            dispatch(setVideoTimeStamp(Date.now()));

            const recorder = getRecorder(stream);
            if (!recorder) {
                throw new Error('MediaRecorder를 생성할 수 없습니다.');
            }

            const videoBlobs = [];

            recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    videoBlobs.push(event.data);
                }
            };

            recorder.onstop = () => {
                onStopRecording(videoBlobs);
            };

            mediaRecorderRef.current = recorder;
            dispatch(setMediaRecorder(recorder));
            dispatch(setRecordingStartTime(Date.now()));
            dispatch(setIsRecording(true));

            recorder.start(10);

            // 2분 타이머 설정
            recordingTimerRef.current = setTimeout(() => {
                stopRecording();
                dispatch(openModal({
                    msg: '촬영하시는 영상이 너무 깁니다. 촬영시간이 2분이 안 넘게 촬영 부탁드립니다',
                    confirm: () => {
                        window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
                    },
                }));
            }, 60000 * 2);

        } catch (error) {
            dispatch(openModal({
                msg: `${RECORDING_ERROR_MESSAGE}(${error.message})`,
                confirm: () => {
                    window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
                },
            }));
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        if (recordingTimerRef.current) {
            clearTimeout(recordingTimerRef.current);
        }
        dispatch(setIsRecording(false));
    };

    const onStopRecording = (videoBlobs) => {
        const blob = new Blob(videoBlobs, { type: getEncoderType() });

        if (getEncoderType() === 'video/webm') {
            ysFixWebmDuration(blob, Date.now() - Date.now(), (newBlob) => {
                const file = new File([newBlob], `${tSubscriberInfo.nonce}.webm`, {
                    lastModified: Date.now(),
                    type: 'video/webm'
                });
                dispatch(setUploadFile(file));
                setPageName(INSPECTION_PAGE_NAME.ANALYTICS);
            });
        } else {
            const file = new File([blob], `${tSubscriberInfo.nonce}.mp4`, {
                lastModified: Date.now(),
                type: 'video/mp4'
            });
            dispatch(setUploadFile(file));
            setPageName(INSPECTION_PAGE_NAME.ANALYTICS);
        }
    };

    const handleNextMessage = () => {
        dispatch(setVideoTimeStamp(Date.now()));
        setCurrentRecordingIndex(currentRecordingIndex + 1);
    };

    const handleUploadButton = () => {
        dispatch(setVideoTimeStamp(Date.now()));
        stopRecording();
    };

    const resetRecording = () => {
        dispatch(setVideoTimeStamp([]));
        window.location.href = `/mobile/partner/tcrack?nonce=${tSubscriberInfo.nonce}`;
    };

    // 단계별 렌더링
    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <CheckList>
                        <h3 style={{ marginBottom: '15px' }}>촬영 전 확인사항</h3>
                        {Object.entries(CHECK_LIST).map(([key, item]) => (
                            <CheckItem key={key}>
                                <input
                                    type="checkbox"
                                    checked={checkList[key].state}
                                    onChange={(e) => handleCheckBox(key, e.target.checked)}
                                />
                                <span dangerouslySetInnerHTML={{ __html: item.message }} />
                            </CheckItem>
                        ))}
                        <div style={{ textAlign: 'center', marginTop: '20px' }}>
                            <ControlButton onClick={onClickNext} disabled={!enableNoticeNext()}>
                                다음
                            </ControlButton>
                        </div>
                    </CheckList>
                );

            case 2:
                return (
                    <StepInfo>
                        <h3>휴대폰 브랜드 선택</h3>
                        <div style={{ margin: '20px 0' }}>
                            {['삼성', '엘지', '아이폰'].map(brand => (
                                <ControlButton
                                    key={brand}
                                    onClick={() => setSelectedBrand(brand)}
                                    style={{
                                        margin: '5px',
                                        background: selectedBrand === brand ? '#007bff' : 'rgba(255, 255, 255, 0.2)'
                                    }}
                                >
                                    {brand}
                                </ControlButton>
                            ))}
                        </div>
                        <ControlButton onClick={onClickNext} disabled={!selectedBrand}>
                            다음
                        </ControlButton>
                    </StepInfo>
                );

            case 3:
                const currentMessage = STEP_MESSAGES[currentRecordingIndex];
                const isLastStep = currentRecordingIndex === STEP_MESSAGES.length - 1;

                return (
                    <>
                        <TopControls>
                            <div>단계 {currentRecordingIndex + 1} / {STEP_MESSAGES.length}</div>
                            <div>{currentMessage.title}</div>
                        </TopControls>

                        <StepInfo>
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: selectedBrand === '아이폰' && currentMessage.iosMessage
                                        ? currentMessage.iosMessage
                                        : currentMessage.message
                                }}
                            />
                        </StepInfo>

                        <BottomControls>
                            {!isRecording ? (
                                <ControlButton primary onClick={startRecording}>
                                    촬영 시작
                                </ControlButton>
                            ) : (
                                <>
                                    {!isLastStep ? (
                                        <ControlButton onClick={handleNextMessage}>
                                            다음 단계
                                        </ControlButton>
                                    ) : (
                                        <ControlButton primary onClick={handleUploadButton}>
                                            촬영 완료
                                        </ControlButton>
                                    )}
                                    <ControlButton onClick={resetRecording}>
                                        다시 촬영
                                    </ControlButton>
                                </>
                            )}
                        </BottomControls>
                    </>
                );

            default:
                return null;
        }
    };

    return (
        <RecordingContainer>
            <VideoElement
                ref={videoRef}
                width={screenWidth}
                height={screenHeight}
                muted
                playsInline
            />

            <ControlOverlay>
                {renderStep()}
            </ControlOverlay>
        </RecordingContainer>
    );
};

export default TCrackRecordingTemplate;
