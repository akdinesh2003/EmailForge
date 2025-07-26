import { EmailForgePage } from '@/components/email-forge-page';
import { FloatingShapes } from '@/components/icons';

export default function Home() {
  return (
    <>
      <FloatingShapes />
      <main className="relative z-10 container mx-auto px-4 py-8 sm:py-12">
        <EmailForgePage />
      </main>
    </>
  );
}
