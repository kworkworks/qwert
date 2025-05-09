import React from 'react';

/**
 * Страница управления активами
 */
const AdminAssets: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Управление активами</h1>
      
      <div className="bg-[#1E2225] rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Список активов</h2>
        
        <div className="flex justify-between mb-4">
          <div className="flex gap-2">
            <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded">
              Добавить актив
            </button>
            <button className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
              Обновить цены
            </button>
          </div>
          
          <div className="relative">
            <input
              type="text"
              placeholder="Поиск актива..."
              className="bg-[#384145] text-white px-4 py-2 rounded pl-8 w-64"
            />
            <svg
              className="w-4 h-4 absolute left-2 top-3 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              ></path>
            </svg>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-gray-400 text-sm border-b border-gray-800">
                <th className="text-left py-3 px-4">Название</th>
                <th className="text-left py-3 px-4">Символ</th>
                <th className="text-left py-3 px-4">Текущая цена</th>
                <th className="text-left py-3 px-4">Изменение (24ч)</th>
                <th className="text-left py-3 px-4">Статус</th>
                <th className="text-left py-3 px-4">Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">Bitcoin</td>
                <td className="py-4 px-4">BTC/USD</td>
                <td className="py-4 px-4">$63,482.45</td>
                <td className="py-4 px-4 text-green-500">+2.34%</td>
                <td className="py-4 px-4">
                  <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Активен</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">Ethereum</td>
                <td className="py-4 px-4">ETH/USD</td>
                <td className="py-4 px-4">$3,285.20</td>
                <td className="py-4 px-4 text-red-500">-1.20%</td>
                <td className="py-4 px-4">
                  <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Активен</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">XRP</td>
                <td className="py-4 px-4">XRP/USD</td>
                <td className="py-4 px-4">$0.5421</td>
                <td className="py-4 px-4 text-green-500">+3.75%</td>
                <td className="py-4 px-4">
                  <span className="bg-red-500 bg-opacity-20 text-red-500 px-2 py-1 rounded">Отключен</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-400">Показано 3 из 24 активов</div>
          <div className="flex gap-2">
            <button className="bg-[#384145] px-3 py-1 rounded text-sm">Назад</button>
            <button className="bg-[#384145] px-3 py-1 rounded text-sm text-blue-400">1</button>
            <button className="bg-[#384145] px-3 py-1 rounded text-sm">2</button>
            <button className="bg-[#384145] px-3 py-1 rounded text-sm">Вперед</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAssets;
