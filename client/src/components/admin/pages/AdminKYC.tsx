import React from 'react';

/**
 * Страница управления KYC
 */
const AdminKYC: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Управление KYC</h1>
      
      <div className="bg-[#1E2225] rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Запросы на верификацию</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-gray-400 text-sm border-b border-gray-800">
                <th className="text-left py-3 px-4">ID</th>
                <th className="text-left py-3 px-4">Пользователь</th>
                <th className="text-left py-3 px-4">Тип документа</th>
                <th className="text-left py-3 px-4">Статус</th>
                <th className="text-left py-3 px-4">Дата подачи</th>
                <th className="text-left py-3 px-4">Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">#45678</td>
                <td className="py-4 px-4 font-medium">crypto_whale</td>
                <td className="py-4 px-4">Паспорт</td>
                <td className="py-4 px-4">
                  <span className="bg-yellow-500 bg-opacity-20 text-yellow-500 px-2 py-1 rounded">Ожидает</span>
                </td>
                <td className="py-4 px-4">2023-05-01 09:25</td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                    <button className="text-green-500 hover:text-green-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">#45679</td>
                <td className="py-4 px-4 font-medium">new_investor</td>
                <td className="py-4 px-4">Водительское удостоверение</td>
                <td className="py-4 px-4">
                  <span className="bg-yellow-500 bg-opacity-20 text-yellow-500 px-2 py-1 rounded">Ожидает</span>
                </td>
                <td className="py-4 px-4">2023-04-30 18:12</td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                    <button className="text-green-500 hover:text-green-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">#45680</td>
                <td className="py-4 px-4 font-medium">trader95</td>
                <td className="py-4 px-4">Паспорт</td>
                <td className="py-4 px-4">
                  <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Одобрен</span>
                </td>
                <td className="py-4 px-4">2023-04-28 11:05</td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-800 hover:bg-[#262B30]">
                <td className="py-4 px-4">#45681</td>
                <td className="py-4 px-4 font-medium">big_investor</td>
                <td className="py-4 px-4">Идентификационная карта</td>
                <td className="py-4 px-4">
                  <span className="bg-red-500 bg-opacity-20 text-red-500 px-2 py-1 rounded">Отклонен</span>
                </td>
                <td className="py-4 px-4">2023-04-25 14:32</td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <button className="text-blue-500 hover:text-blue-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-400">Показано 4 из 8 запросов</div>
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

export default AdminKYC;
