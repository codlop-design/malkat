"use client";

import { useState } from "react";

type VideoSectionProps = {
  src?: string | null;
};

export default function VideoSection({ src }: VideoSectionProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  if (!src || fallbackFailed) {
    return null;
  }

  const activeSrc = failedSrc === src ? "/video.mp4" : src;

  return (
    <section className="pt-12 pb-0">
      <video
        key={activeSrc}
        src={activeSrc}
        autoPlay
        muted
        loop
        playsInline
        onError={() => {
          if (activeSrc !== "/video.mp4") {
            setFailedSrc(src);
          } else {
            setFallbackFailed(true);
          }
        }}
        className="h-full w-full object-cover"
      />
    </section>
  );
}
