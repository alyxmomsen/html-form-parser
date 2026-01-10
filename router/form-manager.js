
class FormManager {

    #files;

    getFiles() {
        return this.#files;
    }

    async process(contentTypeStr, filenameStr, inputnameStr, bodyBuffer) {

        const [type, id , ...restAttr] = inputnameStr.split('.');

        const matchers = [
            await _inputProcessMatcherFactory('file', (filename  , contentType , bodyBuffer , id , rest) => {
                
                console.log('handle file...' , {id , filename , contentType , bodyBuffer});

                this.#files.set(id, {
                    filename,
                    contentType: contentType === undefined ? null : contentType,
                    body:bodyBuffer ,
                });

                console.log({files:this.#files});
            }),
            await _inputProcessMatcherFactory('caption', (filename  , contentType , bodyBuffer , id , rest) => {

                const file = this.#files.get(id);

                if (file === undefined) return;

                console.log('check thata');

                file[rest[0]] = bodyBuffer.toString('utf-8');
            }),
            
        ];


        for (let matcher of matchers) {

            const handlerlike = matcher(type);
            if (handlerlike === null) continue;
            // filename  , contentType , bodyBuffer , id , rest
            handlerlike(filenameStr , contentTypeStr , bodyBuffer , id , restAttr);

        }

        return this;
    }

    constructor() {

        this.#files = new Map();
    }
}

module.exports = FormManager;

async function _inputProcessMatcherFactory (type , handler) {
    
    return (_type ) => {
        
        if (type === _type) {

            return (...params) => {
                
                handler(...params);
            }
        }

        return null;
    }
}

class _File {

    push() {

    }

    #body;
    constructor(body) {
        this.#body = body;
    }
}