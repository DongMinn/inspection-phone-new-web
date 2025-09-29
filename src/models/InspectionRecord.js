import { INSPECTION_STATE } from '../lib/constants';

class InspectionRecord {
    constructor() {
        this.rcpKey = '';
        this.nstRstcd = '';
        this.vrfStRs = '';
        this.state = '';
        this.bsnsFileKey = '';
        this.azFileKey = '';
        this.nstDthms = '';
    }

    static renderDefault(record = {}) {
        const instance = new InspectionRecord();

        if (record.payload && Array.isArray(record.payload) && record.payload.length > 0) {
            const data = record.payload[0];
            instance.rcpKey = data.rcpKey || '';
            instance.nstRstcd = data.nstRstcd || '';
            instance.vrfStRs = data.vrfStRs || '';
            instance.state = data.nstRstcd || '';
            instance.bsnsFileKey = data.bsnsFileKey || '';
            instance.azFileKey = data.azFileKey || '';
            instance.nstDthms = data.nstDthms || '';
        }

        return instance;
    }

    getResultMessage() {
        // 이미 처리된 검수가 있는지 확인
        if (this.state === INSPECTION_STATE.PASS) {
            return '이미 검수가 완료된 건입니다.';
        }

        if (this.state === INSPECTION_STATE.FAIL) {
            return '이미 검수가 완료된 건입니다. (불합격)';
        }

        if (this.state === INSPECTION_STATE.RETRY && this.nstDthms) {
            const inspectionDate = new Date(this.nstDthms);
            const now = new Date();
            const diffHours = (now - inspectionDate) / (1000 * 60 * 60);

            // 24시간 이내 재검수 제한
            if (diffHours < 24) {
                return '24시간 이내에 재검수할 수 없습니다.';
            }
        }

        return null; // 검수 가능
    }

    canRetry() {
        if (this.state !== INSPECTION_STATE.RETRY) {
            return false;
        }

        if (!this.nstDthms) {
            return true;
        }

        const inspectionDate = new Date(this.nstDthms);
        const now = new Date();
        const diffHours = (now - inspectionDate) / (1000 * 60 * 60);

        return diffHours >= 24;
    }
}

export default InspectionRecord;
