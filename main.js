// Part1: Core Modules

// 1-

// const fs = require("node:fs")
// const path = require("node:path")

// const filePath = path.resolve("./big.txt")

// const readableStream = fs.createReadStream(filePath, {encoding:"utf-8"})

// readableStream.on("data", (chunk)=>{
//     console.log(chunk);
//     console.log("========");
// })
// readableStream.on("error", (err)=>{
//     console.log(err);
// })
// readableStream.on("end", ()=>{
//     console.log("End of Stream");
// })

/////////////////////////

// 2-

// const fs = require("node:fs")
// const path = require("node:path")

// const filePath = path.resolve("./source.txt")
// const readableStream = fs.createReadStream(filePath, {encoding:"utf-8"})
// const destPath = path.resolve("./dest.txt")
// const writeableStream = fs.createWriteStream(destPath)

// readableStream.on("error", (err)=>{console.log(err)})
// writeableStream.on("error", (err)=>{console.log(err);})
// readableStream.on("data", (chunk)=>{
//     writeableStream.write(chunk)
// })
// readableStream.on("end", ()=>{console.log("File copied using streams");})

/////////////////////////

// 3-

// const fs = require("node:fs")
// const path = require("node:path")
// const zlip = require("node:zlib")

// const filePath = path.resolve("./book.txt")
// const dataPath = path.resolve("./data.txt.gz")

// const writeableStream = fs.createWriteStream(dataPath)
// const readableStream = fs.createReadStream(filePath, {encoding:"utf-8"})

// readableStream.pipe(zlip.createGzip()).pipe(writeableStream)

///////////////////////

// Part2: Simple CRUD Operations Using HTTP

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let port = 3000;

const readData = fs.readFileSync(path.resolve("./users.json"), {
  encoding: "utf-8",
});
const users = JSON.parse(readData);

const server = http.createServer((req, res) => {
  const { url, method } = req;
  if (url == "/addUser" && method == "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      body = JSON.parse(body);
      const { email } = body;
      const user = users.find((value) => {
        return email === value.email;
      });
      if (user) {
        res.writeHead(409, { "content-type": "text/plain" });
        res.write("Email already exists.");
        return res.end();
      }
      const newId = Date.now().toString();
      const newUser = { id: newId, ...body };
      users.push(newUser);
      fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
      res.writeHead(201, { "content-type": "application/json" });
      res.write("User added successfully.");
      return res.end();
    });
  } else if (url.includes("updateUser") && method == "PATCH") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      body = JSON.parse(body);
      const { name, age, email } = body;
      const id = url.split("/")[2];
      const userId = users.find((value) => {
        return value.id == id;
      });
      if (userId == undefined) {
        res.writeHead(404, { "content-type": "text/plain" });
        res.write("User Id is Not Found");
        return res.end();
      }
      if (Object.prototype.hasOwnProperty.call(body, "email")) {
        const emailExists = users.find((value) => {
          return email === value.email && value.id != id;
        });
        if (emailExists) {
          res.writeHead(409, { "content-type": "text/plain" });
          res.write("Email already exists.");
          return res.end();
        }
      }
      if (Object.prototype.hasOwnProperty.call(body, "name"))
        userId.name = name;
      if (Object.prototype.hasOwnProperty.call(body, "age")) userId.age = age;
      if (Object.prototype.hasOwnProperty.call(body, "email"))
        userId.email = email;
      fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
      res.writeHead(200, { "content-type": "text/plain" });
      res.write("User updated successfully");
      return res.end();
    });
  } else if (url.includes("deleteUser") && method == "DELETE") {
    const id = url.split("/")[2];
    const userIndex = users.findIndex((value) => {
      return value.id == id;
    });
    if (userIndex == -1) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.write("User Id not found.");
      return res.end();
    }
    users.splice(userIndex, 1);
    fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
    res.writeHead(200, { "content-type": "text/plain" });
    res.write("User deleted successfully.");
    return res.end();
  } else if (url == "/getAllUsers" && method == "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify(users));
    return res.end();
  } else if (url.includes("getUser") && method == "GET") {
    const id = url.split("/")[2];
    const user = users.find((value) => {
      return value.id == id;
    });
    if (user == undefined) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.write("User not found.");
      return res.end();
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify(user));
    return res.end();
  } else {
    res.writeHead(404, { "content-type": "text/plain" });
    res.write("Invalid url or method");
    return res.end();
  }
});

server.listen(port, () => {
  console.log(`server is running on port:: ${port}`);
});

server.on("error", (err) => {
  console.log(err.message);
  if (err == "EADDRINUSE") {
    ++port;
    server.listen(port);
  }
});

/////////////////////////

// Part3: Node Internals

/*

1-

js has a runtime model based on an event loop, which is responsible for executing the code, collecting and processing events,
and executing queued sub-tasks. This model is quite different from models in other lang like C and Java. 

*/

/* 

2-

Node.js is single-threaded, but thanks to Libuv, it can handle concurrent operations without blocking the main thread. 
It's written in the C language.

*/

/*

3- 

# there are three places where we can schedule our async code to be executed later
1. timersOperations = [] => setTimeout, setInterval, setImmediate
2. longRunningOperations = [] => fs - crypto
3. osOperations = [] => http requests, dns

# event loop phases
1. check any timer ready to be executed (or finished) from timersOperations (setTimeout, setInterval)
2. check any timer longRunningOperations or osOperations finished
3. await (idle)
4. check any setImmediate from timersOperations
5. check any close events
6. next tick() => next iteration of event loop

 */

/*

4-

The event loop continuously checks the event queue and processes callbacks when the call stack is empty.
Event Loop Workflow:
1- Execute main program code (initial calls)
2- Add asynchronous operations to the event queue
3- When the main thread is free, handle those operations’ callbacks
4- Loop indefinitely 

 */

/*

5- 

libuv provides a fixed-size thread pool used by nodejs to run tasks so the JS thread stays responsive.
How to set the thread pool size: $env:UV_THREADPOOL_SIZE=8; node main.js (win powerShell)

*/

/*

6- 

Blocking: synchronous operations that hold the main JS thread until they complete,
preventing other JS from running.
Non-blocking: asynchronous operations, timers, network I/O that return immediately and
complete later via callbacks, promises, or events.

*/
