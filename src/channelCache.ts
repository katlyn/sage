import {
  AnyTextableChannel,
  Component,
  ComponentTypes,
  ContainerComponent,
  MediaGalleryComponent,
  Message,
  Uncached,
} from "oceanic.js";

export const lastImageCache = new Map<string, string>();

function isContainerComponent(c: Component): c is ContainerComponent {
  return c?.type === ComponentTypes.CONTAINER;
}

function isGalleryComponent(c: Component): c is MediaGalleryComponent {
  return c?.type === ComponentTypes.MEDIA_GALLERY;
}

export function imageMessageHandler(
  msg: Message<Uncached | AnyTextableChannel>,
) {
  let imageUrl: string | undefined = undefined;
  const firstAttachment = msg.attachments.first();
  if (firstAttachment === undefined) {
    const container = msg.components[0];
    if (!isContainerComponent(container)) {
      return false;
    }
    const gallery = container.components[0];
    if (!isGalleryComponent(gallery)) {
      return false;
    }

    imageUrl = gallery.items[0].media.url;
  } else {
    imageUrl = firstAttachment.proxyURL;
  }

  if (imageUrl === undefined) {
    return;
  }
  lastImageCache.set(msg.channelID, imageUrl);
}
