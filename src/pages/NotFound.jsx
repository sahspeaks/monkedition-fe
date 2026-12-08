import { useCollections } from "../context/CollectionsContext";
import { shopAllPath } from "../lib/shopLinks";
import BracketButton from "../components/ui/BracketButton";

/** 404 (docs/STOREFRONT_PLAN.md §5 step 9). */
const NotFound = () => {
  const { CollectionsData } = useCollections();
  return (
    <div className="px-site flex min-h-[70vh] flex-col justify-center py-section">
      <p className="label text-muted">Error 404</p>
      <h1 className="mt-6 font-display text-[clamp(6rem,30vw,22rem)] uppercase leading-[0.85]">
        4<span className="text-accent">0</span>4
      </h1>
      <p className="mt-6 max-w-md text-muted">This page doesn&apos;t exist, or it moved. The shop is still right here.</p>
      <div className="-ml-2 mt-6 flex flex-wrap gap-x-6">
        <BracketButton to="/" variant="accent">
          Back to home
        </BracketButton>
        <BracketButton to={shopAllPath(CollectionsData) ?? "/"}>Shop all</BracketButton>
      </div>
    </div>
  );
};

export default NotFound;
