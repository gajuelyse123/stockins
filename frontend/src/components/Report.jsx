import { useState, useEffect } from 'react';
import { FileText, Search, Printer } from 'lucide-react';
import api from '../api';

function Report() {
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async (date) => {
    setLoading(true);
    try {
      const res = await api.get('/report/daily', { params: { date } });
      setReport(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await api.get('/report/all-items-summary');
      setSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReport(reportDate);
    fetchSummary();
  }, []);

  const handleDateChange = (e) => {
    const date = e.target.value;
    setReportDate(date);
    fetchReport(date);
  };

  const handlePrint = () => {
    window.print();
  };

  const totalReceived = report?.items?.reduce((sum, i) => sum + Number(i.total_received), 0) || 0;
  const totalIssued = report?.items?.reduce((sum, i) => sum + Number(i.total_issued), 0) || 0;
  const totalRemaining = report?.items?.reduce((sum, i) => sum + Number(i.remaining_stock), 0) || 0;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Daily Status Report</h1>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Printer className="w-5 h-5" />
          Print Report
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-gray-500" />
            <label className="text-sm font-medium text-gray-700">Select Date:</label>
          </div>
          <input
            type="date"
            value={reportDate}
            onChange={handleDateChange}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading report...</div>
        ) : report ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg text-center">
                <p className="text-sm text-blue-600 font-medium">Total Received</p>
                <p className="text-2xl font-bold text-blue-800">{totalReceived}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg text-center">
                <p className="text-sm text-orange-600 font-medium">Total Issued</p>
                <p className="text-2xl font-bold text-orange-800">{totalIssued}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg text-center">
                <p className="text-sm text-green-600 font-medium">Remaining Stock</p>
                <p className="text-2xl font-bold text-green-800">{totalRemaining}</p>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Items Report for {new Date(report.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">#</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Item Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total Received</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total Issued</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Remaining Stock</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.items.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                        No transactions found for this date
                      </td>
                    </tr>
                  ) : (
                    report.items.map((item, idx) => {
                      const remaining = Number(item.remaining_stock);
                      let statusColor = 'text-green-600 bg-green-50';
                      let statusText = 'In Stock';
                      if (remaining <= 0) {
                        statusColor = 'text-red-600 bg-red-50';
                        statusText = 'Out of Stock';
                      } else if (remaining < 10) {
                        statusColor = 'text-orange-600 bg-orange-50';
                        statusText = 'Low Stock';
                      }
                      return (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.itemname || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-800">{item.total_received}</td>
                          <td className="px-4 py-3 text-sm text-gray-800">{item.total_issued}</td>
                          <td className="px-4 py-3 text-sm font-bold text-gray-800">{remaining}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusColor}`}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-gray-500">Failed to load report</div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Overall Stock Summary (All Time)</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">#</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Item Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total Received</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total Issued</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Remaining Stock</th>
              </tr>
            </thead>
            <tbody>
              {summary.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                    No items found
                  </td>
                </tr>
              ) : (
                summary.map((item, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.itemname}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{item.total_received}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{item.total_issued}</td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-800">{item.remaining_stock}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Report;
