import {
  AnyTextableChannel,
  CreateMessageOptions,
  Message,
  Uncached,
} from "oceanic.js";
import {
  speedDelayCommand,
  speedFastCommand,
  speedFpsCommand,
  speedSlowCommand,
} from "./speed.ts";
import { Awaitable } from "./util.ts";
import { ArgumentError, HelpError } from "clay/src/error.ts";

export type CommandReturn = Awaitable<void | string | CreateMessageOptions>;
export type CommandArgs = [Message<AnyTextableChannel>];
export type CommandHandler = (...args: CommandArgs) => CommandReturn;

const commands: Record<string, CommandHandler> = {
  fast: speedFastCommand,
  slow: speedSlowCommand,
  delay: speedDelayCommand,
  fps: speedFpsCommand,
};

function isCachedMessage(
  msg: Message<Uncached | AnyTextableChannel>,
): msg is Message<AnyTextableChannel> {
  return msg.channel !== undefined;
}

function isCmdKey(msg: string): msg is keyof typeof commands {
  return Object.keys(commands).includes(msg);
}

export default async function handleCommand(
  msg: Message<Uncached | AnyTextableChannel>,
) {
  if (!isCachedMessage(msg)) return;
  if (!msg.content.startsWith(",")) return;

  const msgContent = msg.content.substring(1);
  const cmdString = msgContent.trim().toLowerCase().split(/\s+/)[0];
  if (!isCmdKey(cmdString)) return;
  const command = commands[cmdString];

  try {
    const result = await command(msg);

    if (!result) return;
    if (typeof result === "string") {
      msg.channel.createMessage({ content: result });
      return;
    }
    msg.channel.createMessage(result);
  } catch (err) {
    if (err instanceof ArgumentError || err instanceof HelpError) {
      msg.channel.createMessage({ content: err.message });
      return;
    }
    throw err;
  }
}
