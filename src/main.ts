import { Client } from "oceanic.js";
import handleCommand from "./commandHandler.ts";
import { imageMessageHandler } from "./channelCache.ts";
const client = new Client({
  auth: `Bot ${Deno.env.get("DISCORD_TOKEN")}`,
  gateway: {
    intents: ["ALL"],
  },
});

client.on("ready", async () => {
  console.log("Ready as", client.user.tag);
});

client.on("messageCreate", (msg) => {
  imageMessageHandler(msg);
  handleCommand(msg);
});

// if you do not add a listener for the error event, any errors will cause an UncaughtError to be thrown,
// and your process may be killed as a result.
client.on("error", (err) => {
  console.error("Something Broke!", err);
});

client.connect();
