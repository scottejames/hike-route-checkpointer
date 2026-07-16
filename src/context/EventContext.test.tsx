import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import * as amplifyAuth from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { EventProvider, useEvent } from './EventContext';
import { AuthProvider } from './AuthContext';
import { client } from '../lib/dataClient';
import { DEFAULT_EVENT } from '../lib/types';

const STORAGE_KEY = 'hike-route-checkpointer:event';

vi.mock('aws-amplify/auth', () => ({
  getCurrentUser: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('aws-amplify/utils', () => ({
  Hub: { listen: vi.fn(() => vi.fn()) },
}));

let authHubCallback: ((payload: { payload: { event: string } }) => void) | null = null;

vi.mock('../lib/dataClient', () => ({
  client: {
    models: {
      Event: {
        observeQuery: vi.fn(() => ({ subscribe: () => ({ unsubscribe: vi.fn() }) })),
        create: vi.fn().mockResolvedValue({}),
        update: vi.fn().mockResolvedValue({}),
      },
    },
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <EventProvider>{children}</EventProvider>
    </AuthProvider>
  );
}

describe('EventContext (signed out)', () => {
  beforeEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    vi.mocked(amplifyAuth.getCurrentUser).mockReset().mockRejectedValue(new Error('not signed in'));
    vi.mocked(amplifyAuth.signOut).mockReset();
    vi.mocked(Hub.listen)
      .mockReset()
      .mockImplementation((_channel, callback) => {
        authHubCallback = callback as typeof authHubCallback;
        return vi.fn();
      });
    vi.mocked(client.models.Event.create).mockClear();
    vi.mocked(client.models.Event.update).mockClear();
  });

  afterEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  it('starts from DEFAULT_EVENT when nothing is stored', () => {
    const { result } = renderHook(() => useEvent(), { wrapper });
    expect(result.current.event).toEqual(DEFAULT_EVENT);
  });

  it('updates state and mirrors a patch to localStorage while signed out', async () => {
    const { result } = renderHook(() => useEvent(), { wrapper });

    act(() => {
      result.current.updateEvent({ name: 'Summer Overland Hike' });
    });

    expect(result.current.event.name).toBe('Summer Overland Hike');
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
      expect(stored.name).toBe('Summer Overland Hike');
    });
    expect(client.models.Event.update).not.toHaveBeenCalled();
    expect(client.models.Event.create).not.toHaveBeenCalled();
  });

  it('merges a nested blob patch onto its DEFAULT_EVENT sub-object rather than replacing it', () => {
    const { result } = renderHook(() => useEvent(), { wrapper });

    act(() => {
      result.current.updateEvent({ kitList: { ...DEFAULT_EVENT.kitList, personalKit: ['Boots', 'Waterproofs'] } });
    });

    expect(result.current.event.kitList.personalKit).toEqual(['Boots', 'Waterproofs']);
    expect(result.current.event.kitList.prohibitedItems).toEqual([]);
  });
});

describe('EventContext (sign-in lifecycle)', () => {
  beforeEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    authHubCallback = null;
    vi.mocked(amplifyAuth.getCurrentUser).mockReset().mockRejectedValue(new Error('not signed in'));
    vi.mocked(amplifyAuth.signOut).mockReset();
    vi.mocked(Hub.listen)
      .mockReset()
      .mockImplementation((_channel, callback) => {
        authHubCallback = callback as typeof authHubCallback;
        return vi.fn();
      });
    // Cast away Amplify's generated Schema type here — combining it with vi.mocked's
    // own generics causes TS to blow up trying to instantiate the resulting type.
    const observeQueryMock = client.models.Event.observeQuery as unknown as ReturnType<typeof vi.fn>;
    observeQueryMock.mockReset().mockReturnValue({ subscribe: () => ({ unsubscribe: vi.fn() }) });
    const createMock = client.models.Event.create as unknown as ReturnType<typeof vi.fn>;
    createMock.mockReset().mockResolvedValue({});
  });

  afterEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  it('seeds the backend from this device\'s local event when no cloud row exists yet', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...DEFAULT_EVENT, name: 'Local Hike' }));

    // Simulate observeQuery emitting an empty result set — the "no cloud row yet" case.
    const observeQueryMock = client.models.Event.observeQuery as unknown as ReturnType<typeof vi.fn>;
    observeQueryMock.mockReturnValue({
      subscribe: (observer: { next: (arg: { items: unknown[] }) => void }) => {
        observer.next({ items: [] });
        return { unsubscribe: vi.fn() };
      },
    });

    renderHook(() => useEvent(), { wrapper });

    vi.mocked(amplifyAuth.getCurrentUser).mockResolvedValue({
      username: 'alice',
      signInDetails: { loginId: 'alice@example.com' },
    } as Awaited<ReturnType<typeof amplifyAuth.getCurrentUser>>);

    act(() => {
      authHubCallback?.({ payload: { event: 'signedIn' } });
    });

    await waitFor(() => {
      expect(client.models.Event.create).toHaveBeenCalledWith(expect.objectContaining({ id: 'alice', name: 'Local Hike' }));
    });
  });

  it('reverts to the local device value on sign-out', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...DEFAULT_EVENT, name: 'Local Hike' }));
    vi.mocked(amplifyAuth.getCurrentUser).mockResolvedValue({
      username: 'alice',
      signInDetails: { loginId: 'alice@example.com' },
    } as Awaited<ReturnType<typeof amplifyAuth.getCurrentUser>>);

    const { result } = renderHook(() => useEvent(), { wrapper });
    await waitFor(() => expect(result.current.event.name).toBe('Local Hike'));
    // The initial value above is already correct straight from localStorage, before
    // the async sign-in check even resolves — wait for the sign-in effect to actually
    // run (observeQuery gets called only once isSignedIn is true) before calling
    // updateEvent below, otherwise it can race ahead of sign-in and be treated as a
    // signed-out edit, persisting locally under the wrong baseline.
    await waitFor(() => expect(client.models.Event.observeQuery).toHaveBeenCalled());

    // Simulate a cross-device update arriving while signed in.
    act(() => {
      result.current.updateEvent({ name: 'Cloud-updated Hike' });
    });
    expect(result.current.event.name).toBe('Cloud-updated Hike');

    vi.mocked(amplifyAuth.getCurrentUser).mockRejectedValue(new Error('signed out'));
    act(() => {
      authHubCallback?.({ payload: { event: 'signedOut' } });
    });

    await waitFor(() => {
      expect(result.current.event.name).toBe('Local Hike');
    });
  });
});
