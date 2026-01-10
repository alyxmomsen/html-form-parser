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

    async process(contentTypeStr, filenameStr, inputnameStr, bodyBuffer) {

        const [type , id , ...attr] = inputnameStr.split('.');

        const matchers = [
            await _inputProcessMatcherFactory('file', (_id , _filename , _contentType , _body , _attr) => {
            
                
                this.#files.set(_id, {
                    filename:_filename,
                    contentType:_contentType,
                    body:_body ,
                });


                this.#queue.forEach(elem => {

                    if (elem.targetId === _id && elem.done === false) {

                        const file = this.#files.get(_id);
                        file[elem.fieldname] = elem.value;
                        elem.done = true;
                    }

                });


            }),
            await _inputProcessMatcherFactory('caption', (_id , _filename , _contentType , _body , _attr) => {
            
                const filelike = this.#files.get(_id);

                if (filelike === undefined) {
                    
                    this.#queue.push({
                        targetId: _id, 
                        fieldname: attr[0],
                        value: _body.toString('utf-8'),
                        done:false ,
                    });

                    console.log('handle undefinded case');
                    // handle undefined case
                    return;
                }

                filelike[attr[0]] = _body.toString('utf-8');

            }),
            await _inputProcessMatcherFactory('option', (_id , _filename , _contentType , _body , _attr) => {
            
                const filelike = this.#files.get(_id);

                if(filelike === undefined) {
                    console.log('handle undefinded case');
                    // handle undefined case



                    return;
                }

                filelike[attr[0]] = _body.toString('utf-8');

            }),
        ];

        for (const matcher of matchers) {

            const handlerLike = matcher(type);

            if (handlerLike === null) continue;
            
            handlerLike(id , filenameStr , contentTypeStr , bodyBuffer , attr);
            

        }

    }

    constructor() {

        this.#files = new Map();
        this.#queue = [];
    }
}

module.exports = FormManager;

async function _inputProcessMatcherFactory (type , handler) {
    
    return (_type) => {

        if (_type === type) {
            
            return (...args) => {
                handler(...args);
            }
        }

        return null;

    }
}

class _File {

    
}