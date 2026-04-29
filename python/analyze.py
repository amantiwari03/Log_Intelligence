import json
import sys
import pandas as pd

def main():
    raw_input = sys.stdin.read().strip()

    if not raw_input:
        print(json.dumps({"Error":"No input Received"}))
        sys.exit(1)

    logs = json.loads(raw_input)

    if not isinstance(logs, list):
        print(json.dumps({"Error": "Expected a list of log objects"}))
        sys.exit(1)

    data = pd.DataFrame(logs)

    required_columns = ["timestamp", "level", "service", "message"]
    for column in required_columns:
        if column not in data.columns:
            data[column] = "UNKNOWN" 

    data = data[required_columns].fillna("UNKNOWN")
    data["timestamp"] = data["timestamp"].astype(str)
    data["level"] = data["level"].astype(str).str.upper()
    data["service"] = data["service"].astype(str)
    data["message"] = data["message"].astype(str)         

    summary = {
        "totalLogs": int(len(data)),
        "errors": int((data["level"] == "ERROR").sum()),
        "warnings": int((data["level"] == "WARN").sum()),
        "info": int((data["level"] == "INFO").sum())
    }

    errors_per_service = (
        data[data["level"] == "ERROR"]
        .groupby("service")
        .size()
        .reset_index(name="errors")
        .sort_values("errors", ascending=False)
        .to_dict(orient="records")
    )

    service_counts = data["service"].value_counts().to_dict()

    anomaly_mask = (data["level"] == "WARN") | (
        (data["level"] == "ERROR") &
        (data["service"].map(service_counts).fillna(0) > 3)
    )

    anomalies = data.loc[anomaly_mask, required_columns].to_dict(orient="records")
    logs_preview = data.head(20).to_dict(orient="records")

    result = {
        "summary": summary,
        "charts": {
            "errorsPerService": errors_per_service
        },
        "anomalies": anomalies,
        "logsPreview": logs_preview
    }

    print(json.dumps(result))


if __name__ == "__main__":
    main()