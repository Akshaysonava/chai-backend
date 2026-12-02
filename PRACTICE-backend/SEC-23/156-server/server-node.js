 import http from 'http';

const hostname  = '127.0.0.1';
const port =  3000

const server =  http.createServer((req, res) => {
 if (req.url === '/') {
     res.statusCode = 200
     res.setHeader('Content-Type', 'text/plain')  
     res.end("Hello Akshy Sonava")
 } else  if (req.url === '/akshay') {
     res.statusCode = 200
     res.setHeader('Content-Type', 'text/plain')  
     res.end("thnaks for hiring me :)")
 }else {
      res.statusCode = 404
     res.setHeader('Content-Type', 'text/plain')  
     res.end("404 not found")
 }
})

server.listen(port, hostname, () => {
    console.log(`Server is running at http://${hostname}:${port}`);
})