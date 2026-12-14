import RequireAuth from "../../components/RequireAuth";
import PortalHeader from "../../components/PortalHeader";
import MobileProgram from "../../components/MobileProgram";

export default function Saved() {
  return (
    <RequireAuth>
      <PortalHeader />
      <main className="mx-auto max-w-xl p-4">
        <MobileProgram savedOnly />
      </main>
    </RequireAuth>
  );
}
