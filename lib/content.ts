import fs from "fs";
import path from "path";
import { CourseSchema, LessonSchema, Course, Lesson } from "./schema";

const COURSES_DIRECTORY = path.join(process.cwd(), "content", "courses");

/** A lesson's own files (its JSON plus any animation JSON it carries) must stay under 200 KB (AGENTS.md) */
export const LESSON_SIZE_LIMIT_BYTES = 200 * 1024;

/** Fails the build when a lesson's files on disk are over the size limit */
export function checkLessonSize(bytes: number, label: string): void {
  if (bytes > LESSON_SIZE_LIMIT_BYTES) {
    throw new Error(
      `[Content Size Error] Lesson ${label} is ${(bytes / 1024).toFixed(1)} KB with its animations; the limit is ${LESSON_SIZE_LIMIT_BYTES / 1024} KB.`
    );
  }
}

/**
 * Reads and validates a course.json file by its slug.
 */
export function getCourseBySlug(courseSlug: string): Course {
  const courseFilePath = path.join(COURSES_DIRECTORY, courseSlug, "course.json");

  if (!fs.existsSync(courseFilePath)) {
    throw new Error(`Course file not found at: ${courseFilePath}`);
  }

  const fileContents = fs.readFileSync(courseFilePath, "utf-8");
  const parsedJson = JSON.parse(fileContents);

  const result = CourseSchema.safeParse(parsedJson);
  if (!result.success) {
    const errorDetails = result.error.issues
      .map((err) => `  - [${err.path.join(".")}] ${err.message}`)
      .join("\n");
    throw new Error(
      `[Content Schema Error] Validation failed for course '${courseSlug}':\n${errorDetails}`
    );
  }

  checkCourseFiles(courseSlug, result.data);
  return result.data;
}

/**
 * The course file and its lesson files must agree: folder name = course slug,
 * every listed lesson has a file with the same slug and title, and no lesson
 * file is left unlisted (it would never be reachable).
 */
function checkCourseFiles(folder: string, course: Course) {
  const problems: string[] = [];
  if (course.slug !== folder) {
    problems.push(`course slug "${course.slug}" does not match its folder "${folder}"`);
  }
  const listed = new Set<string>();
  for (const chapter of course.chapters) {
    for (const entry of chapter.lessons) {
      listed.add(entry.slug);
      const file = path.join(COURSES_DIRECTORY, folder, "lessons", `${entry.slug}.json`);
      if (!fs.existsSync(file)) {
        problems.push(`lesson "${entry.slug}" is listed in course.json but has no file`);
        continue;
      }
      const lesson = LessonSchema.safeParse(readLessonFile(folder, entry.slug));
      if (!lesson.success) continue; // getLesson reports the details
      if (lesson.data.slug !== entry.slug) {
        problems.push(`lesson file "${entry.slug}.json" has slug "${lesson.data.slug}"`);
      }
      if (lesson.data.title !== entry.title) {
        problems.push(`lesson "${entry.slug}" is titled "${entry.title}" in course.json but "${lesson.data.title}" in its file`);
      }
    }
  }
  const related = course.finish.relatedCourse;
  if (related) {
    if (related === folder) {
      problems.push(`finish.relatedCourse points at the course itself`);
    } else if (!fs.existsSync(path.join(COURSES_DIRECTORY, related, "course.json"))) {
      problems.push(`finish.relatedCourse "${related}" is not a course`);
    }
  }
  const lessonsDir = path.join(COURSES_DIRECTORY, folder, "lessons");
  if (fs.existsSync(lessonsDir)) {
    for (const file of fs.readdirSync(lessonsDir).filter((f) => f.endsWith(".json"))) {
      if (!listed.has(file.replace(/\.json$/, ""))) {
        problems.push(`lesson file "${file}" is not listed in course.json`);
      }
    }
  }
  if (problems.length > 0) {
    throw new Error(
      `[Content Schema Error] Course '${folder}' does not match its files:\n${problems.map((p) => `  - ${p}`).join("\n")}`
    );
  }
}

/**
 * Returns all valid courses located in content/courses/.
 */
export function getAllCourses(): Course[] {
  if (!fs.existsSync(COURSES_DIRECTORY)) {
    return [];
  }

  const entries = fs.readdirSync(COURSES_DIRECTORY, { withFileTypes: true });
  const courseDirs = entries.filter((entry) => entry.isDirectory());

  return courseDirs.map((dir) => getCourseBySlug(dir.name));
}

/**
 * Reads a lesson file and attaches each animation screen's Lottie file
 * (content/courses/<course>/animations/<animationFile>) as `animation`, so the
 * schema validates both and the lesson carries the animation for offline use.
 */
function readLessonFile(courseSlug: string, lessonSlug: string): unknown {
  const lessonFilePath = path.join(COURSES_DIRECTORY, courseSlug, "lessons", `${lessonSlug}.json`);
  const json = JSON.parse(fs.readFileSync(lessonFilePath, "utf-8"));
  let bytes = fs.statSync(lessonFilePath).size;
  for (const screen of Array.isArray(json?.screens) ? json.screens : []) {
    const name = screen?.widgetType === "animation" ? screen.widgetData?.animationFile : undefined;
    // Plain names only (the schema says the same), so a path cannot leave the folder
    if (typeof name !== "string" || !/^[a-z0-9-]+\.json$/.test(name)) continue;
    const file = path.join(COURSES_DIRECTORY, courseSlug, "animations", name);
    if (!fs.existsSync(file)) {
      throw new Error(`Animation file not found at: ${file} (lesson ${courseSlug}/${lessonSlug}, screen ${screen.id})`);
    }
    screen.widgetData.animation = JSON.parse(fs.readFileSync(file, "utf-8"));
    bytes += fs.statSync(file).size;
  }
  checkLessonSize(bytes, `${courseSlug}/${lessonSlug}`);
  return json;
}

/**
 * Reads and validates a lesson JSON file for a given course and lesson slug.
 */
export function getLesson(courseSlug: string, lessonSlug: string): Lesson {
  const lessonFilePath = path.join(
    COURSES_DIRECTORY,
    courseSlug,
    "lessons",
    `${lessonSlug}.json`
  );

  if (!fs.existsSync(lessonFilePath)) {
    throw new Error(
      `Lesson file not found at: ${lessonFilePath} (course: ${courseSlug}, lesson: ${lessonSlug})`
    );
  }

  const result = LessonSchema.safeParse(readLessonFile(courseSlug, lessonSlug));
  if (!result.success) {
    const errorDetails = result.error.issues
      .map((err) => `  - [${err.path.join(".")}] ${err.message}`)
      .join("\n");
    throw new Error(
      `[Content Schema Error] Validation failed for lesson '${lessonSlug}' in course '${courseSlug}':\n${errorDetails}`
    );
  }

  return result.data;
}

/**
 * Returns all [courseSlug, lessonSlug] pairs across all courses.
 * Useful for Next.js generateStaticParams in /learn/[courseSlug]/[lessonSlug].
 */
export function getAllLessonParams(): { courseSlug: string; lessonSlug: string }[] {
  const courses = getAllCourses();
  const params: { courseSlug: string; lessonSlug: string }[] = [];

  for (const course of courses) {
    for (const chapter of course.chapters) {
      for (const lesson of chapter.lessons) {
        params.push({
          courseSlug: course.slug,
          lessonSlug: lesson.slug,
        });
      }
    }
  }

  return params;
}
