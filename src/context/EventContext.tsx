import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { client } from '../lib/dataClient';
import { readStoredValue } from '../lib/localStorage';
import {
  DEFAULT_EVENT,
  type ContactsData,
  type EventDetailsData,
  type EventRecord,
  type KitListData,
  type RiskAssessmentData,
  type SafetyPlanData,
  type ScoringData,
  type StaffInstructionsData,
} from '../lib/types';
import type { Schema } from '../../amplify/data/resource';

const STORAGE_KEY = 'hike-route-checkpointer:event';

function readStoredEvent(): EventRecord {
  const saved = readStoredValue<Partial<EventRecord>>(STORAGE_KEY);
  if (!saved) {
    return { ...DEFAULT_EVENT };
  }

  return {
    ...DEFAULT_EVENT,
    ...saved,
    eventDetails: { ...DEFAULT_EVENT.eventDetails, ...saved.eventDetails },
    kitList: { ...DEFAULT_EVENT.kitList, ...saved.kitList },
    contacts: { ...DEFAULT_EVENT.contacts, ...saved.contacts },
    staffInstructions: { ...DEFAULT_EVENT.staffInstructions, ...saved.staffInstructions },
    safetyPlan: { ...DEFAULT_EVENT.safetyPlan, ...saved.safetyPlan },
    riskAssessment: { ...DEFAULT_EVENT.riskAssessment, ...saved.riskAssessment },
    scoring: { ...DEFAULT_EVENT.scoring, ...saved.scoring },
  };
}

function persistLocally(event: EventRecord) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(event));
}

// The typed scalars map straight to columns; each *Json blob is stored as-is and
// merged onto its DEFAULT_EVENT sub-object so a blob missing a field added after a
// record was first created (or entirely absent, pre-migration) still round-trips a
// complete shape to the UI — same reasoning as readStoredEvent's merge above.
function toBackendInput(event: EventRecord) {
  return {
    name: event.name || null,
    date: event.date || null,
    organisation: event.organisation || null,
    startLocation: event.startLocation || null,
    finishLocation: event.finishLocation || null,
    totalDistanceMiles: event.totalDistanceMiles,
    emergencyInTouchNumber: event.emergencyInTouchNumber || null,
    firstTeamSpeedMph: event.firstTeamSpeedMph,
    slowestTeamSpeedMph: event.slowestTeamSpeedMph,
    eventDetailsJson: event.eventDetails,
    kitListJson: event.kitList,
    contactsJson: event.contacts,
    staffInstructionsJson: event.staffInstructions,
    safetyPlanJson: event.safetyPlan,
    riskAssessmentJson: event.riskAssessment,
    scoringJson: event.scoring,
  };
}

type BackendEvent = Schema['Event']['type'];

function fromBackendItem(item: BackendEvent): EventRecord {
  return {
    name: item.name ?? '',
    date: item.date ?? '',
    organisation: item.organisation ?? '',
    startLocation: item.startLocation ?? '',
    finishLocation: item.finishLocation ?? '',
    totalDistanceMiles: item.totalDistanceMiles ?? 0,
    emergencyInTouchNumber: item.emergencyInTouchNumber ?? '',
    firstTeamSpeedMph: item.firstTeamSpeedMph ?? 0,
    slowestTeamSpeedMph: item.slowestTeamSpeedMph ?? 0,
    eventDetails: { ...DEFAULT_EVENT.eventDetails, ...(item.eventDetailsJson as Partial<EventDetailsData> | null) },
    kitList: { ...DEFAULT_EVENT.kitList, ...(item.kitListJson as Partial<KitListData> | null) },
    contacts: { ...DEFAULT_EVENT.contacts, ...(item.contactsJson as Partial<ContactsData> | null) },
    staffInstructions: { ...DEFAULT_EVENT.staffInstructions, ...(item.staffInstructionsJson as Partial<StaffInstructionsData> | null) },
    safetyPlan: { ...DEFAULT_EVENT.safetyPlan, ...(item.safetyPlanJson as Partial<SafetyPlanData> | null) },
    riskAssessment: { ...DEFAULT_EVENT.riskAssessment, ...(item.riskAssessmentJson as Partial<RiskAssessmentData> | null) },
    scoring: { ...DEFAULT_EVENT.scoring, ...(item.scoringJson as Partial<ScoringData> | null) },
  };
}

interface EventContextValue {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

const EventContext = createContext<EventContextValue | null>(null);

// One record per signed-in user (id set client-side to their Cognito username) — a
// singleton upsert target, not a list, same pattern as UserSettings/SettingsContext.
// See designs/hikeviewer-integration.md for why this holds HikeViewer-derived data.
export function EventProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, user } = useAuth();
  const username = user?.username ?? null;
  const [event, setEvent] = useState<EventRecord>(readStoredEvent);
  const eventRef = useRef(event);
  eventRef.current = event;
  const wasSignedIn = useRef(isSignedIn);

  // On sign-out, revert to this device's own local value — account data shouldn't
  // linger after sign-out (same reasoning as SettingsContext).
  useEffect(() => {
    if (wasSignedIn.current && !isSignedIn) {
      setEvent(readStoredEvent());
    }
    wasSignedIn.current = isSignedIn;
  }, [isSignedIn]);

  // Signed in: on the first emission, no row yet means a brand-new account (seed the
  // backend from this device's current event); a row already existing means a
  // returning user, whose cross-device value wins over this device's local one.
  useEffect(() => {
    if (!isSignedIn || !username) return;
    let hasReconciled = false;
    const subscription = client.models.Event.observeQuery().subscribe({
      next: ({ items }) => {
        if (!hasReconciled) {
          hasReconciled = true;
          if (items.length === 0) {
            client.models.Event.create({ id: username, ...toBackendInput(eventRef.current) }).catch((error: unknown) => {
              console.error('Failed to create event', error);
            });
            return; // wait for the create() to echo back via the next emission
          }
        }
        if (items[0]) {
          setEvent(fromBackendItem(items[0]));
        }
      },
      error: (error: unknown) => {
        console.error('Event subscription error', error);
      },
    });
    return () => subscription.unsubscribe();
  }, [isSignedIn, username]);

  function updateEvent(patch: Partial<EventRecord>) {
    const next = { ...eventRef.current, ...patch };
    setEvent(next);
    if (!isSignedIn) {
      persistLocally(next);
    }
    if (isSignedIn && username) {
      client.models.Event.update({ id: username, ...toBackendInput(next) }).catch(() => {
        client.models.Event.create({ id: username, ...toBackendInput(next) }).catch((error: unknown) => {
          console.error('Failed to persist event', error);
        });
      });
    }
  }

  return <EventContext.Provider value={{ event, updateEvent }}>{children}</EventContext.Provider>;
}

export function useEvent(): EventContextValue {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvent must be used within an EventProvider');
  }
  return context;
}
