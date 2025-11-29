import type1_1 from '@/data/questions-type1-1.json';
import type1_2 from '@/data/questions-type1-2.json';
import type1_3 from '@/data/questions-type1-3.json';
import type2_1 from '@/data/questions-type2-1.json';
import type2_2 from '@/data/questions-type2-2.json';
import type3_1 from '@/data/questions-type3-1.json';
import type3_2 from '@/data/questions-type3-2.json';
import type3_3 from '@/data/questions-type3-3.json';
import { Question } from '@/types/quest';

// 각 질문에 category 필드를 추가
const addCategory = (questions: any[], category: string): Question[] => {
  return questions.map(q => ({
    ...q,
    category,
    uniqueId: `${category}-${q.id}`, // 고유 식별자
  }));
};

// 모든 질문을 하나의 배열로 통합
export const allQuestions: Question[] = [
  ...addCategory(type1_1, 'type1-1'),
  ...addCategory(type1_2, 'type1-2'),
  ...addCategory(type1_3, 'type1-3'),
  ...addCategory(type2_1, 'type2-1'),
  ...addCategory(type2_2, 'type2-2'),
  ...addCategory(type3_1, 'type3-1'),
  ...addCategory(type3_2, 'type3-2'),
  ...addCategory(type3_3, 'type3-3'),
];

// 카테고리별로 질문 가져오기
export const getQuestionsByCategory = (category: string): Question[] => {
  return allQuestions.filter(q => q.category === category);
};

// 타입별로 질문 가져오기
export const getQuestionsByType = (type: number): Question[] => {
  return allQuestions.filter(q => q.type === type);
};

// 총 질문 수
export const totalQuestionsCount = allQuestions.length;

// 카테고리별 질문 수
export const categoryCount = {
  'type1-1': type1_1.length,
  'type1-2': type1_2.length,
  'type1-3': type1_3.length,
  'type2-1': type2_1.length,
  'type2-2': type2_2.length,
  'type3-1': type3_1.length,
  'type3-2': type3_2.length,
  'type3-3': type3_3.length,
};

