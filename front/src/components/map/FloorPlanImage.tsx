import { useMemo, useState } from "react";

type FloorPlanImageProps = {
  floorName: string;
  imageSrc: string | null | undefined;
  onLoad: (size: { width: number; height: number }) => void;
};

function resolveFloorImageSrc(imageSrc: string | null | undefined) {
  if (!imageSrc) {
    return null;
  }

  if (
    imageSrc.startsWith("http://") ||
    imageSrc.startsWith("https://") ||
    imageSrc.startsWith("blob:") ||
    imageSrc.startsWith("data:")
  ) {
    return imageSrc;
  }

  if (imageSrc.startsWith("/uploads/")) {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";
    return `${apiBaseUrl.replace(/\/$/, "")}${imageSrc}`;
  }

  return imageSrc;
}

export default function FloorPlanImage({ floorName, imageSrc, onLoad }: FloorPlanImageProps) {
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);
  const resolvedImageSrc = useMemo(() => resolveFloorImageSrc(imageSrc), [imageSrc]);
  const failed = resolvedImageSrc !== null && failedImageSrc === resolvedImageSrc;

  if (!resolvedImageSrc || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[rgba(14,19,26,0.55)] text-sm text-[var(--text-dim)]">
        도면 이미지를 업로드하면 이 영역에 표시됩니다.
      </div>
    );
  }

  return (
    <img
      src={resolvedImageSrc}
      alt={`${floorName} 도면`}
      className="h-full w-full object-contain"
      onLoad={(event) => {
        const image = event.currentTarget;
        onLoad({ width: image.naturalWidth, height: image.naturalHeight });
      }}
      onError={() => setFailedImageSrc(resolvedImageSrc)}
    />
  );
}
