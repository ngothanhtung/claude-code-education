import { Exercise } from '../catalog/exercise.entity.js';
import { Grade } from '../catalog/grade.entity.js';
import { Lesson } from '../catalog/lesson.entity.js';
import { Subject } from '../catalog/subject.entity.js';
import { Topic } from '../catalog/topic.entity.js';
import { LabProgress } from '../labs/lab-progress.entity.js';

/** Mọi entity của ứng dụng; thêm entity mới vào đây */
export const ENTITIES = [Grade, Subject, Topic, Lesson, Exercise, LabProgress];
