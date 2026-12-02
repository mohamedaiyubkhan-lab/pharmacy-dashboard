import { recentSales } from "../data/dashboardData";

function RecentSales() {
  return (
    <div className="table-card">
      <div className="section-heading">
        <div>
          <h3>Recent Sales</h3>
          <p>Latest pharmacy transactions</p>
        </div>

        <button className="view-button">View All</button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Medicine</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {recentSales.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.id}</td>
                <td>{sale.customer}</td>
                <td>{sale.medicine}</td>
                <td>{sale.amount}</td>
                <td>
                  <span
                    className={`status ${
                      sale.status === "Completed" ? "completed" : "pending"
                    }`}
                  >
                    {sale.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentSales;