
class _Router {

    async handleRequest(req, res) {
        
        const { url:fullURL , method } = req;

        const _method = method.toUpperCase();

        const methodRoutesLike = this.#routes.get(_method);

        if (methodRoutesLike === undefined) {
            res.end('forbidden');
            return;
        }

        const { url , queryStringLike } = await this.#splitURL(fullURL);

        for (const [template , routeBundle] of methodRoutesLike) {

            const match = routeBundle.regex.exec(url);

            if (match === null) continue;

            routeBundle.handler(req, res);
            return;
        }

        res.end('default response');
    }

    async get(template, ...handlers) {
        await this.#addRoute(template , "GET" , handlers);
    } 
    
    async post(template, ...handlers) {
        await this.#addRoute(template , "POST" , handlers);
    }

    #routes;
    #middleware;
    #acceptedMethods;
    
    async #compileRouteBundle(template , handlers) {

        const keys = [];
        const regexTemplate = template.replace(/:([^\/]+)/g, (_ , key) => {
            keys.push(key);
            return '([\/]+)'
        });

        const routeBundle = {
            keys, 
            handler: handlers[handlers.length - 1] ,
            middleware: handlers.length > 1 ? handlers.slice(0, -1) : [],
            regex: new RegExp(`^${regexTemplate}$`),
            originalTemplate:template ,
        }

        return routeBundle; 
    }

    async #addRoute(template, method, handlers) {
        
        const _method = method.toUpperCase();

        const methodRoutesLike = this.#routes.get(_method);

        if (methodRoutesLike === undefined) {
            console.log(`method ${_method} is not accepted`);
            return;
        }

        if (methodRoutesLike.has(template) === true) {
            console.log(`this template < ${template} > already exists`);
            return;
        }

        const routeBundle = await this.#compileRouteBundle(template, handlers);

        methodRoutesLike.set(routeBundle.originalTemplate , routeBundle);

        console.log(`route ${_method} ${routeBundle.originalTemplate} added`);

    }

    async #splitURL(fullURL) {
        
        const [urlHalf, queryStringHalfLike] = fullURL.split('?');
        
        return {
            url:/./.test(urlHalf) === true ? urlHalf.replace(/.+\/$/ , '') : urlHalf ,
            queryStringLike:queryStringHalfLike ,
        }
    }

    constructor() {

        this.#routes = new Map();
        this.#middleware = [];
        this.#acceptedMethods = [];

        const accepted = [
            'get' , 'post'
        ];

        accepted.forEach(method => {
            const _method = method.toUpperCase();
            this.#routes.set(_method , new Map());
        });

    }
}

module.exports = _Router;