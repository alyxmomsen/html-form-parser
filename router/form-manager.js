
class FormManager {

    #files;

    getFiles() {
        return this.#files;
    }

    async process(contentTypeStr, filenameStr, inputnameStr, bodyBuffer) {

    }

    constructor() {

        this.#files = new Map();
    }
}

module.exports = FormManager;

async function _inputProcessMatcherFactory (type , handler) {
    
    
}

class _File {

    
}