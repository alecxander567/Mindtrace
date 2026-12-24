import { z } from "zod";
import { apiRequest } from "./client";
import { parseOrThrow } from "./parse";
import { personSchema } from "./schemas";
import type { PersonProfile } from "../types/domain";

export interface PersonInput {
  displayName: string;
  relationshipType?: string;
  privateNotes?: string;
}

export async function listPeople(
  accessToken: string,
  status?: "active" | "archived",
): Promise<PersonProfile[]> {
  const query = status ? `?status=${status}` : "";
  const data = await apiRequest<unknown>(`/people${query}`, { accessToken });
  return parseOrThrow(z.array(personSchema), data);
}

export async function getPerson(
  accessToken: string,
  personId: string,
): Promise<PersonProfile> {
  const data = await apiRequest<unknown>(`/people/${personId}`, { accessToken });
  return parseOrThrow(personSchema, data);
}

export async function createPerson(
  accessToken: string,
  input: PersonInput,
): Promise<PersonProfile> {
  const data = await apiRequest<unknown>("/people", {
    method: "POST",
    body: input,
    accessToken,
  });
  return parseOrThrow(personSchema, data);
}

export async function updatePerson(
  accessToken: string,
  personId: string,
  input: Partial<PersonInput>,
): Promise<PersonProfile> {
  const data = await apiRequest<unknown>(`/people/${personId}`, {
    method: "PATCH",
    body: input,
    accessToken,
  });
  return parseOrThrow(personSchema, data);
}

export async function archivePerson(
  accessToken: string,
  personId: string,
): Promise<PersonProfile> {
  const data = await apiRequest<unknown>(`/people/${personId}/archive`, {
    method: "PATCH",
    accessToken,
  });
  return parseOrThrow(personSchema, data);
}

export async function restorePerson(
  accessToken: string,
  personId: string,
): Promise<PersonProfile> {
  const data = await apiRequest<unknown>(`/people/${personId}/restore`, {
    method: "PATCH",
    accessToken,
  });
  return parseOrThrow(personSchema, data);
}

export async function deletePerson(accessToken: string, personId: string): Promise<void> {
  await apiRequest<void>(`/people/${personId}`, { method: "DELETE", accessToken });
}
