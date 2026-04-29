import { useState } from "react";



export default function App(){
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
   
  async function handleFileUpload(e) {
  const file = e.target.files[0];

  if (!file) {
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    setLoading(true);
    setError("");
    setResult(null);

    const response = await fetch("http://localhost:3001/api/parse", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Upload failed");
    }

    setResult(data);
  } catch (err) {
    setError(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
}


  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Event Log Intelligence System</h1>

      <input type="file" accept=".log,.txt" onChange={handleFileUpload} />
      {loading && <p>Analyzing log file...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}



      {result?.summary && (
  <div style={{ display: "flex", gap: "16px", margin: "24px 0" }}>
    <StatCard label="Total Logs" value={result.summary.totalLogs} color="black" />
    <StatCard label="Errors" value={result.summary.errors} color="red" />
    <StatCard label="Warnings" value={result.summary.warnings} color="orange" />
    <StatCard label="Info" value={result.summary.info} color="green" />
  </div>
)}

   {result?.charts?.errorsPerService?.length > 0 && (
  <div style={{ margin: "24px 0" }}>
    <h2>Errors per Service</h2>
    <div style={{ display: "flex", alignItems: "flex-end", gap: "24px", height: "200px", padding: "16px", border: "1px solid #eee", borderRadius: "8px" }}>
      {result.charts.errorsPerService.map((item) => (
        <div key={item.service} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "13px" }}>{item.errors}</span>
          <div
            style={{
              width: "60px",
              height: `${Math.max(item.errors * 30, 12)}px`,
              background: "#E24B4A",
              borderRadius: "4px 4px 0 0"
            }}
          />
          <span style={{ fontSize: "12px" }}>{item.service}</span>
        </div>
      ))}
    </div>
  </div>
)}

        {result?.logsPreview?.length > 0 && (
  <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
    <thead>
      <tr>
        <th>Timestamp</th>
        <th>Level</th>
        <th>Service</th>
        <th>Message</th>
      </tr>
    </thead>
    <tbody>
      {result.logsPreview.map((log, i) => (
        <tr key={i} style={{ background: log.level === "ERROR" ? "#fff0f0" : log.level === "WARN" ? "#fffbe6" : "white" }}>
          <td>{log.timestamp}</td>
          <td>{log.level}</td>
          <td>{log.service}</td>
          <td>{log.message}</td>
        </tr>
      ))}
    </tbody>
  </table>
)}


        {result?.anomalies?.length > 0 && (
  <div style={{ margin: "24px 0" }}>
    <h2>Anomalies Detected ({result.anomalies.length})</h2>
    {result.anomalies.map((log, i) => (
      <div
        key={i}
        style={{
          padding: "12px 16px",
          marginBottom: "8px",
          background: "#fff0f0",
          borderLeft: "4px solid #E24B4A",
          borderRadius: "4px",
          color: "#333"
        }}
      >
        <strong>{log.service}</strong> - {log.timestamp}
        <p style={{ margin: "4px 0 0", fontSize: "13px" }}>{log.message}</p>
      </div>
    ))}
  </div>
   )}
  </div>
  );
}
        

function StatCard({ label, value, color }) {
  return (
    <div style={{ padding: "16px 24px", border: "1px solid #eee", borderRadius: "8px", textAlign: "center", flex: 1 }}>
      <p style={{ margin: 0, fontSize: "13px", color: "gray" }}>{label}</p>
      <p style={{ margin: "4px 0 0", fontSize: "28px", fontWeight: "bold", color }}>{value}</p>
    </div>
  );
}