import type { ClientTechnologyInventoryRow } from "@/lib/strategic-master-agreement/primal-v5/technology-inventory";

export function StrategicTechnologyCapabilityTable(props: { rows: ClientTechnologyInventoryRow[] }) {
  return (
    <div className="kxd-agreement-doc__tech-inventory">
      <p className="kxd-agreement-doc__tech-inventory-intro">
        The following table summarizes major technology capabilities within scope of this Agreement.
        Status reflects good-faith engineering assessment and is not a warranty of production
        readiness for every module.
      </p>
      <div className="kxd-agreement-doc__tech-table-wrap">
        <table className="kxd-agreement-doc__tech-table">
          <thead>
            <tr>
              <th scope="col">Capability</th>
              <th scope="col">Category</th>
              <th scope="col">Status</th>
              <th scope="col">Configuration</th>
            </tr>
          </thead>
          <tbody>
            {props.rows.map((row) => (
              <tr key={row.capability}>
                <td>{row.capability}</td>
                <td>{row.category}</td>
                <td>{row.status}</td>
                <td>{row.configuration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}