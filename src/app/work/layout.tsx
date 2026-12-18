import { Footer } from "@/components/footer/footer";
import { Nav } from "@/components/nav/nav";

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
