import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";

// Replace this with your actual Google Sheet ID
const sheetID = "1BJiNAxTjMc-T9ZttvNlFRsC2YU9hW8jpBsk2VOyO-lk";

// Prices
const PRICE_SHARE = 8500;
const PRICE_PRIVATE = 16000;

// Fetch data from Google Sheet
function fetchSheetData(callback) {
  Tabletop.init({
    key: sheetID,
    simpleSheet: true,
    callback: function(data) {
      // Map your sheet columns to app keys
      const mappedData = data.map(row => {
        const start = new Date(row["Start Date"]);
        const expire = new Date(row["Expiry Date"]);
        const today = new Date();
        const daysLeft = Math.ceil((expire - today) / (1000 * 60 * 60 * 24));
        const status = daysLeft < 0 ? "Expired" : "Active";

        return {
          Email: row["Netflix Email"],
          Name: row["Customer Name"],
          Type: row["Account Type"],
          StartDate: row["Start Date"],
          ExpireDate: row["Expiry Date"],
          DaysLeft: daysLeft,
          Status: status,
          Note: row["Note"] || ""
        };
      });

      callback(mappedData);
    }
  });
}

function App() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    fetchSheetData(setCustomers); // populate customers on load
  }, []);

  // Calculate dashboard values
  const activeUsers = customers.filter(c => c.Status === "Active").length;
  const expiredUsers = customers.filter(c => c.Status === "Expired").length;
  const estMonthlyIncome = customers.reduce((sum, c) => {
    if (c.Status === "Active") {
      return sum + (c.Type === "Share" ? PRICE_SHARE : PRICE_PRIVATE);
    }
    return sum;
  }, 0);

  const expiringSoon = customers.filter(c => c.DaysLeft <= 7 && c.DaysLeft >= 0).length;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-white rounded shadow">
          <p>Active Users</p>
          <p className="text-xl font-bold">{activeUsers}</p>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <p>Expired Users</p>
          <p className="text-xl font-bold">{expiredUsers}</p>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <p>Expiring Soon (<=7 days)</p>
          <p className="text-xl font-bold">{expiringSoon}</p>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <p>Est. Monthly Income</p>
          <p className="text-xl font-bold">{estMonthlyIncome.toLocaleString()} Ks</p>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-2">Customers</h2>
      <table className="w-full table-auto bg-white rounded shadow">
        <thead>
          <tr>
            <th className="border px-2 py-1">Status</th>
            <th className="border px-2 py-1">Days Left</th>
            <th className="border px-2 py-1">Name</th>
            <th className="border px-2 py-1">Netflix Email</th>
            <th className="border px-2 py-1">Type</th>
            <th className="border px-2 py-1">Note</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c, i) => (
            <tr key={i}>
              <td className="border px-2 py-1">{c.Status}</td>
              <td className="border px-2 py-1">{c.DaysLeft}</td>
              <td className="border px-2 py-1">{c.Name}</td>
              <td className="border px-2 py-1">{c.Email}</td>
              <td className="border px-2 py-1">{c.Type}</td>
              <td className="border px-2 py-1">{c.Note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
