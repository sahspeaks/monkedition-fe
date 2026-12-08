/** One customer review: name, stars, words, photos. */
function ReviewBox({ review }) {
  const stars = Math.max(0, Math.min(5, Math.round(Number(review.rating) || 0)));
  const name = review?.user?.firstName || "Customer";
  return (
    <article className="bg-canvas p-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-label uppercase">{name}</p>
        <p className="font-mono text-label tracking-[0.15em] text-accent" aria-label={`${stars} out of 5`}>
          {"★".repeat(stars)}
          <span className="text-line">{"★".repeat(5 - stars)}</span>
        </p>
      </div>
      {review.comment && <p className="mt-3 text-sm leading-relaxed">{review.comment}</p>}
      {review.photos?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.photos.map((url, index) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              <img
                src={url}
                alt={`${name}'s photo ${index + 1}`}
                loading="lazy"
                className="h-20 w-20 bg-photo object-cover"
              />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export default ReviewBox;
