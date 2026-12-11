import { Ignition } from "@/components/ignition/Ignition";
import { Models } from "@/components/Models";
import { BookingForm } from "@/components/BookingForm";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Ignition />
        <Models />
        <BookingForm />
      </main>
      <Footer />
    </>
  );
}
