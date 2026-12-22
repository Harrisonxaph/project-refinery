import { useState } from "react";
export default function Offline() {
  const [status, say] = useState(""),
    [busy, wait] = useState(false);
  async function check(repair: boolean) {
    wait(true);
    try {
      const sw = (await navigator.serviceWorker.getRegistration())?.active;
      if (!sw) throw Error();
      const channel = new MessageChannel();
      const missing = await new Promise<number>((resolve, reject) => {
        const timer = setTimeout(reject, 30000);
        channel.port1.onmessage = (e) => {
          clearTimeout(timer);
          resolve(e.data);
        };
        sw.postMessage({ type: "offline-check", repair }, [channel.port2]);
      });
      channel.port1.close();
      say(
        missing === 0
          ? "All offline files are present."
          : missing > 0
            ? `Missing files · ${missing}. Connect and repair.`
            : "Cache inspection failed.",
      );
    } catch {
      say("Offline check unavailable. Reconnect and reload.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <h2>Offline readiness</h2>
      <p>
        Check this browser before going offline. Repair downloads missing files
        for the active version. It leaves your learning history alone.
      </p>
      <div className="actions">
        <button disabled={busy} onClick={() => check(false)}>
          Check offline files
        </button>
        <button disabled={busy} onClick={() => check(true)}>
          Repair missing files
        </button>
      </div>
      <p role="status">{busy ? "Checking files…" : status}</p>
      <h2>Keep your progress</h2>
      <p>
        Export learning from Learning Progress before clearing browser storage
        or switching devices. Import replaces your current learning history.
        Save experiments separately in each lab.
      </p>
      <p>
        To finish an update, close all Refinery tabs and reopen online. Then
        check offline files again.
      </p>
    </>
  );
}
