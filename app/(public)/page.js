import { LandingMotionProvider } from "@/components/motion/LandingMotionProvider";
import { Benefits } from "@/components/sections/Benefits";
import { CTA } from "@/components/sections/CTA";
import { Faq } from "@/components/sections/Faq";
import { Features } from "@/components/sections/Features";
import { Hero } from "@/components/sections/Hero";
import { Roadmap } from "@/components/sections/Roadmap";
import { RoleAccess } from "@/components/sections/RoleAccess";
import { Solutions } from "@/components/sections/Solutions";

export default function Home() {
  return (
    <LandingMotionProvider>
      <Hero />
      <Features />
      <RoleAccess />
      <Roadmap />
      <Benefits />
      <Solutions />
      <Faq />
      <CTA />
    </LandingMotionProvider>
  );
}
