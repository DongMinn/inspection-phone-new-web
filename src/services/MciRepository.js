import axios from 'axios';

class MciRepository {
    BASE_URL = '/dis/api/co/mci';

    sendTran = async ({ params, txCode, fnCd }) => {
        try {
            const requestData = {
                header: {
                    txCode,
                    fnCd,
                    tlmSpecd: '0200',
                    trsOrgcd: 'DIS',
                    rcvOrgcd: 'DIS',
                    trFlag: 'T',
                    trsDthms: new Date().toISOString().slice(0, 19).replace('T', ' '),
                    stfno: '7900002',
                    agncy: '1000012',
                },
                payload: params,
                screenId: 'inspection'
            };

            const response = await axios.post(`${this.BASE_URL}/tran`, requestData);

            return {
                isSuccess: response.data.header?.answCode === '00000000',
                data: response.data,
                errMsg: response.data.header?.answBasc || ''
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

export default MciRepository;
