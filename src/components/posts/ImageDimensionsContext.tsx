"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  findImageDimensions,
  type ImageDimensions,
  type ImageDimensionsMap,
} from "@/lib/extract-image-dimensions";

const ImageDimensionsContext = createContext<ImageDimensionsMap>(new Map());

export function ImageDimensionsProvider({
  children,
  dimensions,
}: {
  children: ReactNode;
  dimensions: ImageDimensionsMap;
}) {
  return (
    <ImageDimensionsContext.Provider value={dimensions}>
      {children}
    </ImageDimensionsContext.Provider>
  );
}

export function useImageDimensions(src: string): ImageDimensions | undefined {
  return findImageDimensions(useContext(ImageDimensionsContext), src);
}
