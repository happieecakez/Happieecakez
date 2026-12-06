import React from "react";

export interface NextImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  src: string;
  alt: string;
  width?: number | `${number}`;
  height?: number | `${number}`;
  fill?: boolean;
  priority?: boolean;
  quality?: number | `${number}`;
  sizes?: string;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
  unoptimized?: boolean;
}

const Image = React.forwardRef<HTMLImageElement, NextImageProps>(
  (
    {
      src,
      alt,
      width,
      height,
      fill = false,
      priority = false,
      quality: _quality,
      sizes,
      placeholder: _placeholder,
      blurDataURL: _blurDataURL,
      unoptimized: _unoptimized,
      className = "",
      style,
      loading,
      decoding,
      ...rest
    },
    ref
  ) => {
    const fillClasses = fill ? "absolute inset-0 w-full h-full" : "";
    const mergedClass = `${fillClasses} ${className}`.trim();

    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes}
        loading={loading ?? (priority ? "eager" : "lazy")}
        decoding={decoding ?? "async"}
        fetchPriority={priority ? "high" : undefined}
        className={mergedClass}
        style={style}
        {...rest}
      />
    );
  }
);

Image.displayName = "Image";

export default Image;
