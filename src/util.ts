import { AnyTextableChannel, Message } from "oceanic.js";
import { CommandHandler, CommandReturn } from "./commandHandler.ts";
import { lastImageCache } from "./channelCache.ts";

export type Awaitable<T> = T | PromiseLike<T>;

export function imageCommand(
  handler: (
    msg: Message<AnyTextableChannel>,
    image: Uint8Array<ArrayBuffer>,
  ) => CommandReturn,
): CommandHandler {
  return async (msg) => {
    const imgUrl = lastImageCache.get(msg.channelID);
    if (imgUrl === undefined) {
      return "i can't fine the last image in this channel :<";
    }

    msg.channel.sendTyping();

    const imgReq = await fetch(imgUrl);
    if (!imgReq.ok) {
      return `Unable to download image: [${imgReq.status}] ${imgReq.statusText}`;
    }

    return handler(msg, await imgReq.bytes());
  };
}
