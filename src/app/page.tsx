import { Hero } from "@/components/hero/Hero";
import { Navbar } from "@/components/hero/Navbar";
import { About } from "@/components/sections/About";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { cacheLife } from "next/cache";

/** Copyright year, read at render and cached so the page stays prerendered. */
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar variant="sticky" />
      <main>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer year={await getCurrentYear()} />
    </>
  );
}
