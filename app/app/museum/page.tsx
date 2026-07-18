import { MuseumShell } from "@/components/museum/museum-shell";
import { RoomThresholds } from "@/components/museum/room-threshold";
import { TourReceipt } from "@/components/museum/tour-receipt";

export default function RejectedMuseumArchive() {
  return (
    <MuseumShell room="lobby" actor="YOU" provenanceLabel="Rejected prototype archive"
      director={{ prompt: "This earlier museum remains available while the Curiosity Engine is built.",
        why: "Its tested engines and evidence remain useful; its primary experience was rejected during first-hand testing." }}>
      <section className="lobby-intro" aria-labelledby="museum-title">
        <span>EARLIER PROTOTYPE · PRESERVED</span>
        <h1 id="museum-title">The Museum of Testable Answers</h1>
        <p>This route preserves the working prototype without presenting it as the new product.</p>
      </section>
      <RoomThresholds />
      <TourReceipt />
    </MuseumShell>
  );
}
