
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

            // console.log({part});
            await _handlePart(part);

        }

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

    let bodyPartEndBufferIndex = partBuffer[partBuffer.length];

    const headersPartBuffer = partBuffer.subarray(0, separatorIndex);

    if (partBuffer[partBuffer.length - 2] === 0x0d && partBuffer[partBuffer.length - 1] === 0x0a) {
        bodyPartEndBufferIndex -= 2;
    }

    const bodyPartBuffer = partBuffer.subarray(separatorIndex + separatorBuffer.length , bodyPartEndBufferIndex)

    console.log({headersPartBuffer:headersPartBuffer.toString('utf-8') , bodyPartBuffer});
    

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