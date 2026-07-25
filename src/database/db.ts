import * as SQLite from 'expo-sqlite';
import { InterviewSession, QuestionAnswer, Role, QuizResult } from '../types';


let dbInstance: SQLite.SQLiteDatabase | null = null;

// Opens or returns the database instance asynchronously
export const getDB = async (): Promise<SQLite.SQLiteDatabase> => {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('mockmate.db');
  return dbInstance;
};

// Initialize DB tables
export const initDB = async (): Promise<void> => {
  try {
    const db = await getDB();
    
    // Create sessions table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        role TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        question_ids TEXT NOT NULL,
        duration INTEGER NOT NULL,
        ratings TEXT NOT NULL,
        score INTEGER NOT NULL,
        answers TEXT
      );
    `);

    // Migration: add answers column if it doesn't exist in older DBs
    try {
      await db.execAsync(`ALTER TABLE sessions ADD COLUMN answers TEXT;`);
    } catch (_) {
      // Column already exists — safe to ignore
    }

    // Create quiz_results table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS quiz_results (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        config TEXT NOT NULL,
        answers TEXT NOT NULL,
        score INTEGER NOT NULL,
        time_taken INTEGER NOT NULL
      );
    `);


    // Create weak_topics table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS weak_topics (
        category TEXT PRIMARY KEY NOT NULL,
        count INTEGER NOT NULL DEFAULT 0
      );
    `);

    console.log('SQLite Database initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
};

// Save an interview session
export const saveSession = async (session: InterviewSession): Promise<void> => {
  try {
    const db = await getDB();
    await db.runAsync(
      `INSERT INTO sessions (id, date, role, difficulty, question_ids, duration, ratings, score, answers)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        session.id,
        session.date,
        session.role,
        session.difficulty,
        JSON.stringify(session.questionIds),
        session.duration,
        JSON.stringify(session.ratings),
        session.score,
        session.answers ? JSON.stringify(session.answers) : null,
      ]
    );

    // Update weak topics based on session ratings
    for (const [qId, rating] of Object.entries(session.ratings)) {
      if (rating === 'practice') {
        // Need to find the category for this question.
        // We will do that in the component layer and pass category or fetch it.
        // But let's support adding/incrementing weak topic category directly.
      }
    }
  } catch (error) {
    console.error('Failed to save session:', error);
    throw error;
  }
};

// Retrieve all completed sessions
export const getSessions = async (): Promise<InterviewSession[]> => {
  try {
    const db = await getDB();
    const rows = await db.getAllAsync<{
      id: string;
      date: string;
      role: string;
      difficulty: string;
      question_ids: string;
      duration: number;
      ratings: string;
      score: number;
      answers: string | null;
    }>('SELECT * FROM sessions ORDER BY date DESC;');

    return rows.map(row => ({
      id: row.id,
      date: row.date,
      role: row.role as Role,
      difficulty: row.difficulty as any,
      questionIds: JSON.parse(row.question_ids),
      duration: row.duration,
      ratings: JSON.parse(row.ratings),
      score: row.score,
      answers: row.answers ? JSON.parse(row.answers) as Record<string, QuestionAnswer> : undefined,
    }));
  } catch (error) {
    console.error('Failed to get sessions:', error);
    return [];
  }
};

// ---------------- QUIZ ----------------

export const saveQuizResult = async (result: QuizResult): Promise<void> => {
  try {
    const db = await getDB();
    await db.runAsync(
      `INSERT INTO quiz_results (id, date, config, answers, score, time_taken)
       VALUES (?, ?, ?, ?, ?, ?);`,
      [
        result.id,
        result.date,
        JSON.stringify(result.config),
        JSON.stringify(result.answers),
        result.score,
        result.timeTakenSecs,
      ]
    );
  } catch (error) {
    console.error('Error saving quiz result:', error);
    throw error;
  }
};

export const getQuizResults = async (): Promise<QuizResult[]> => {
  try {
    const db = await getDB();
    const result = await db.getAllAsync<{
      id: string;
      date: string;
      config: string;
      answers: string;
      score: number;
      time_taken: number;
    }>('SELECT * FROM quiz_results ORDER BY date DESC;');

    return result.map((row) => ({
      id: row.id,
      date: row.date,
      config: JSON.parse(row.config),
      answers: JSON.parse(row.answers),
      score: row.score,
      timeTakenSecs: row.time_taken,
    }));
  } catch (error) {
    console.error('Error fetching quiz results:', error);
    throw error;
  }
};

// Increment weak topic count
export const incrementWeakTopic = async (category: string): Promise<void> => {
  try {
    const db = await getDB();
    await db.runAsync(
      `INSERT INTO weak_topics (category, count) 
       VALUES (?, 1) 
       ON CONFLICT(category) DO UPDATE SET count = count + 1;`,
      [category]
    );
  } catch (error) {
    console.error('Failed to increment weak topic:', error);
  }
};

// Decrement or remove weak topic count (if user rates 'know' now)
export const decrementWeakTopic = async (category: string): Promise<void> => {
  try {
    const db = await getDB();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT count FROM weak_topics WHERE category = ?;',
      [category]
    );
    if (row) {
      if (row.count <= 1) {
        await db.runAsync('DELETE FROM weak_topics WHERE category = ?;', [category]);
      } else {
        await db.runAsync('UPDATE weak_topics SET count = count - 1 WHERE category = ?;', [category]);
      }
    }
  } catch (error) {
    console.error('Failed to decrement weak topic:', error);
  }
};

// Retrieve all weak topics
export const getWeakTopics = async (): Promise<{ category: string; count: number }[]> => {
  try {
    const db = await getDB();
    return await db.getAllAsync<{ category: string; count: number }>(
      'SELECT category, count FROM weak_topics ORDER BY count DESC;'
    );
  } catch (error) {
    console.error('Failed to get weak topics:', error);
    return [];
  }
};

// Reset all DB data
export const clearDatabase = async (): Promise<void> => {
  try {
    const db = await getDB();
    await db.runAsync('DROP TABLE IF EXISTS sessions;');
    await db.runAsync('DROP TABLE IF EXISTS weak_topics;');
    await initDB();
  } catch (error) {
    console.error('Failed to clear database:', error);
  }
};
