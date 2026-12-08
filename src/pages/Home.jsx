import HomeHero from "../components/home/HomeHero";
import {
  CategoryPills,
  GenderTiles,
  JustDropped,
  PromiseBand,
  RecentlyViewed,
} from "../components/home/HomeSections";

function Home() {
  return (
    <div>
      <HomeHero />
      <CategoryPills />
      <JustDropped />
      <GenderTiles />
      <PromiseBand />
      <RecentlyViewed index={2} />
    </div>
  );
}

export default Home;
