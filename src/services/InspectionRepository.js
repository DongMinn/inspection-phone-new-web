import axios from 'axios';
import MciRepository from './MciRepository';

class InspectionRepository extends MciRepository {
    BASE_URL = '/dis/api/co/crack-inspection/sk';
    WEBRTC_URL = '/dis/api/co/media/sk';

    constructor() {
        super();
    }

    getSubscriber = async (nonce) => {
        return await axios.get(`${this.BASE_URL}/subscriber/${nonce}`);
    };

    sendLog = async (nonce, params = {}) => {
        return await axios.post(`${this.BASE_URL}/logging`, {
            nonce,
            ...params
        });
    };

    inspectionForRecorder = async (formData) => {
        return await axios.post(`${this.BASE_URL}/crack-inspection`, formData, {
            headers: { 'content-type': 'multipart/form-data' }
        });
    };

    sendResult = async (params) => {
        return await axios.post(`${this.BASE_URL}/result`, params);
    };

    inspectionWithWebrtc = async (params) => {
        return await axios.post(`${this.WEBRTC_URL}/${params.nonce}/crack-inspection`, params, {
            headers: { 'Content-Type': 'application/json' }
        });
    };

    uploadMedia = async (nonce, formData) => {
        return await axios.post(`${this.WEBRTC_URL}/${nonce}/file`, formData, {
            headers: { 'content-type': 'multipart/form-data' }
        });
    };

    registerStream = async (nonce, params) => {
        return await axios.post(`${this.WEBRTC_URL}/${nonce}/stream`, params);
    };

    getMediaHost = async () => {
        return await axios.get(`${this.WEBRTC_URL}/mediahost`);
    };

    saveInspectionResult = async (params) => {
        return await this.sendTran({ params, txCode: 'transFirB160', fnCd: 'UC' });
    };

    getInspectionRecord = async (params) => {
        return await this.sendTran({ params, txCode: 'transFirB160', fnCd: 'RA' });
    };

    rollbackInspectionResult = async (params) => {
        return await this.sendTran({ params, txCode: 'transFirB160', fnCd: 'RB' });
    };
}

export default new InspectionRepository();
