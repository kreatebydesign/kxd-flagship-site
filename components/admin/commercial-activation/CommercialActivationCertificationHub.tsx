import Link from "next/link";
import {
  commercialSurfaceCertifications,
  statusLabel,
  type CertificationStatus,
} from "@/lib/commercial-activation/surface-certification";

function statusClass(status: CertificationStatus): string {
  switch (status) {
    case "certified":
      return "kxd-cert-badge kxd-cert-badge--certified";
    case "conditional":
      return "kxd-cert-badge kxd-cert-badge--conditional";
    case "pending":
      return "kxd-cert-badge kxd-cert-badge--pending";
    default:
      return "kxd-cert-badge";
  }
}

export function CommercialActivationCertificationHub({
  meetingPrepLeadId,
}: {
  meetingPrepLeadId?: number;
}) {
  const surfaces = commercialSurfaceCertifications(meetingPrepLeadId);

  return (
    <section className="kxd-flagship-review-hub kxd-commercial-cert-hub" aria-labelledby="commercial-cert-heading">
      <h2 id="commercial-cert-heading" className="kxd-flagship-review-hub__title">
        Commercial activation certification
      </h2>
      <p className="kxd-flagship-review-hub__lede">
        Engineering status for isolated preview. Enable Flagship preview first. Founder visual approval and
        production authorization are separate gates.
      </p>
      <div className="kxd-commercial-cert-table-wrap">
        <table className="kxd-commercial-cert-table">
          <thead>
            <tr>
              <th scope="col">Surface</th>
              <th scope="col">Audience</th>
              <th scope="col">Status</th>
              <th scope="col">Open</th>
            </tr>
          </thead>
          <tbody>
            {surfaces.map((row) => (
              <tr key={row.id}>
                <td>
                  <span className="kxd-commercial-cert-table__label">{row.label}</span>
                  <span className="kxd-commercial-cert-table__note">{row.notes}</span>
                </td>
                <td>{row.audience}</td>
                <td>
                  <span className={statusClass(row.status)}>{statusLabel(row.status)}</span>
                </td>
                <td>
                  <Link href={row.path} className="kxd-flagship-btn">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="kxd-flagship-secondary-line" style={{ marginTop: "1rem" }}>
        Responsive captures: <code>docs/qa/flagship/responsive/</code> · Run{" "}
        <code>npm run verify:flagship-responsive-qa</code>
      </p>
    </section>
  );
}