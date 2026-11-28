// A buyer's own review of a product. Only someone whose order arrived sees it.
import { useEffect, useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { useAuth } from "../context/NewAuthContext";
import { getMyReview, saveMyReview, uploadReviewPhoto } from "../api/catalog";
import BracketButton from "./ui/BracketButton";

const MAX_PHOTOS = 3;

const ReviewForm = ({ productId }) => {
  const { user } = useAuth();
  const [canReview, setCanReview] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id || !productId) return;
    getMyReview(productId)
      .then(({ canReview: allowed, review }) => {
        setCanReview(allowed);
        if (review) {
          setRating(review.rating);
          setComment(review.comment ?? "");
          setPhotos(review.photos ?? []);
          setHidden(review.status === "HIDDEN");
        }
      })
      .catch(() => setCanReview(false));
  }, [user?._id, productId]);

  if (!canReview) return null;

  const addPhotos = async (files) => {
    setUploading(true);
    setError("");
    try {
      const urls = [];
      for (const file of [...files].slice(0, MAX_PHOTOS - photos.length)) {
        urls.push(await uploadReviewPhoto(productId, file));
      }
      setPhotos((current) => [...current, ...urls]);
    } catch (err) {
      setError(err.message || "Could not upload that photo.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError("Please choose a rating.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await saveMyReview(productId, { rating, comment: comment.trim(), photos });
      setMessage("Thanks! Your review is saved and will show here shortly.");
    } catch (err) {
      setError(err.message || "Could not save your review. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-6 space-y-4 border border-ink p-5">
      <p className="label">Your review</p>
      {hidden && <p className="font-mono text-[0.6875rem] uppercase text-muted">Our team has hidden this review from the shop.</p>}
      <div className="flex gap-1" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            aria-pressed={rating === value}
            onClick={() => setRating(value)}
            className={`grid h-tap w-9 place-items-center text-2xl leading-none ${value <= rating ? "text-accent" : "text-line hover:text-muted"}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        aria-label="Your comment"
        rows={3}
        maxLength={1000}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What did you think of it?"
        className="w-full border border-line bg-canvas px-3 py-2 text-ink placeholder:text-muted focus:border-ink focus:outline-none"
      />
      <div>
        <p className="label mb-2 text-muted">Add photos (up to {MAX_PHOTOS})</p>
        <div className="flex flex-wrap gap-2">
          {photos.map((url, index) => (
            <span key={url} className="relative">
              <img src={url} alt={`Your photo ${index + 1}`} className="h-16 w-16 bg-photo object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => setPhotos(photos.filter((photo) => photo !== url))}
                className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-ink bg-canvas"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {photos.length < MAX_PHOTOS && (
            <button
              type="button"
              aria-label="Add photos"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="flex h-16 w-16 items-center justify-center border border-dashed border-ink text-ink hover:text-accent disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          hidden
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => {
            addPhotos(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p role="alert" className="font-mono text-label uppercase text-accent">{error}</p>}
      {message && <p role="status" className="font-mono text-label uppercase">{message}</p>}
      <BracketButton type="submit" variant="solid" disabled={busy || uploading}>
        {busy ? "Saving…" : "Save review"}
      </BracketButton>
    </form>
  );
};

export default ReviewForm;
