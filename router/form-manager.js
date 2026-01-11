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

                const thisSubj = {
                    filename: subj.filename,
                    contentType: subj.contentType,
                    body: subj.body,
                    surname: subj.surname || null,
                };


                for (const queueitem of this.#queue) {

                    if (queueitem.id === subj.id && queueitem.done === false) {
                        
                        queueitem.handler(thisSubj);
                        queueitem.done = true;
                        continue;
                    }

                }

                this.#files.set(subj.id, thisSubj);
            }) ,
            await _matchersFactory('caption', (subj, target) => {
                const _target = this.#files.get(target.id);

                if (_target === undefined) {
                    this.#queue.push({
                        id: target.id,
                        handler: (_target) => {
                            _target[subj.surname] = subj.body;
                        }, 
                        done:false ,
                    });
                    return;
                }
                
                _target[subj.surname] = subj.body;
            }) ,
            await _matchersFactory('option', (subj, target) => {
                const _target = this.#files.get(target.id);

                if (_target === undefined) {
                    
                    this.#queue.push({
                        id: target.id,
                        handler: (_target) => {
                            _target[subj.surname] = subj.body;
                        }, 
                        done:false ,
                    });
                    return;
                }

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