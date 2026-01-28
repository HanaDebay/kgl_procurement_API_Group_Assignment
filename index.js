let http = require("http");
let fs = require("fs");

const server = http.createServer((req, res) => {
  console.log(req.url, req.method);

  switch (req.url) {
    case "/":
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.write("KGL Procurement API is running");
      res.end();
      break;

    case "/kgl/procurement":
      if (req.method === "GET") {
        fs.readFile("data.json", (err, data) => {
          if (err) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify([]));
          } else {
            try {
              const records = data.length ? JSON.parse(data) : [];
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify(records));
            } catch (error) {
              res.writeHead(500, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({ message: "Invalid data format in file" }),
              );
            }
          }
        });
      } else if (req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
          body += chunk.toString();
        });
        req.on("end", () => {
          try {
            body = JSON.parse(body);
            const { produceName, tonnage, cost } = body;
            if (!produceName || !tonnage || !cost) {
              res.writeHead(400, {
                "Content-Type": "application/json",
              });
              return res.end(
                JSON.stringify({ message: "Missing required fields" }),
              );
            }
            fs.readFile("data.json", (err, data) => {
              let records = [];
              if (!err && data.length) {
                records = JSON.parse(data);
              }
              const newRecord = {
                id: Date.now(),
                produceName,
                tonnage,
                cost,
                createdAt: new Date(),
              };
              records.push(newRecord);
              fs.writeFile(
                "data.json",
                JSON.stringify(records, null, 2),
                (err) => {
                  if (err) {
                    res.writeHead(500, {
                      "Content-Type": "application/json",
                    });
                    res.end(JSON.stringify({ message: "Failed to save data" }));
                  } else {
                    res.writeHead(201, {
                      "Content-Type": "application/json",
                    });
                    res.end(
                      JSON.stringify({
                        message: "Procurement record added successfully",
                        newRecord,
                      }),
                    );
                  }
                },
              );
            });
          } catch (error) {
            res.writeHead(400, {
              "Content-Type": "application/json",
            });
            res.end(JSON.stringify({ message: "Invalid JSON format" }));
          }
        });
      } else {
        res.writeHead(405, {
          "Content-Type": "application/json",
        });
        res.end(
          JSON.stringify({
            message: "Only GET and POST methods are allowed",
          }),
        );
      }
      break;
    default:
      res.writeHead(404, {
        "Content-Type": "application/json",
      });
      res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(3000, () => {
  console.log("Server is running successfully on port 3000");
});
