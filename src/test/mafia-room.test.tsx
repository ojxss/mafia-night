import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Lang, Snapshot } from '@/lib/mafia';
import { GameRoom } from '@/components/mafia/room';

const mocks = vi.hoisted(() => ({ snapshot: vi.fn(), command: vi.fn() }));
vi.mock('@/lib/mafia', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/mafia')>(),
  snapshot: mocks.snapshot,
  command: mocks.command,
}));
vi.mock('@/integrations/supabase/client', () => {
  const channel = { on: vi.fn(), subscribe: vi.fn() };
  channel.on.mockReturnValue(channel);
  channel.subscribe.mockReturnValue(channel);
  return { supabase: { channel: vi.fn(() => channel), removeChannel: vi.fn() } };
});

let state: Snapshot;
let client: QueryClient;
beforeEach(() => {
  vi.clearAllMocks();
  // Any unexpected network access fails: these fixtures never reach live Cloud.
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Live network prohibited in offline tests'); }));
  Element.prototype.scrollIntoView = vi.fn();
  state = {
    room: { id: 'offline-room', code: 'TEST01', name: 'Offline test', host_id: 'other',
      capacity: 10, mode: 'human', voting: 'secret', reveal: 'manual', phase: 'night',
      round: 1, deadline: null, paused: false, remaining: null, duration: 60, winner: null },
    players: ['self', 'other'].map(user_id => ({ user_id, nickname: user_id, avatar: 7,
      spectator: false, ready: true, alive: true, revealed_role: null })),
    role: { role: 'survivor', used: false }, action: null, vote: null, votes: [],
    events: [], messages: [], channel: 'living', server_time: new Date().toISOString(),
  };
  mocks.snapshot.mockImplementation(async () => state);
  mocks.command.mockResolvedValue('offline-room');
  client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
});
afterEach(() => { cleanup(); client.clear(); vi.unstubAllGlobals(); });
async function open(lang: Lang) {
  client.setQueryData(['room', 'offline-room'], state);
  render(<QueryClientProvider client={client}><GameRoom roomId="offline-room" userId="self" lang={lang} onLeave={vi.fn()} /></QueryClientProvider>);
  await screen.findByTestId('phase');
}

for (const lang of ['ar', 'en'] as const) {
  const self = lang === 'ar' ? 'اختيار self' : 'Select self';
  const other = lang === 'ar' ? 'اختيار other' : 'Select other';
  const confirm = lang === 'ar' ? 'تأكيد المهمة' : 'Confirm action';
  describe(`Offline room ability controls (${lang})`, () => {
    it('allows Survivor to select self and confirm existing self-protection', async () => {
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeEnabled();
      expect(screen.getByRole('button', { name: other })).toBeDisabled();
      fireEvent.click(screen.getByRole('button', { name: self }));
      fireEvent.click(screen.getByRole('button', { name: confirm }));
      await waitFor(() => expect(mocks.command).toHaveBeenCalledWith('action', 'offline-room', { target: 'self' }));
    });
    it('disables Survivor protection after its one use', async () => {
      state.role = { role: 'survivor', used: true };
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(screen.getByRole('button', { name: other })).toBeDisabled();
    });
    it('preserves Doctor self and other protection', async () => {
      state.role = { role: 'doctor', used: false };
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeEnabled();
      expect(screen.getByRole('button', { name: other })).toBeEnabled();
    });
    it.each(['boss', 'deceiver', 'detective', 'spy', 'bodyguard', 'hunter'])('preserves %s target controls', async role => {
      state.role = { role, used: false };
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(screen.getByRole('button', { name: other })).toBeEnabled();
    });
    it.each(['citizen', 'jester'])('gives %s no night targets', async role => {
      state.role = { role, used: false };
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(screen.getByRole('button', { name: other })).toBeDisabled();
    });
    it('disables Hunter after the single shot', async () => {
      state.role = { role: 'hunter', used: true };
      await open(lang);
      expect(screen.getByRole('button', { name: other })).toBeDisabled();
    });
    it('disables another night action once an action is recorded', async () => {
      state.action = { kind: 'protect', target_id: 'self', result: null };
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
    });
    it('preserves voting for other players and disables it after recording a vote', async () => {
      state.room.phase = 'voting';
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(screen.getByRole('button', { name: other })).toBeEnabled();
      cleanup(); client.clear();
      state.vote = 'other';
      await open(lang);
      expect(screen.getByRole('button', { name: other })).toBeDisabled();
    });
    it('disables abilities while paused', async () => {
      state.room.paused = true;
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
    });
    it('keeps spectators without ability controls or a role card', async () => {
      const me = state.players.find(player => player.user_id === 'self');
      if (!me) throw new Error('Missing fixture player');
      me.spectator = true; state.role = null; state.channel = 'spectator';
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(screen.queryByRole('button', { name: lang === 'ar' ? 'شخصيتي' : 'My role' })).not.toBeInTheDocument();
      expect(mocks.command).not.toHaveBeenCalled();
    });
    it('keeps eliminated players from night actions', async () => {
      const me = state.players.find(player => player.user_id === 'self');
      if (!me) throw new Error('Missing fixture player');
      me.alive = false; state.channel = 'ghost';
      await open(lang);
      expect(screen.getByRole('button', { name: self })).toBeDisabled();
      expect(mocks.command).not.toHaveBeenCalled();
    });
  });
}
