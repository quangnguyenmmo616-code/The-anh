import { useEffect, useState } from "react";
import { cardImageSrc, fallbackPhoto, resolveCardPhoto } from "../lib/pictures";
import type { Flashcard } from "../lib/types";

export function CardArt({
  card,
  size = "md",
  alt,
}: {
  card: Flashcard;
  size?: "sm" | "md" | "lg";
  alt?: string;
}) {
  const [src, setSrc] = useState(() => cardImageSrc(card));

  useEffect(() => {
    let live = true;
    setSrc(cardImageSrc(card));
    void resolveCardPhoto(card).then((url) => {
      if (live) setSrc(url);
    });
    return () => {
      live = false;
    };
  }, [card.front, card.image, card.id]);

  return (
    <img
      className={`card-art ${size}`}
      src={src}
      alt={alt ?? card.front}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setSrc(fallbackPhoto(card.front))}
    />
  );
}
