import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Package, AlertTriangle } from 'lucide-react';
import api from '../api';

function Dashboard() {
  const [stats, setStats] = useState({ totalStockIn: 0, totalStockOut: 0, totalItems: 0, lowStock: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [stockinRes, stockoutRes, summaryRes] = await Promise.all([
          api.get('/stockin'),
          api.get('/stockout'),
          api.get('/report/all-items-summary'),
        ]);
        const items = summaryRes.data;
        const totalStockIn = stockinRes.data.reduce((sum, r) => sum + Number(r.quantityin), 0);
        const totalStockOut = stockoutRes.data.reduce((sum, r) => sum + Number(r.quantityout), 0);
        const uniqueItems = [...new Set(stockinRes.data.map((r) => r.itemname))];
        const lowStockItems = items.filter((i) => Number(i.remaining_stock) < 10);
        setStats({
          totalStockIn,
          totalStockOut,
          totalItems: uniqueItems.length,
          lowStock: lowStockItems.length,
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Stock In',
      value: stats.totalStockIn,
      icon: TrendingUp,
      color: 'bg-blue-500',
      bg: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Total Stock Out',
      value: stats.totalStockOut,
      icon: TrendingDown,
      color: 'bg-orange-500',
      bg: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
    {
      title: 'Unique Items',
      value: stats.totalItems,
      icon: Package,
      color: 'bg-green-500',
      bg: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStock,
      icon: AlertTriangle,
      color: 'bg-red-500',
      bg: 'bg-red-50',
      textColor: 'text-red-600',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                </div>
                <div className={`${card.bg} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${card.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="/stockin"
            className="flex items-center gap-3 bg-blue-50 text-blue-700 p-4 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <TrendingUp className="w-5 h-5" />
            <span className="font-medium">Record Stock In</span>
          </a>
          <a
            href="/stockout"
            className="flex items-center gap-3 bg-orange-50 text-orange-700 p-4 rounded-lg hover:bg-orange-100 transition-colors"
          >
            <TrendingDown className="w-5 h-5" />
            <span className="font-medium">Record Stock Out</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
