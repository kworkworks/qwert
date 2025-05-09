import { db } from './db';
import * as schema from '@shared/schema';
import { sql, and, eq } from 'drizzle-orm';
import { BackupManager } from './backup-manager';

/**
 * Сервис для работы с турнирами
 */
export class TournamentService {
  /**
   * Создает новый турнир
   * @param name Название турнира
   * @param description Описание турнира
   * @param startDate Дата начала
   * @param endDate Дата окончания
   * @param prizePool Призовой фонд
   * @param entryFee Плата за вход
   * @param maxParticipants Максимальное количество участников (опционально)
   * @returns ID созданного турнира или null в случае ошибки
   */
  static async createTournament(
    name: string,
    description: string,
    startDate: Date,
    endDate: Date,
    prizePool: number,
    entryFee: number,
    maxParticipants?: number
  ): Promise<number | null> {
    try {
      // Валидация входных данных
      if (startDate >= endDate) {
        throw new Error("Дата начала должна быть раньше даты окончания");
      }
      
      if (prizePool <= 0) {
        throw new Error("Призовой фонд должен быть положительным числом");
      }
      
      if (entryFee < 0) {
        throw new Error("Плата за вход не может быть отрицательной");
      }
      
      // Создаем турнир
      const result = await db.insert(schema.tournaments).values({
        name,
        description,
        startDate,
        endDate,
        prizePool,
        entryFee,
        maxParticipants,
        status: new Date() < startDate ? 'upcoming' : 'active',
      }).returning({id: schema.tournaments.id});
      
      if (result.length === 0) {
        throw new Error("Не удалось создать турнир");
      }
      
      console.log(`Создан новый турнир: ${name} (ID: ${result[0].id})`);
      return result[0].id;
    } catch (error) {
      console.error("Ошибка при создании турнира:", error);
      return null;
    }
  }
  
  /**
   * Регистрирует пользователя в турнире
   * @param userId ID пользователя
   * @param tournamentId ID турнира
   * @returns Успешность операции
   */
  static async registerUserForTournament(userId: number, tournamentId: number): Promise<boolean> {
    try {
      // Проверяем существование турнира и его статус
      const tournament = await db.query.tournaments.findFirst({
        where: (tournaments, { eq }) => eq(tournaments.id, tournamentId)
      });
      
      if (!tournament) {
        throw new Error(`Турнир с ID ${tournamentId} не найден`);
      }
      
      if (tournament.status !== 'upcoming' && tournament.status !== 'active') {
        throw new Error(`Регистрация на турнир ${tournament.name} закрыта`);
      }
      
      // Проверяем, не зарегистрирован ли пользователь уже
      const existingParticipant = await db.query.tournamentParticipants.findFirst({
        where: (tp, { and, eq }) => and(
          eq(tp.tournamentId, tournamentId),
          eq(tp.userId, userId)
        )
      });
      
      if (existingParticipant) {
        throw new Error(`Пользователь уже зарегистрирован в этом турнире`);
      }
      
      // Проверяем, не достигнут ли лимит участников
      if (tournament.maxParticipants) {
        const participantsCount = await db.select({
          count: sql`count(*)`
        })
        .from(schema.tournamentParticipants)
        .where(eq(schema.tournamentParticipants.tournamentId, tournamentId));
        
        if (participantsCount[0].count >= tournament.maxParticipants) {
          throw new Error(`Достигнут лимит участников турнира`);
        }
      }
      
      // Проверяем баланс пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId),
        columns: {
          real_balance: true
        }
      });
      
      if (!user) {
        throw new Error(`Пользователь с ID ${userId} не найден`);
      }
      
      if (parseFloat(user.real_balance) < parseFloat(tournament.entryFee.toString())) {
        throw new Error(`Недостаточно средств для участия в турнире`);
      }
      
      // Снимаем плату за вход с реального баланса
      await db.update(schema.users)
        .set({
          real_balance: sql`${schema.users.real_balance} - ${tournament.entryFee}`,
          // Используем demo_balance для турнирных операций вместо отдельного поля
          active_tournament_id: tournamentId
        })
        .where(eq(schema.users.id, userId));
      
      // Создаем запись об участии
      await db.insert(schema.tournamentParticipants).values({
        tournamentId: tournamentId,
        userId: userId,
        profit: "0",
        rank: 0,
        joinedAt: new Date()
      });
      
