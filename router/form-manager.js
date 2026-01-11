const { createWriteStream } = require('fs');
const { Readable } = require('stream');

class FormManager {

    #files;
    #queue;

    upload() {

        for (const [id , filebundle ] of this.#files) {

            const readstream = Readable.from(filebundle.body);

            const writestream = createWriteStream('./upload/' + Date.now() + filebundle.filename);

            readstream.pipe(writestream);
        }
    }

    getFiles() {
        return this.#files;
    }

    async gulpOne(inputnameStr , filenameStr , contentTypeStr , bodyBuffer) {

        const [subj , target , propertyName] = inputnameStr.split('--');
        const [subjType, subjId] = subj.split('.', 2);
        

        const _subj = {
            type: subjType, // data type
            id: subjId, //
            filename: filenameStr,
            contentType: contentTypeStr,
            body: bodyBuffer,
            surname:propertyName ,
        }

        const _target = {
            id: target,
        }

        const matchers = [
            await _matchersFactory('file', (subj, target) => {
                this.#files.set(subj.id, {
                    filename: subj.filename,
                    contentType: subj.contentType,
                    body: subj.body,
                    surname:subj.surname || null ,
                });
            }) ,
            await _matchersFactory('caption', (subj, target) => {
                const _target = this.#files.get(target.id);

                _target[subj.surname] = subj.body;
            }) ,
            await _matchersFactory('option', (subj, target) => {
                const _target = this.#files.get(target.id);

                _target[subj.surname] = subj.body;
            }) ,
        ];

        for (const matcher of matchers) {
            const handlerLike = matcher(_subj.type);
            if (handlerLike === null) continue;
            handlerLike(_subj , _target);
        }

    }

    constructor() {

        this.#files = new Map();
        this.#queue = [];
    }
}

module.exports = FormManager;

async function _matchersFactory (type , handler) {
    
    return (_type) => {
        if (_type === type) return (subj , target) => {
            handler(subj , target);
        }

        return null;
    }
}

class _File {

    
}