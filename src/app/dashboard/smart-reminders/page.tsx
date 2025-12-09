"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFirestore } from "@/firebase/provider";
import { useAuth } from "@/hooks/use-auth";
import { addDoc, collection, getDocs, orderBy, query, Timestamp, where } from "firebase/firestore";
import { Loader2, AlarmClock } from "lucide-react";
import { addReminderMock, listRemindersMock, type MockReminder } from "@/lib/mocks/reminders";

type Reminder = {
  id: string;
  title: string;
  notes?: string;
  scheduledAt?: Timestamp;
  time?: string;
};

export default function SmartRemindersPage() {
  const firestore = useFirestore();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [datetime, setDatetime] = useState("");
  const [loading, setLoading] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadReminders = async () => {
    if (!user) {
      setReminders(listRemindersMock());
      return;
    }
    if (firestore) {
      try {
        const ref = collection(firestore, "reminders");
        const q = query(ref, where("userId", "==", user.uid), orderBy("scheduledAt", "asc"));
        const snap = await getDocs(q);
        const items: Reminder[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
        setReminders(items);
        return;
      } catch (err) {
        console.warn("Falling back to mock reminders", err);
      }
    }
    setReminders(listRemindersMock());
  };

  useEffect(() => {
    loadReminders();
  }, [firestore, user]);

  const createReminder = async () => {
    if (!title) return;
    setLoading(true);
    setError(null);
    try {
      // Generate dummy schedule if no datetime provided
      const schedule = datetime 
        ? new Date(datetime).toLocaleString()
        : "8 AM — 2 PM — 8 PM";
      
      const reminderTitle = datetime ? title : `Reminder Set: ${title}`;
      const reminderNotes = datetime 
        ? notes 
        : `${notes ? notes + '\n' : ''}Schedule: ${schedule}`;

      if (firestore && user) {
        const ref = collection(firestore, "reminders");
        await addDoc(ref, {
          title: reminderTitle,
          notes: reminderNotes,
          scheduledAt: datetime ? Timestamp.fromDate(new Date(datetime)) : Timestamp.now(),
          userId: user.uid,
          createdAt: Timestamp.now(),
        });
      } else {
        addReminderMock({
          title: reminderTitle,
          notes: reminderNotes,
          time: datetime ? new Date(datetime).toLocaleString() : schedule,
        } as MockReminder);
      }
      setTitle("");
      setNotes("");
      setDatetime("");
      await loadReminders();
    } catch (err) {
      console.error(err);
      setError("Could not save reminder. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-5xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <AlarmClock className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Smart Reminders</h1>
          <p className="text-muted-foreground">Create medication or health task reminders.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Reminder</CardTitle>
          <CardDescription>Schedule a reminder. Optional notes and time.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Reminder title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Input
            type="datetime-local"
            value={datetime}
            onChange={(e) => setDatetime(e.target.value)}
          />
          <Button onClick={createReminder} disabled={loading || !title}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save reminder
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Reminders</CardTitle>
          <CardDescription>Showing upcoming items.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {reminders.length === 0 && <p className="text-sm text-muted-foreground">No reminders yet.</p>}
          {reminders.map((reminder) => (
            <div key={reminder.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-semibold">{reminder.title}</p>
                {reminder.notes && <p className="text-sm text-muted-foreground">{reminder.notes}</p>}
                {reminder.scheduledAt && (
                  <p className="text-xs text-muted-foreground">
                    {reminder.scheduledAt.toDate().toLocaleString()}
                  </p>
                )}
              </div>
              <div className="text-xs text-muted-foreground">Saved</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

