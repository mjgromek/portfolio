import { Activity } from "@/components/activity/activity";
import { Contact } from "@/components/contact/contact";
import { Footer } from "@/components/footer/footer";
import { Hero } from "@/components/hero/hero";
import { Nav } from "@/components/nav/nav";
import { Intro } from "@/components/preloader/intro";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { SelectedWork } from "@/components/work/selected-work";
import { WritingList } from "@/components/writing/writing-list";

export default function Home() {
  return (
    <>
      {/* First-visit intro (owner: hero-motion). First so its inline script runs before the nav and hero paint. */}
      <Intro />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <SelectedWork />
        <Activity />
        <Experience />
        <About />
        <WritingList />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
