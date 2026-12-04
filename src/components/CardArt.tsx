import { useEffect, useState } from "react";
import { cardImageSrc, fallbackPhoto, resolveCardPhoto } from "../lib/pictures";
import type { Flashcard } from "../lib/types";
import { cardWord } from "../lib/vocab";

export function CardArt({
  card,
  size = "md",
  alt,
}: {
  card: Flashcard;
  size?: "sm" | "md" | "lg";
  alt?: string;
}) {
  const word = cardWord(card) || card.front;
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
  }, [word, card.image, card.id]);

  return (
    <img
      className={`card-art ${size}`}
      src={src}
      alt={alt ?? word}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setSrc(fallbackPhoto(word))}
    />
  );
}