      // Создаем резервную копию пользователя после изменения баланса
      await BackupManager.backupUser(userId);
      
      console.log(`Пользователь ${userId} зарегистрирован в турнире ${tournamentId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при регистрации пользователя ${userId} в турнире ${tournamentId}:`, error);
      return false;
    }
  }
  
  /**
   * Получает список активных турниров
   * @returns Массив активных турниров
   */
  static async getActiveTournaments() {
    try {
      const currentTime = new Date();
      
      // Получаем активные турниры
      const tournaments = await db.select()
        .from(schema.tournaments)
        .where(
          and(
            sql`${schema.tournaments.startDate} <= ${currentTime}`,
            sql`${schema.tournaments.endDate} >= ${currentTime}`,
            eq(schema.tournaments.status, 'active')
          )
        )
        .orderBy(sql`${schema.tournaments.prizePool} DESC`);
      
      // Удаляем все старые турниры из базы данных
      await db.delete(schema.tournaments)
        .where(
          eq(schema.tournaments.status, 'active')
        );
      
      // Создаем заново два типа турниров с фиксированным временем
      // Текущая дата и время
      const currentDate = new Date();
      
      // Ежедневный турнир заканчивается в полночь
      const tomorrowMidnight = new Date(currentDate);
      tomorrowMidnight.setDate(tomorrowMidnight.getDate() + 1);
      tomorrowMidnight.setHours(0, 0, 0, 0);
      
      // Ежечасный турнир заканчивается через час ровно
      const nextHour = new Date(currentDate);
      nextHour.setHours(nextHour.getHours() + 1);
      nextHour.setMinutes(0, 0, 0);
      
      // Создаем ежедневный бесплатный турнир
      const dailyTournament = await this.createTournament(
        "Ежедневный бесплатный турнир",
        "Бесплатный турнир для всех трейдеров с призовым фондом в $100. Доступен для всех пользователей без взноса. 3 призовых места!",
        currentDate,
        tomorrowMidnight,
        100, // призовой фонд $100
        0,   // бесплатный
        100  // до 100 участников
      );
      
      // Создаем ежечасный турнир со взносом 
      const hourlyTournament = await this.createTournament(
        "Ежечасный турнир",
        "Турнир длительностью в один час со взносом $1 и 10 призовыми местами. Начинается каждый час.",
        currentDate,
        nextHour,
        50, // призовой фонд $50
        1,  // взнос $1
        50  // до 50 участников
      );
      
      console.log(`Созданы турниры: Ежедневный (ID: ${dailyTournament}), Ежечасный (ID: ${hourlyTournament})`);
      
      // Получаем созданные турниры
      const updatedTournaments = await db.select()
        .from(schema.tournaments)
        .where(
          and(
            sql`${schema.tournaments.startDate} <= ${currentDate}`,
            sql`${schema.tournaments.endDate} >= ${currentDate}`,
            eq(schema.tournaments.status, 'active')
          )
        )
        .orderBy(sql`${schema.tournaments.prizePool} DESC`);
        
      // Создаем новый массив с турнирами вместо переназначения константы
      const finalTournaments = updatedTournaments;
      
      // Для каждого турнира получаем количество участников
      const result = await Promise.all(finalTournaments.map(async (tournament) => {
        // Подсчитываем количество участников
        const participants = await db.select({ count: sql`count(*)` })
          .from(schema.tournamentParticipants)
          .where(eq(schema.tournamentParticipants.tournamentId, tournament.id));
        
        const participantsCount = Number(participants[0]?.count || 0);
        
        return {
          id: tournament.id,
          name: tournament.name,
          description: tournament.description,
          startDate: tournament.startDate,
          endDate: tournament.endDate,
          prizePool: tournament.prizePool,
          entryFee: tournament.entryFee,
          maxParticipants: tournament.maxParticipants,
          status: tournament.status,
          participantsCount: participantsCount
        };
      }));
      
      return result;
    } catch (error) {
      console.error("Ошибка при получении активных турниров:", error);
      return [];
    }
  }
  
  /**
   * Получает рейтинг участников турнира
   * @param tournamentId ID турнира
   * @returns Список участников с рейтингом
   */
  static async getTournamentLeaderboard(tournamentId: number) {
    try {
      const participants = await db.select({
        rank: schema.tournamentParticipants.rank,
        userId: schema.tournamentParticipants.userId,
        profit: schema.tournamentParticipants.profit,
        username: schema.users.username,
        publicId: schema.users.public_id
      })
      .from(schema.tournamentParticipants)
      .innerJoin(schema.users, eq(schema.tournamentParticipants.userId, schema.users.id))
      .where(
        and(
          eq(schema.tournamentParticipants.tournamentId, tournamentId),
          eq(schema.users.is_bot, false),
          eq(schema.users.is_system_account, false),
          eq(schema.users.is_test_account, false),
          sql`${schema.users.username} IS NOT NULL`,
          sql`${schema.users.public_id} IS NOT NULL`,
          sql`${schema.users.created_at} IS NOT NULL`
        )
      )
      .orderBy(schema.tournamentParticipants.rank);
      
      console.log(`Получены ${participants.length} реальных участников турнира ${tournamentId}`);
      return participants;
    } catch (error) {
      console.error(`Ошибка при получении рейтинга для турнира ${tournamentId}:`, error);
      return [];
    }
  }
  
  /**
   * Завершает турнир и распределяет призы
   * @param tournamentId ID турнира
   * @returns Успешность операции
   */
  static async finishTournament(tournamentId: number): Promise<boolean> {
    try {
      // Проверяем существование турнира и его статус
      const tournament = await db.query.tournaments.findFirst({
        where: (tournaments, { eq }) => eq(tournaments.id, tournamentId)
      });
      
      if (!tournament) {
        throw new Error(`Турнир с ID ${tournamentId} не найден`);
      }
      
      if (tournament.status !== 'active') {
        throw new Error(`Турнир ${tournament.name} не активен и не может быть завершен`);
      }
      
      // Обновляем рейтинги участников перед завершением
      await this.updateTournamentRankings(tournamentId);
      
      // Получаем финальный рейтинг участников
      const leaderboard = await this.getTournamentLeaderboard(tournamentId);
      
      // Определяем распределение призов в зависимости от типа турнира
      let prizeDistribution: number[] = [];
      const isFreeDaily = Number(tournament.entryFee) === 0 && tournament.name.includes('ежедневный');
      const isHourly = Number(tournament.entryFee) === 1 && tournament.name.includes('ежечасный');
      
      if (isFreeDaily) {
        // Распределение для ежедневного бесплатного турнира: 3 призовых места (50%, 30%, 20%)
        prizeDistribution = [0.5, 0.3, 0.2];
        console.log('Используется распределение призов для ежедневного бесплатного турнира: 3 места');
      } else if (isHourly) {
        // Распределение для ежечасного турнира: 10 призовых мест
        prizeDistribution = [0.25, 0.15, 0.12, 0.10, 0.08, 0.08, 0.07, 0.06, 0.05, 0.04];
        console.log('Используется распределение призов для ежечасного турнира: 10 мест');
      } else {
        // Стандартное распределение для прочих турниров: 5 призовых мест
        prizeDistribution = [0.5, 0.25, 0.15, 0.07, 0.03];
        console.log('Используется стандартное распределение призов: 5 мест');
      }
      
      for (let i = 0; i < Math.min(leaderboard.length, prizeDistribution.length); i++) {
        const participant = leaderboard[i];
        const prizeAmount = Number(tournament.prizePool) * prizeDistribution[i];
        
        // Начисляем приз на реальный баланс
        await db.update(schema.users)
          .set({
            real_balance: sql`${schema.users.real_balance} + ${prizeAmount}`,
            active_tournament_id: null // Убираем активный турнир
          })
          .where(eq(schema.users.id, participant.userId));
        
        console.log(`Пользователю ${participant.username} (ID: ${participant.userId}) начислен приз ${prizeAmount} за ${i+1} место в турнире ${tournament.name}`);
        
        // Создаем резервную копию данных пользователя
        await BackupManager.backupUser(participant.userId);
      }
      
      // Сбрасываем активный турнир для всех остальных участников
      if (leaderboard.length > 0) {
        // Если есть участники с призами, исключаем их из сброса
        const prizeWinnerIds = leaderboard.slice(0, prizeDistribution.length).map(p => p.userId);
        if (prizeWinnerIds.length > 0) {
          await db.update(schema.users)
            .set({
              active_tournament_id: null
            })
            .where(and(
              eq(schema.users.active_tournament_id, tournamentId),
              sql`${schema.users.id} NOT IN (${prizeWinnerIds.join(',')})`
            ));
        } else {
          // Сбрасываем для всех, если нет призеров
          await db.update(schema.users)
            .set({
              active_tournament_id: null
            })
            .where(eq(schema.users.active_tournament_id, tournamentId));
        }
      } else {
        // Если нет участников в турнире вообще, сбрасываем для всех
        await db.update(schema.users)
          .set({
            active_tournament_id: null
          })
          .where(eq(schema.users.active_tournament_id, tournamentId));
      }
      
      // Устанавливаем статус турнира как завершенный
      await db.update(schema.tournaments)
        .set({
          status: 'completed'
        })
        .where(eq(schema.tournaments.id, tournamentId));
      
      console.log(`Турнир ${tournament.name} (ID: ${tournamentId}) успешно завершен и призы распределены`);
      return true;
    } catch (error) {
      console.error(`Ошибка при завершении турнира ${tournamentId}:`, error);
      return false;
    }
  }
  
  /**
   * Обновляет рейтинги участников турнира
   * @param tournamentId ID турнира
   * @returns Успешность операции
   */
  private static async updateTournamentRankings(tournamentId: number): Promise<boolean> {
    try {
      // Выбираем всех участников турнира, исключая ботов, системные и тестовые аккаунты
      const participants = await db.select({
        participantId: schema.tournamentParticipants.id,
        userId: schema.tournamentParticipants.userId,
        profit: schema.tournamentParticipants.profit
      })
      .from(schema.tournamentParticipants)
      .innerJoin(schema.users, eq(schema.tournamentParticipants.userId, schema.users.id))
      .where(
        and(
          eq(schema.tournamentParticipants.tournamentId, tournamentId),
          eq(schema.users.is_bot, false),
          eq(schema.users.is_system_account, false),
          eq(schema.users.is_test_account, false),
          sql`${schema.users.username} IS NOT NULL`,
          sql`${schema.users.public_id} IS NOT NULL`,
          sql`${schema.users.created_at} IS NOT NULL`
        )
      )
      .orderBy((tp) => sql`${tp.profit} DESC`);
      
      // Обновляем ранги для каждого участника
      for (let i = 0; i < participants.length; i++) {
        const rank = i + 1; // Ранги начинаются с 1
        
        await db.update(schema.tournamentParticipants)
          .set({ rank })
          .where(eq(schema.tournamentParticipants.id, participants[i].participantId));
      }
      
      console.log(`Обновлены рейтинги для ${participants.length} реальных участников турнира ${tournamentId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при обновлении рейтингов турнира ${tournamentId}:`, error);
      return false;
    }
  }
  
  /**
   * Проверяет и автоматически завершает просроченные турниры
   */
  static async checkAndFinishExpiredTournaments(): Promise<number> {
    try {
      // Ищем активные турниры, которые уже должны закончиться
      const expiredTournaments = await db.query.tournaments.findMany({
        where: (tournaments, { eq, and, lt }) => and(
          eq(tournaments.status, 'active'),
          lt(tournaments.endDate, new Date())
        )
      });
      
      if (expiredTournaments.length === 0) {
        console.log('Нет просроченных активных турниров');
        return 0;
      }
      
      console.log(`Найдено ${expiredTournaments.length} просроченных турниров для завершения`);
      
      // Завершаем каждый просроченный турнир
      let finishedCount = 0;
      for (const tournament of expiredTournaments) {
        const success = await this.finishTournament(tournament.id);
        if (success) {
          finishedCount++;
        }
      }
      
      console.log(`Успешно завершено ${finishedCount} из ${expiredTournaments.length} просроченных турниров`);
      return finishedCount;
    } catch (error) {
      console.error("Ошибка при проверке и завершении просроченных турниров:", error);
      return 0;
    }
  }
}

// Настраиваем автоматическую проверку и завершение просроченных турниров
export function setupTournamentChecker(): NodeJS.Timeout {
  console.log("Настройка автоматической проверки турниров...");
  
  // Интервал проверки (каждый час)
  const CHECK_INTERVAL = 60 * 60 * 1000;
  
  const checkTournaments = async () => {
    console.log(`[${new Date().toISOString()}] Проверка и завершение просроченных турниров...`);
    await TournamentService.checkAndFinishExpiredTournaments();
  };
  
  // Выполняем первую проверку через 1 минуту после запуска
  setTimeout(checkTournaments, 60 * 1000);
  
  // Настраиваем периодические проверки
  return setInterval(checkTournaments, CHECK_INTERVAL);
}