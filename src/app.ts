import express, {Request, Response} from "express";
import {chat} from "./chat";

const app = express();

app.use(express.json())

app.get("/", (req: Request, res: Response) => {
    res.send("Express + TypeScript Server");
});

app.post("/api/chat", chat);

app.use(express.static("public"));

app.listen(3000, () => {
    console.log("Running at http://localhost:3000");
});
