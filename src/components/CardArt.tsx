import { cardImageSrc } from "../lib/pictures";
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
  return <img className={`card-art ${size}`} src={cardImageSrc(card)} alt={alt ?? ""} />;
}
