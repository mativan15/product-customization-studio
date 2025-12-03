/**
 * Requirements 96–97 — runtime API surfaces stay unused after mount (functional spies).
 */
import { render, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('network sentinels during App mount', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('req-96 req-97: no fetch, XHR, WebSocket, EventSource, sendBeacon, RTCPeerConnection during lifecycle', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('fetch blocked'));
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(() => {});
    const wsSpy =
      typeof WebSocket !== 'undefined'
        ? vi.spyOn(globalThis, 'WebSocket').mockImplementation(() => {
            throw new Error('ws blocked');
          })
        : null;
    const esSpy =
      typeof EventSource !== 'undefined'
        ? vi.spyOn(globalThis, 'EventSource').mockImplementation(() => {
            throw new Error('es blocked');
          })
        : null;
    const beaconSpy = vi.spyOn(navigator, 'sendBeacon').mockReturnValue(false);
    const rtcSpy =
      typeof RTCPeerConnection !== 'undefined'
        ? vi.spyOn(globalThis, 'RTCPeerConnection').mockImplementation(() => {
            throw new Error('rtc blocked');
          })
        : null;

    const { default: App } = await import('@impl/App');
    render(React.createElement(App));
    await waitFor(() => expect(document.querySelector('canvas')).toBeTruthy(), { timeout: 15_000 });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrSpy).not.toHaveBeenCalled();
    if (wsSpy) expect(wsSpy).not.toHaveBeenCalled();
    if (esSpy) expect(esSpy).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
    if (rtcSpy) expect(rtcSpy).not.toHaveBeenCalled();
  });
});
