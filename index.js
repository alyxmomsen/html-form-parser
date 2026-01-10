
const http = require('http');
const _Router = require('./router/router');
const _handleUpload = require('./router/handlers/handle-upload');
const { readFile } = require('fs/promises');

const router = new _Router();

const server = http.createServer(async (req , res) => {

    await router.handleRequest(req , res);
});

router.use(
    async (req , res , next) => {
        console.log('global middleware 1');
        next();
        return;
    } , 
    async (req , res , next) => {
        console.log('global middleware 2');
        next();
        return;
    } , 
    async (req , res , next) => {
        console.log('global middleware 3');
        next();
        return;
    } , 
);

router.get('/form', async (req , res) => {
    
    let file = '';
    try {

        file = await readFile('./view/form.html' , 'utf-8');
    }
    catch (e) {
        console('error read file' , e);
    }
    res.end(file);
});

router.post('/api/upload', async (req , res) => {
    
    await _handleUpload(req, res);
    
    return;
});

router.get('/',
    async (req , res , next) => {
        console.log('local mw 1');
        next();
        return;
    } ,
    async (req , res , next) => {
        console.log('local mw 2');
        next();
        return;
    } ,
    async (req , res , next) => {
        console.log('local mw 3');
        next();
        return;
    } ,
    async (req, res) => {
    
    console.log();
    res.end('/ route');
});

const port = 3333;
const host = 'localhost';
server.listen(port, host, () => {

    console.log({port , host});

});