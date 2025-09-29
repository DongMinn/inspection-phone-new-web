import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// 공통 비동기 액션들
export const getCurrentDate = createAsyncThunk(
    'common/getCurrentDate',
    async (format = 'YYYY-MM-DD', { rejectWithValue }) => {
        try {
            // 서버 시간을 가져오는 API 호출 (실제로는 서버에서 가져와야 함)
            const now = new Date();

            if (format === 'yyyyMMdd') {
                return now.toISOString().slice(0, 10).replace(/-/g, '');
            }

            return now.toISOString().slice(0, 10);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    loading: false,
    error: null,
    modal: {
        isOpen: false,
        message: '',
        onConfirm: null,
        onCancel: null,
        fullSizeButton: false,
        opt: null
    },
    systemLoading: false,
    currentDate: null,
    userAgent: null,
};

const commonSlice = createSlice({
    name: 'common',
    initialState,
    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setSystemLoading: (state, action) => {
            state.systemLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        openModal: (state, action) => {
            state.modal = {
                isOpen: true,
                message: action.payload.msg || '',
                onConfirm: action.payload.confirm || null,
                onCancel: action.payload.cancel || null,
                fullSizeButton: action.payload.fullSizeButton || false,
                opt: action.payload.opt || null
            };
        },
        closeModal: (state) => {
            state.modal = {
                isOpen: false,
                message: '',
                onConfirm: null,
                onCancel: null,
                fullSizeButton: false,
                opt: null
            };
        },
        setUserAgent: (state, action) => {
            state.userAgent = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getCurrentDate.fulfilled, (state, action) => {
                state.currentDate = action.payload;
            })
            .addCase(getCurrentDate.rejected, (state, action) => {
                state.error = action.payload;
            });
    },
});

export const {
    setLoading,
    setSystemLoading,
    setError,
    clearError,
    openModal,
    closeModal,
    setUserAgent,
} = commonSlice.actions;

export default commonSlice.reducer;
