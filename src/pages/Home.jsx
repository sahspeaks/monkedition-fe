import { ToastContainer } from "react-toastify";
import HomeHero from "../components/home/HomeHero";
import {
  CategoryPills,
  GenderTiles,
  JustDropped,
  PromiseBand,
  RecentlyViewed,
  StaffPicks,
} from "../components/home/HomeSections";

function Home() {
  return (
    <div>
      <ToastContainer />
      <HomeHero />
      <CategoryPills />
      <JustDropped />
      <StaffPicks />
      <GenderTiles />
      <PromiseBand />
      <RecentlyViewed />
    </div>
  );
}

export default Home;
