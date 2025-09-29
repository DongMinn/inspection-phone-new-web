import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import InspectionRepository from '../../services/InspectionRepository';
import { INSPECTION_STATE, SMS_CODE_MAP, INSPECTION_DEFER_MODELS, HTTP_STATUS_CODE, SKP_ERROR_MESSAGE, EXPIRED_ERROR } from '../../lib/constants';
import { e, d } from '../../lib/utils';
import InspectionRecord from '../../models/InspectionRecord';
import TSubscriberInfo from '../../models/TSubscriberInfo';
import EdmsRepository from '../../services/EdmsRepository';

// Async thunks
export const checkSubscriber = createAsyncThunk(
    'inspection/checkSubscriber',
    async (nonce, { dispatch, rejectWithValue }) => {
        try {
            const [subscriber, inspectionHistory] = await Promise.all([
                dispatch(getSubscriberInfo(nonce)).unwrap(),
                dispatch(getInspectionRecord(nonce)).unwrap()
            ]);

            if (!(subscriber.isSuccess && inspectionHistory.isSuccess)) {
                throw new Error(subscriber.errMsg || inspectionHistory.errMsg);
            }

            const serverDate = new Date().toISOString().slice(0, 10).replace(/-/g, '');

            const inspectionRecord = InspectionRecord.renderDefault(inspectionHistory.data.payload);
            const errorMessage = inspectionRecord.getResultMessage();

            if (errorMessage) {
                return rejectWithValue(errorMessage);
            }

            const tSubscriberInfo = TSubscriberInfo.renderDefault({ ...subscriber.payload.data, nonce });

            if (!tSubscriberInfo.isValid(serverDate) && !inspectionRecord.state) {
                return rejectWithValue(EXPIRED_ERROR);
            }

            return {
                tSubscriberInfo,
                inspectionRecord,
                enableRecording: true
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const getSubscriberInfo = createAsyncThunk(
    'inspection/getSubscriberInfo',
    async (nonce, { rejectWithValue }) => {
        try {
            const response = await InspectionRepository.getSubscriber(nonce);

            if (response.status !== HTTP_STATUS_CODE.OK) {
                throw new Error(response.statusText);
            }

            const { result, message, data } = JSON.parse(d(response.data.encData));
            return {
                isSuccess: result === '00',
                errMsg: result === '00' ? '' : SKP_ERROR_MESSAGE[result],
                payload: { result, message, data }
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const getInspectionRecord = createAsyncThunk(
    'inspection/getInspectionRecord',
    async (nonce, { rejectWithValue }) => {
        try {
            return await InspectionRepository.getInspectionRecord({ rcpKey: nonce });
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const crackInspectionForRecorder = createAsyncThunk(
    'inspection/crackInspectionForRecorder',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { inspection, webrtc } = getState();
            const formData = new FormData();

            formData.append('file', inspection.uploadFile);
            formData.append('encData', e(JSON.stringify(inspection.edmsInspectionParam)));
            formData.append('nonce', inspection.tSubscriberInfo.nonce);
            formData.append('imei', inspection.tSubscriberInfo.imeiNum);

            if (webrtc.videoTimeStamp.length) {
                formData.append('timeStamp', JSON.stringify(webrtc.videoTimeStamp));
            }

            if (inspection.isDeferModel) {
                formData.append('edmsUpload', 'true');
            }

            const response = await InspectionRepository.inspectionForRecorder(formData);

            if (response.status !== HTTP_STATUS_CODE.OK) {
                throw new Error(response.statusText);
            }

            const { isSuccess, payload, errMsg, filePath } = response.data;
            return { isSuccess, errMsg, payload: { ...payload, filePath } };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const sendInspectionResult = createAsyncThunk(
    'inspection/sendInspectionResult',
    async ({ state, message }, { getState, rejectWithValue }) => {
        try {
            const { inspection } = getState();
            const params = {
                nonce: inspection.tSubscriberInfo.nonce,
                state,
                smsCode: state === INSPECTION_STATE.PASS ? 'NC' : '',
                message,
            };

            const response = await InspectionRepository.sendResult({
                encData: e(JSON.stringify(params))
            });

            if (response.status !== HTTP_STATUS_CODE.OK) {
                throw new Error(response.statusText);
            }

            const { isSuccess, payload, errMsg = '' } = response.data;
            const parseResult = parseSkResponse(payload);

            return { isSuccess, payload, errMsg, ...parseResult };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const parseSkResponse = (payload) => {
    if (!payload) return { isSuccess: false };
    const { result, message } = payload;
    const successCode = '00';
    return {
        isSuccess: result === successCode,
        errMsg: result !== successCode ? message : ''
    };
};

const initialState = {
    tSubscriberInfo: {},
    inspectionRecord: {},
    resultSnapshot: {},
    uploadFile: null,
    currentPage: 'INTRO',
    enableRecording: false,
    isDeferModel: false,
    edmsInspectionParam: {
        bsnsFileGpKey: '',
        dcuCsfcd: 'FI0201008G',
        fileTrnmTpcd: '03',
        chnFlgCd: 'CM',
        stfno: '7900002',
        orgCd: '1000012'
    },
    loading: false,
    error: null
};

const inspectionSlice = createSlice({
    name: 'inspection',
    initialState,
    reducers: {
        setPageName: (state, action) => {
            state.currentPage = action.payload;
        },
        setUploadFile: (state, action) => {
            state.uploadFile = action.payload;
        },
        setResultSnapshot: (state, action) => {
            state.resultSnapshot = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        resetInspection: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // checkSubscriber
            .addCase(checkSubscriber.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(checkSubscriber.fulfilled, (state, action) => {
                state.loading = false;
                state.tSubscriberInfo = action.payload.tSubscriberInfo;
                state.inspectionRecord = action.payload.inspectionRecord;
                state.enableRecording = action.payload.enableRecording;
                state.isDeferModel = action.payload.tSubscriberInfo.eqpMdlNm &&
                    INSPECTION_DEFER_MODELS.some(model =>
                        action.payload.tSubscriberInfo.eqpMdlNm.indexOf(model) > -1
                    );
            })
            .addCase(checkSubscriber.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // crackInspectionForRecorder
            .addCase(crackInspectionForRecorder.pending, (state) => {
                state.loading = true;
            })
            .addCase(crackInspectionForRecorder.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(crackInspectionForRecorder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // sendInspectionResult
            .addCase(sendInspectionResult.pending, (state) => {
                state.loading = true;
            })
            .addCase(sendInspectionResult.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(sendInspectionResult.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    setPageName,
    setUploadFile,
    setResultSnapshot,
    clearError,
    resetInspection
} = inspectionSlice.actions;

export default inspectionSlice.reducer;
