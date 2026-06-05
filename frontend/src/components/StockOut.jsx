import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, X } from 'lucide-react';
import api from '../api';

function StockOut() {
  const [records, setRecords] = useState([]);
  const [stockInItems, setStockInItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    stockInId: '',
    stockoutDate: new Date().toISOString().slice(0, 10),
    quantityout: '',
  });

  const fetchRecords = async () => {
    try {
      const params = search ? { search } : {};
      const res = await api.get('/stockout', { params });
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStockInItems = async () => {
    try {
      const res = await api.get('/stockin');
      setStockInItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/stockout/${editing.stockoutId}`, form);
      } else {
        await api.post('/stockout', form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ stockInId: '', stockoutDate: new Date().toISOString().slice(0, 10), quantityout: '' });
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (record) => {
    setEditing(record);
    setForm({
      stockInId: record.stockInId,
      stockoutDate: record.stockoutDate.slice(0, 10),
      quantityout: record.quantityout,
    });
    setShowForm(true);
    fetchStockInItems();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try {
      await api.delete(`/stockout/${id}`);
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleAddNew = () => {
    setEditing(null);
    setForm({ stockInId: '', stockoutDate: new Date().toISOString().slice(0, 10), quantityout: '' });
    setShowForm(true);
    fetchStockInItems();
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm({ stockInId: '', stockoutDate: new Date().toISOString().slice(0, 10), quantityout: '' });
  };

  const getStockInQty = (id) => {
    const item = stockInItems.find((s) => s.stockinId === Number(id));
    return item ? item.quantityin : 0;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Stock Out Records</h1>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Stock Out
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
          placeholder="Search by item name or date..."
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editing ? 'Edit Stock Out' : 'New Stock Out'}</h2>
              <button onClick={cancelForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock In Reference *</label>
                <select
                  value={form.stockInId}
                  onChange={(e) => setForm({ ...form, stockInId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select item</option>
                  {stockInItems.map((item) => (
                    <option key={item.stockinId} value={item.stockinId}>
                      {item.itemname} (Qty: {item.quantityin}) - {new Date(item.stockindate).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
              {form.stockInId && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Available quantity: <span className="font-bold text-gray-800">{getStockInQty(form.stockInId)}</span>
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Out *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.quantityout}
                    onChange={(e) => setForm({ ...form, quantityout: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={form.stockoutDate}
                    onChange={(e) => setForm({ ...form, stockoutDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-orange-600 text-white py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
                >
                  {editing ? 'Update' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={cancelForm}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">#</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Item</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Qty Out</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total Out</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Recorded By</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                    No stock out records found
                  </td>
                </tr>
              ) : (
                records.map((record, idx) => (
                  <tr key={record.stockoutId} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{record.itemname || 'Unknown'}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{record.quantityout}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{record.totalquantityout}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(record.stockoutDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{record.userName}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(record)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(record.stockoutId)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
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

export default StockOut;
