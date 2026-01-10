
const http = require('http');
const _Router = require('./router/router');

const router = new _Router();

const server = http.createServer((req , res) => {

    router.handleRequest(req , res);
});

router.use(
    (req , res , next) => {
        console.log('global middleware 1');
        next();
        return;
    } , 
    (req , res , next) => {
        console.log('global middleware 2');
        next();
        return;
    } , 
    (req , res , next) => {
        console.log('global middleware 3');
        next();
        return;
    } , 
);

router.get('/',
    (req , res , next) => {
        console.log('local mw 1');
        next();
        return;
    } ,
    (req , res , next) => {
        console.log('local mw 2');
        next();
        return;
    } ,
    (req , res , next) => {
        console.log('local mw 3');
        next();
        return;
    } ,
    (req, res) => {
    
    console.log();
    res.end('/ route');
});

const port = 3333;
const host = 'localhost';
server.listen(port, host, () => {

    console.log({port , host});

});