import { libraryForGrade } from './activityLibrary.js';

export const SCHOOL_SUBJECTS = ['English', 'Hindi', 'Mathematics', 'EVS', 'Science', 'Social Science', 'Computer Literacy', 'Arts', 'Music', 'Physical Education'];
export const SCHOOL_GRADES = [1, 2, 3, 4, 5, 6];

export function academicTopics(grade, subject) {
  return [...new Set(libraryForGrade(grade).filter((item) => item.subject === subject).map((item) => item.title))].sort();
}
