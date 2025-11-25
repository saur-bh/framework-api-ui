export class APILogger {
  private recentLogs: any[] = [];

  logRequest(
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: any,
  ) {
    const logEntry = { method, url, headers, body };
    this.recentLogs.push({ type: "Request Details", data: logEntry });
  }

  logResponse(statusCode: number, body?: any) {
    const logEntry = { statusCode, body };
    this.recentLogs.push({ type: "Response Details", data: logEntry });
  }

  info(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logEntry = data
      ? { timestamp, message, data }
      : { timestamp, message };
    this.recentLogs.push({ type: "Info", data: logEntry });
    console.log(`[INFO] ${message}`, data ? data : "");
  }

  warn(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logEntry = data
      ? { timestamp, message, data }
      : { timestamp, message };
    this.recentLogs.push({ type: "Warning", data: logEntry });
    console.warn(`[WARN] ${message}`, data ? data : "");
  }

  error(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logEntry = data
      ? { timestamp, message, data }
      : { timestamp, message };
    this.recentLogs.push({ type: "Error", data: logEntry });
    console.error(`[ERROR] ${message}`, data ? data : "");
  }

  logUIAction(action: string, element?: string, details?: any) {
    const timestamp = new Date().toISOString();
    const logEntry: any = { timestamp, action };
    if (element) logEntry.element = element;
    if (details) logEntry.details = details;
    this.recentLogs.push({ type: "UI Action", data: logEntry });
    console.log(
      `[UI] ${action}`,
      element ? `on ${element}` : "",
      details ? details : "",
    );
  }

  getRecentLogs() {
    const logs = this.recentLogs
      .map((log) => {
        return `===${log.type}===\n${JSON.stringify(log.data, null, 4)}`;
      })
      .join("\n\n");
    return logs;
  }

  clearLogs() {
    this.recentLogs = [];
  }
}
