
const http = require('http');
const _Router = require('./router/router');

const router = new _Router();

const server = http.createServer((req , res) => {

    router.handleRequest(req , res);
});

router.get('/', (req, res) => {
    
    console.log();
    res.end('/ route');
});

const port = 3333;
const host = 'localhost';
server.listen(port, host, () => {

    console.log({port , host});

});