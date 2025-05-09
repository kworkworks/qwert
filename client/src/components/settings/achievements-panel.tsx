import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, TrendingUp, Zap, Medal, Award } from 'lucide-react';

export default function AchievementsPanel() {
  const achievements = [
    {
      id: 1,
      name: 'Первая сделка',
      description: 'Совершите вашу первую сделку',
      icon: <Target className="w-6 h-6 text-[#36DE9A]" />,
      progress: 100,
      completed: true,
      reward: '50 бонусных баллов'
    },
    {
      id: 2,
      name: 'Серия побед',
      description: 'Выиграйте 5 сделок подряд',
      icon: <TrendingUp className="w-6 h-6 text-[#36DE9A]" />,
      progress: 60,
      completed: false,
      reward: '100 бонусных баллов'
    },
    {
      id: 3,
      name: 'Торговый эксперт',
      description: 'Совершите 100 сделок',
      icon: <Trophy className="w-6 h-6 text-[#36DE9A]" />,
      progress: 25,
      completed: false,
      reward: '500 бонусных баллов'
    },
    {
      id: 4,
      name: 'Быстрая реакция',
      description: 'Заключите сделку менее чем за 5 секунд',
      icon: <Zap className="w-6 h-6 text-[#36DE9A]" />,
      progress: 100,
      completed: true,
      reward: '75 бонусных баллов'
    },
    {
      id: 5,
      name: 'Турнирный боец',
      description: 'Примите участие в 5 торговых турнирах',
      icon: <Medal className="w-6 h-6 text-[#36DE9A]" />,
      progress: 40,
      completed: false,
      reward: '150 бонусных баллов'
    },
    {
      id: 6,
      name: 'Профессионал',
      description: 'Достигните общей прибыли в $1,000',
      icon: <Award className="w-6 h-6 text-[#36DE9A]" />,
      progress: 10,
      completed: false,
      reward: '1000 бонусных баллов'
    }
  ];

  return (
    <motion.div 
      className="space-y-4"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
    >
      <p className="text-gray-400 text-sm mb-4">
        Выполняйте достижения и получайте награды. Отслеживайте свой прогресс и открывайте новые уровни.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.map((achievement) => (
          <motion.div
            key={achievement.id}
            className={`${achievement.completed 
              ? 'bg-[#172A24] border-[#36DE9A]/30' 
              : 'bg-[#172124] border-[#1D292D]'} 
              p-4 rounded-lg border`}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { 
                opacity: 1, 
                y: 0,
                transition: { type: "spring", stiffness: 100 }
              }
            }}
          >
            <div className="flex mb-3">
              <div className={`${achievement.completed 
                ? 'bg-[#36DE9A]/20' 
                : 'bg-[#1A2428]'} 
                p-3 rounded-md mr-4`}>
                {achievement.icon}
              </div>
              <div>
                <h3 className="text-white font-medium">{achievement.name}</h3>
                <p className="text-gray-400 text-sm mt-1">{achievement.description}</p>
              </div>
            </div>
            
            <div className="mt-3">
              <div className="flex justify-between mb-1">
                <span className="text-xs text-gray-400">Прогресс</span>
                <span className="text-xs text-gray-300">{achievement.progress}%</span>
              </div>
              <div className="w-full bg-[#1A2428] rounded-full h-2">
                <div 
                  className={`${achievement.completed ? 'bg-[#36DE9A]' : 'bg-[#3387FF]'} h-2 rounded-full`} 
                  style={{ width: `${achievement.progress}%` }}
                ></div>
              </div>
            </div>
            
            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-gray-400">
                Награда: <span className="text-[#36DE9A]">{achievement.reward}</span>
              </div>
              {achievement.completed && (
                <div className="text-xs text-white bg-[#36DE9A] px-2 py-1 rounded-full">
                  Выполнено
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="flex justify-between items-center mt-6 p-4 bg-[#172124] rounded-lg border border-[#1D292D]">
        <div>
          <h3 className="text-white font-medium">Общее количество бонусных баллов</h3>
          <p className="text-gray-400 text-sm mt-1">Используйте бонусные баллы для получения наград</p>
        </div>
        <div className="text-xl font-bold text-[#36DE9A]">
          125
        </div>
      </div>
      
      <button className="w-full mt-6 py-3 px-4 bg-[#3387FF] hover:bg-[#2575E5] text-white font-medium rounded-lg transition duration-300">
        Обменять бонусные баллы
      </button>
    </motion.div>
  );
}