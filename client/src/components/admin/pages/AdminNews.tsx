import React from 'react';

/**
 * Страница управления новостями
 */
const AdminNews: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Управление новостями</h1>
      
      <div className="flex justify-between mb-4">
        <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Добавить новость
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1E2225] rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">Обновление торговой платформы</h3>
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
            </div>
            <div className="text-gray-300 mb-3 line-clamp-3">
              Мы рады сообщить о выходе новой версии нашей торговой платформы. В этом обновлении мы добавили новые индикаторы, улучшили производительность и добавили новые активы для торговли.
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>30.04.2023</span>
              <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Опубликовано</span>
            </div>
          </div>
        </div>
        
        <div className="bg-[#1E2225] rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">Новые криптовалюты на платформе</h3>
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
            </div>
            <div className="text-gray-300 mb-3 line-clamp-3">
              Мы добавили новые криптовалюты для торговли на нашей платформе. Теперь вы можете торговать Solana (SOL), Cardano (ADA), Avalanche (AVAX) и другими популярными альткоинами.
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>28.04.2023</span>
              <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Опубликовано</span>
            </div>
          </div>
        </div>
        
        <div className="bg-[#1E2225] rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">Запуск программы лояльности</h3>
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
            </div>
            <div className="text-gray-300 mb-3 line-clamp-3">
              Мы рады объявить о запуске нашей новой программы лояльности. Теперь за каждую сделку вы будете получать очки лояльности, которые можно обменять на различные вознаграждения.
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>25.04.2023</span>
              <span className="bg-yellow-500 bg-opacity-20 text-yellow-500 px-2 py-1 rounded">Черновик</span>
            </div>
          </div>
        </div>
        
        <div className="bg-[#1E2225] rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">Обновление мобильного приложения</h3>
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
            </div>
            <div className="text-gray-300 mb-3 line-clamp-3">
              Мы выпустили новую версию нашего мобильного приложения для iOS и Android. Теперь вы можете использовать все функции нашей платформы на ходу с еще более удобным интерфейсом.
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>22.04.2023</span>
              <span className="bg-green-500 bg-opacity-20 text-green-500 px-2 py-1 rounded">Опубликовано</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 flex justify-center">
        <div className="flex gap-2">
          <button className="bg-[#384145] px-3 py-1 rounded text-sm">Назад</button>
          <button className="bg-[#384145] px-3 py-1 rounded text-sm text-blue-400">1</button>
          <button className="bg-[#384145] px-3 py-1 rounded text-sm">2</button>
          <button className="bg-[#384145] px-3 py-1 rounded text-sm">3</button>
          <button className="bg-[#384145] px-3 py-1 rounded text-sm">Вперед</button>
        </div>
      </div>
    </div>
  );
};

export default AdminNews;
