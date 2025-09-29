import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// WebRTC 관련 비동기 액션들
export const findMediaStream = createAsyncThunk(
    'webrtc/findMediaStream',
    async (_, { rejectWithValue }) => {
        try {
            const constraints = {
                video: {
                    facingMode: 'environment', // 후면 카메라 사용
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            return stream;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    stream: null,
    mediaRecorder: null,
    videoBlob: null,
    videoTimeStamp: [],
    recordingType: 'FILE', // 'FILE' | 'STREAMING'
    recordingStartTime: null,
    encoderType: 'video/webm',
    isRecording: false,
    error: null
};

const webrtcSlice = createSlice({
    name: 'webrtc',
    initialState,
    reducers: {
        setStream: (state, action) => {
            state.stream = action.payload;
        },
        setMediaRecorder: (state, action) => {
            state.mediaRecorder = action.payload;
        },
        setVideoBlob: (state, action) => {
            state.videoBlob = action.payload;
        },
        setVideoTimeStamp: (state, action) => {
            if (action.payload === undefined) {
                state.videoTimeStamp = [];
            } else if (typeof action.payload === 'number') {
                state.videoTimeStamp.push(action.payload);
            } else {
                state.videoTimeStamp = action.payload || [];
            }
        },
        setRecordingType: (state, action) => {
            state.recordingType = action.payload;
        },
        setRecordingStartTime: (state, action) => {
            state.recordingStartTime = action.payload;
        },
        setEncoderType: (state, action) => {
            state.encoderType = action.payload;
        },
        setIsRecording: (state, action) => {
            state.isRecording = action.payload;
        },
        writeVideoBlob: (state, action) => {
            // MediaRecorder의 ondataavailable 이벤트에서 호출
            if (action.payload && action.payload.data && action.payload.data.size > 0) {
                if (!state.videoBlob) {
                    state.videoBlob = action.payload.data;
                } else {
                    // Blob을 합치는 로직 (실제로는 배열로 관리하고 stop에서 합침)
                    const blobs = state.videoBlob ? [state.videoBlob, action.payload.data] : [action.payload.data];
                    state.videoBlob = new Blob(blobs, { type: state.encoderType });
                }
            }
        },
        stopRecording: (state) => {
            if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
                state.mediaRecorder.stop();
            }
            state.isRecording = false;
        },
        clearStream: (state) => {
            if (state.stream) {
                state.stream.getTracks().forEach(track => track.stop());
            }
            state.stream = null;
            state.mediaRecorder = null;
            state.videoBlob = null;
            state.isRecording = false;
        },
        onStopRecording: (state) => {
            // 녹화 완료 시 최종 blob 반환용
            return state.videoBlob;
        },
        resetWebrtc: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(findMediaStream.fulfilled, (state, action) => {
                state.stream = action.payload;
                state.error = null;
            })
            .addCase(findMediaStream.rejected, (state, action) => {
                state.error = action.payload;
            });
    },
});

// WebRTC 유틸리티 함수들
export const getRecorder = (stream) => {
    if (!stream) return null;

    let mimeType = 'video/webm';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/mp4';
    }

    return new MediaRecorder(stream, { mimeType });
};

export const getEncoderType = () => {
    if (MediaRecorder.isTypeSupported('video/webm')) {
        return 'video/webm';
    }
    return 'video/mp4';
};

export const {
    setStream,
    setMediaRecorder,
    setVideoBlob,
    setVideoTimeStamp,
    setRecordingType,
    setRecordingStartTime,
    setEncoderType,
    setIsRecording,
    writeVideoBlob,
    stopRecording,
    clearStream,
    onStopRecording,
    resetWebrtc,
} = webrtcSlice.actions;

export default webrtcSlice.reducer;
