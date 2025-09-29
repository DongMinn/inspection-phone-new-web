import { configureStore } from '@reduxjs/toolkit';
import inspectionSlice from './slices/inspectionSlice';
import webrtcSlice from './slices/webrtcSlice';
import commonSlice from './slices/commonSlice';

export const store = configureStore({
    reducer: {
        inspection: inspectionSlice,
        webrtc: webrtcSlice,
        common: commonSlice,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['webrtc/setMediaRecorder', 'webrtc/setStream'],
                ignoredPaths: ['webrtc.mediaRecorder', 'webrtc.stream'],
            },
        }),
});
