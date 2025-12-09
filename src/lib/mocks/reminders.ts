export type MockReminder = {
  id: string;
  title: string;
  time?: string;
  notes?: string;
};

let reminders: MockReminder[] = [
  { id: "1", title: "Panadol 500mg", time: "Today 1:00 PM", notes: "After lunch" },
];

export function listRemindersMock() {
  return reminders;
}

export function addReminderMock(reminder: Omit<MockReminder, "id">) {
  const newReminder: MockReminder = { id: crypto.randomUUID(), ...reminder };
  reminders = [...reminders, newReminder];
  return newReminder;
}

export function nextReminderMock(): MockReminder | null {
  return reminders[0] ?? null;
}

