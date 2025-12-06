import {
  ImageMagick,
  initializeImageMagick,
  MagickFormat,
} from "@imagemagick/magick-wasm";

const wasm = await Deno.readFile(
  "./node_modules/@imagemagick/magick-wasm/dist/magick.wasm",
);
await initializeImageMagick(wasm);

const noop = <T>(arg: T) => arg;

export { ImageMagick, MagickFormat, noop };
