# robbery.exe dev server

A small Colyseus server for trying online play from the testing build on your
own computer. It is not the real game server (see `../PROTOCOL.md` for what it
skips).

```
cd testing/dev-server
npm install
npm start
```

Then open the testing page with `?server=ws://localhost:2567` added to the
address, and start a robbery.exe game. Open a second browser window (or
another computer on your network, using your computer's address) to see two
players.

Pages served over https can only reach a `wss://` server (localhost is the one exception browsers allow). For a public test
server, put it behind https (for example a Cloudflare tunnel).
