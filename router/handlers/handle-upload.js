const FormManager = require("../form-manager");

const formmanager = new FormManager()

async function _handleUpload(req , res) {
    
    const contentTypeHeaderString = req.headers['content-type'];

    const boundaryString = await _matchBoundaryString(contentTypeHeaderString);

    if (boundaryString === null) {
        const str = 'no boundary'.toUpperCase();
        console.log(str);
        res.end(str);
        return;
    }

    const bufferParts = [];
    req.on("data", async (chunk) => {
        bufferParts.push(chunk);
    });

    req.on("end", async () => {
        const wholeBuffer = Buffer.concat(bufferParts);
        const separatorBuffer = Buffer.from(`--${boundaryString}`);

        console.log({ separatorBuffer: separatorBuffer.toString('utf-8') });
        
        const parts = await _splitBuffer(wholeBuffer , separatorBuffer );
    
        for (const part of parts) {

            // console.log({ part: part.toString('utf-8')});
            await _handlePart(part);

        }

        console.log({ state: formmanager.getFiles() });
        
        formmanager.upload();

        res.end('ok');
    });

}



async function _handlePart (partBuffer) {
    
    const separatorBuffer = Buffer.from('\r\n\r\n');

    const separatorIndex = await _findIndex(partBuffer, separatorBuffer);
    
    if (separatorIndex === -1) {
        console.log('incorrect part');
        return;
    }

    const headersPartBuffer = partBuffer.subarray(0, separatorIndex);

    let bodyPartEndBufferIndex = partBuffer.length;

    if (partBuffer[partBuffer.length - 2] === 0x0d && partBuffer[partBuffer.length - 1] === 0x0a) {
        bodyPartEndBufferIndex -= 2;
    }

    const bodyPartBuffer = partBuffer.subarray(separatorIndex + separatorBuffer.length, bodyPartEndBufferIndex);
    
    const {
        contentType,
        filename,
        inputname,
    } = await _parseHeadersPartString(headersPartBuffer.toString('utf-8'));
    // contentTypeStr, filenameStr, inputnameStr, bodyBuffer
    await formmanager.process(contentType, filename, inputname, bodyPartBuffer);
    
    

}

async function _parseHeadersPartString (headersPartString) {
    
    const headers = {};

    console.log({ headersPartString });
    
    const rows = headersPartString.split(/\r\n/);

    rows.forEach(row => {
        const [key, value] = row.split(": ");
        if (key !== undefined && value !== undefined) {
            
            headers[key.toLowerCase()] = value;
        }

    });

    const contentDispositionString = headers['content-disposition'] || null;
    const contentTypeStr = headers['content-type'] || null;

    const { filename , inputname } = await _parseContentDispositionUtil(contentDispositionString);

    console.log({contentDisposition: contentDispositionString , contentType: contentTypeStr});

    return {
        contentType: contentTypeStr,
        filename,
        inputname,
    }

    async function _parseContentDispositionUtil(contentDispositionString) {
        
        const inputnamematch = contentDispositionString.match(/name="([^"]+)"/);
        const filenamematch = contentDispositionString.match(/filename="([^"]+)"/);

        return {
            inputname:inputnamematch !== null  ? inputnamematch[1] : null,
            filename:filenamematch !== null  ? filenamematch[1] : null ,
        }
    }
}

async function _findIndex(buffer , separator , start = 0) {

    for (let index = start; index < buffer.length - separator.length; index++) {

        let found = true;
        for (let j = 0; j < separator.length; j++) {
    
            if (buffer[index + j] !== separator[j]) {
                found = false;
                break;
            }
        }
        if (found === true) return index;
    }

    return -1;
}

async function _splitBuffer(buffer , separatorBuffer) {
    
    const parts = [];
    let start = 0;
    let index = 0;

    while ((index = await _findIndex(buffer , separatorBuffer, start)) !== -1) {

        const newPart = buffer.subarray(start, index);
        parts.push(newPart);
        start = index + separatorBuffer.length;

        if (buffer[start] === 0x0d && buffer[start + 1] === 0x0a) {
            start += 2;
        }
    }

    const finalyParty = buffer.subarray(start);   
    parts.push(finalyParty);
    
    return parts;
}

async function _matchBoundaryString(contentTypeString) {
    
    const match = contentTypeString.match(/boundary=(----[^;\s$]+)/);

    if (match === null) return null;

    return match[1];
}

module.exports = _handleUpload;