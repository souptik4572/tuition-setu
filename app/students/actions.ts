"use server";

import { redirect } from "next/navigation";
import type { StudentInput } from "@/lib/schemas/student";
import { refreshed } from "@/lib/service/refreshed";
import * as students from "@/lib/service/students";

export const createStudent = async (input: StudentInput) => refreshed(students.createStudent(input));
export const updateStudent = async (id: string, input: StudentInput) => refreshed(students.updateStudent(id, input));
export const archiveStudent = async (id: string) => refreshed(students.archiveStudent(id));
export const restoreStudent = async (id: string) => refreshed(students.restoreStudent(id));

export async function deleteStudent(id: string) {
  const result = await students.deleteStudent(id);
  if (result.ok) redirect("/students");
  return result;
}
