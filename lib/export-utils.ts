import { format } from "date-fns"

// Export to JSON
export function exportToJSON(data: any[], filename: string) {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${filename}_${format(new Date(), "yyyy-MM-dd")}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Export to CSV
export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          // Escape quotes and wrap in quotes if needed
          if (typeof value === "string" && (value.includes(",") || value.includes('"') || value.includes("\n"))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value ?? ""
        })
        .join(",")
    ),
  ]

  const csvString = csvRows.join("\n")
  const blob = new Blob([csvString], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${filename}_${format(new Date(), "yyyy-MM-dd")}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Export to Excel (XLSX format using a simple HTML table approach)
export function exportToExcel(data: any[], filename: string) {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  
  // Create HTML table for Excel
  let tableHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"></head><body>'
  tableHtml += '<table border="1">'
  
  // Headers
  tableHtml += "<tr>"
  headers.forEach((header) => {
    tableHtml += `<th style="background-color: #1E40AF; color: white;">${header}</th>`
  })
  tableHtml += "</tr>"
  
  // Data rows
  data.forEach((row) => {
    tableHtml += "<tr>"
    headers.forEach((header) => {
      const value = row[header]
      tableHtml += `<td>${value ?? ""}</td>`
    })
    tableHtml += "</tr>"
  })
  
  tableHtml += "</table></body></html>"

  const blob = new Blob([tableHtml], { type: "application/vnd.ms-excel" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${filename}_${format(new Date(), "yyyy-MM-dd")}.xls`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Export to PDF (using browser print)
export function exportToPDF(data: any[], filename: string, title: string) {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  
  // Create a printable HTML document
  let printHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #1E40AF; text-align: center; }
        .date { text-align: center; color: #666; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th { background-color: #1E40AF; color: white; padding: 10px; text-align: left; }
        td { border: 1px solid #ddd; padding: 8px; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .footer { margin-top: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <p class="date">Generated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
      <table>
        <thead>
          <tr>
            ${headers.map((h) => `<th>${h}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (row) =>
                `<tr>${headers.map((h) => `<td>${row[h] ?? ""}</td>`).join("")}</tr>`
            )
            .join("")}
        </tbody>
      </table>
      <div class="footer">Climbs Cares - Admin Report</div>
      <script>
        window.onload = function() {
          window.print();
          window.onafterprint = function() { window.close(); };
        };
      </script>
    </body>
    </html>
  `

  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(printHtml)
    printWindow.document.close()
  }
}

// Format data for export
export function formatAccomplishmentsForExport(accomplishments: any[]) {
  return accomplishments.map((a) => ({
    Title: a.title,
    Category: a.category,
    Description: a.description,
    Date: format(new Date(a.date), "MMMM d, yyyy"),
    Creator: a.creatorName || a.creator_name,
    Status: a.approved ? "Approved" : "Pending",
    Created: format(new Date(a.createdAt || a.created_at), "MMMM d, yyyy"),
  }))
}

export function formatUsersForExport(users: any[]) {
  return users.map((u) => ({
    Name: u.name,
    Email: u.email,
    Role: u.role,
    Status: u.verified || u.status === "approved" ? "Verified" : u.status,
    "Registered Date": format(new Date(u.createdAt), "MMMM d, yyyy"),
  }))
}

export function formatDonationsForExport(donations: any[]) {
  return donations.map((d) => ({
    "Donor Name": d.name,
    Email: d.email,
    Amount: `PHP ${d.amount.toLocaleString()}`,
    "Payment Method": d.paymentMethod,
    Date: format(new Date(d.createdAt), "MMMM d, yyyy"),
  }))
}
