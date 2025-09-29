import axios from 'axios';

class EdmsRepository {
    sendUploadedFileInfo = async (params) => {
        try {
            // EDMS 파일 업로드 정보 전송
            const response = await axios.post('/dis/api/co/edms/upload', params);

            return {
                isSuccess: response.data.anscd === '0',
                data: response.data,
                errMsg: response.data.ansCn || ''
            };
        } catch (error) {
            return {
                isSuccess: false,
                errMsg: error.message,
                data: null
            };
        }
    };
}

export default new EdmsRepository();
