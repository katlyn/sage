import { ImageMagick, MagickFormat } from "./magick.ts";
import { Buffer } from "node:buffer";
import type { IMagickImageCollection } from "@imagemagick/magick-wasm";
import { imageCommand } from "./util.ts";
import { Command, number } from "clay/mod.ts";

const MIN_DELAY = 2;

/** Adjust all delays of a gif to be scaled uniformly by the given factor */
function uniformTransform(factor: number) {
  return (collection: IMagickImageCollection) => {
    if (
      factor < 1 &&
      collection.every((frame) => frame.animationDelay === MIN_DELAY)
    ) {
      return null;
    }

    collection.forEach((i) => {
      i.animationDelay = Math.max(
        i.animationDelay * factor,
        MIN_DELAY,
      );
    });
    return collection;
  };
}

/** Adjust the FPS of a gif to average at the target rate */
function targetAverageTransform(target: number) {
  return (collection: IMagickImageCollection) => {
    const averageDelay =
      collection.reduce((acc, f) => acc += f.animationDelay, 0) /
      collection.length;
    const delayProportion = target / averageDelay;
    return uniformTransform(delayProportion)(collection);
  };
}

function transformGif(
  buffer: Uint8Array<ArrayBuffer>,
  ...transforms: Array<
    (c: IMagickImageCollection) => IMagickImageCollection | null
  >
) {
  return ImageMagick.readCollection(
    buffer,
    (gifCollection) => {
      let result: IMagickImageCollection | null = gifCollection;
      for (const transform of transforms) {
        result = transform(result);
        if (result === null) return null;
      }
      return result.write(MagickFormat.Gif, Buffer.from);
    },
  );
}

export const speedFastCommand = imageCommand((_, imageBytes) => {
  const image = transformGif(imageBytes, uniformTransform(0.5));
  if (image === null) return "gif is already at top speed!!";
  return {
    files: [{ contents: image, name: "slow.gif" }],
  };
});

export const speedSlowCommand = imageCommand((_, imageBytes) => {
  const image = transformGif(imageBytes, uniformTransform(2));
  if (image === null) return "something went wrong °^o";
  return {
    files: [{ contents: Buffer.from(image), name: "slow.gif" }],
  };
});

export const speedDelayCommand = imageCommand((msg, imageBytes) => {
  const cmd = new Command(
    "Adjust the frames of a gif to have the provided average delay.",
  )
    .required(number, "target_delay", {
      flags: [],
      description: "Target average delay in miliseconds.",
    });
  const args = cmd.parse(msg.content.split(/\s+/).slice(1));
  const image = transformGif(
    imageBytes,
    targetAverageTransform(args.target_delay),
  );
  if (image === null) return "something went wrong °^o";
  return {
    files: [{ contents: Buffer.from(image), name: "slow.gif" }],
  };
});

export const speedFpsCommand = imageCommand((msg, imageBytes) => {
  const cmd = new Command(
    "Adjust the speed of a gif to have the target framerate. Note: cannot do fps with more than millisecond precision, or more than 50 frames per second.",
  )
    .required(number, "target_fps", {
      flags: [],
      description: "Target average delay in miliseconds.",
    });
  const args = cmd.parse(msg.content.split(/\s+/).slice(1));
  const image = transformGif(
    imageBytes,
    targetAverageTransform(100 / args.target_fps),
  );
  if (image === null) return "something went wrong °^o";
  return {
    files: [{ contents: Buffer.from(image), name: "slow.gif" }],
  };
});
