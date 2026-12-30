"use client";

import Image, { type ImageProps } from "next/image";

interface IconProps extends Omit<ImageProps, "src" | "alt"> {
  src: string;
  alt: string;
}

export default function Icon({ src, alt, ...props }: IconProps) {
  return (
    <Image src={`/logos/${src}`} alt={alt} width={48} height={48} {...props} />
  );
}
