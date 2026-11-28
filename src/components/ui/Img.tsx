import type { ComponentPropsWithRef } from "react";
import type { Photo } from "@/data/images";

interface Props extends Omit<ComponentPropsWithRef<"img">, "src" | "srcSet" | "alt"> {
  photo: Photo;
  priority?: boolean;
}

export function Img({ photo, priority, sizes = "100vw", className, ...rest }: Props) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={photo.srcSet ? sizes : undefined}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      className={className}
      {...rest}
    />
  );
}
