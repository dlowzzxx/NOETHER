import type { Metadata } from "next";
import { MuseumShell } from "@/components/museum/museum-shell";
import { RoomThresholds } from "@/components/museum/room-threshold";
import { TourReceipt } from "@/components/museum/tour-receipt";

export const metadata: Metadata = {
  title: "NOETHER — The Museum of Testable Answers",
  description:
    "Predict before reveal in four interactive rooms where learner, GPT, model, and evidence remain visibly separate.",
};

export default function MuseumLobby() {
  return (
    <MuseumShell
      room="lobby"
      actor="YOU"
      provenanceLabel="Museum constitution"
      director={{
        prompt: "Choose a room, or let the guided tour set the sequence.",
        why: "Every room repeats one move: predict first, reveal the model, then keep the difference.",
      }}
    >
      <section className="lobby-intro" aria-labelledby="museum-title">
        <span>AN INTERACTIVE SCIENCE MUSEUM</span>
        <h1 id="museum-title">Make a prediction before the machine gets to persuade you.</h1>
        <p>
          Four rooms keep <b>your judgment</b>, <b>GPT-5.6 proposals</b>, <b>deterministic models</b>,
          and <b>named evidence</b> from impersonating one another.
        </p>
      </section>
      <RoomThresholds />
      <TourReceipt />
    </MuseumShell>
  );
}
