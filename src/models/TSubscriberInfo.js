class TSubscriberInfo {
    constructor() {
        this.imeiNum = '';
        this.eqpMdlNm = '';
        this.eqpMdlCd = '';
        this.prodIdList = '';
        this.preUntactProdId = '';
        this.custNm = '';
        this.callback = '';
        this.prodId = '';
        this.svcNum = '';
        this.eqpSerNum = '';
        this.nonce = '';
    }

    static renderDefault(subscriber = {}) {
        const instance = new TSubscriberInfo();
        instance.setDefault(subscriber);
        return instance;
    }

    setNonce(nonce) {
        this.nonce = nonce;
        return this;
    }

    setDefault(subscriber = {}) {
        this.imeiNum = subscriber.imeiNum || '';
        this.eqpMdlNm = subscriber.eqpMdlNm || '';
        this.eqpMdlCd = subscriber.eqpMdlCd || '';
        this.prodIdList = subscriber.prodIdList || '';
        this.preUntactProdId = subscriber.preUntactProdId || '';
        this.custNm = subscriber.custNm || '';
        this.callback = subscriber.callback || '';
        this.prodId = subscriber.prodId || '';
        this.svcNum = subscriber.svcNum || '';
        this.eqpSerNum = subscriber.eqpSerNum || '';
        this.nonce = subscriber.nonce || '';

        return this;
    }

    isValid(serverDate) {
        // 유효성 검사 로직
        if (!this.prodIdList) return false;

        try {
            const prodIds = this.prodIdList.split(':');
            if (prodIds.length < 2) return false;

            const validDate = prodIds[1];
            return validDate >= serverDate;
        } catch (error) {
            return false;
        }
    }
}

export default TSubscriberInfo;
