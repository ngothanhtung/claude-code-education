import { Account } from '../account/account.entity.js';
import { LoginAttempt } from '../account/login-attempt.entity.js';
import { Session } from '../account/session.entity.js';
import { Exercise } from '../catalog/exercise.entity.js';
import { Grade } from '../catalog/grade.entity.js';
import { Lesson } from '../catalog/lesson.entity.js';
import { Subject } from '../catalog/subject.entity.js';
import { Topic } from '../catalog/topic.entity.js';
import { ClassMember } from '../classes/class-member.entity.js';
import { SchoolClass } from '../classes/school-class.entity.js';
import { LabProgress } from '../labs/lab-progress.entity.js';
import { LogEntry } from '../log/log-entry.entity.js';

/** Mọi entity của ứng dụng; thêm entity mới vào đây */
export const ENTITIES = [Grade, Subject, Topic, Lesson, Exercise, LabProgress, Account, Session, LoginAttempt, LogEntry, SchoolClass, ClassMember];
