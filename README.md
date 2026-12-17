# @useamsa/react

Add browser-based voice calls to your React app with [Amsa](https://useamsa.com).

This package connects your app to the Amsa call portal (`call.useamsa.com`), where the call logic runs, and gives you a small React hook to start calls, end them, check availability, and listen for call events.

## Features

- Start a call with a single function call
- Receive callbacks when a call starts, ends, closes, or fails
- Check whether your business is available and the estimated wait time
- Pass caller details (name, email, custom metadata) to your agents
- No provider needed: just use the hook
- Fully typed with TypeScript

## Installation

```bash
npm install @useamsa/react
```

or

```bash
yarn add @useamsa/react
```

## Microphone access

Calls need microphone access. The browser prompts the user for permission the first time a call starts, so there is nothing to configure in your app. Keep in mind:

- Your site must be served over **HTTPS** (`localhost` is fine for development), because browsers block microphone access on insecure origins.
- If the user denies the prompt, you'll receive an `onError` event with the code `PERMISSION_NOT_GRANTED`.
- Your site's origin must be allowed for your public key in the Amsa dashboard.

## Quick start

```tsx
import { useAmsa } from '@useamsa/react';

export function CallButton() {
  const { openCall } = useAmsa({ publicKey: 'YOUR_PUBLIC_KEY' });

  return (
    <button
      onClick={() =>
        openCall(
          {
            queueId: 12,
            callerName: 'Ada Lovelace',
            callerEmail: 'ada@example.com',
          },
          {
            onStart: (e) => console.log(`Call ${e.callId} started`),
            onEnd: (e) => console.log(`Call ended after ${e.durationSeconds}s`),
            onError: (e) => console.log(`Error ${e.code}: ${e.message}`),
          },
        )
      }
    >
      Call support
    </button>
  );
}
```

> Your `publicKey` is safe to ship in client code. Never put a secret key in your frontend.

## API

### `useAmsa`

A hook that takes your config and returns everything you need to manage calls.

```tsx
const { isOpen, openCall, closeCall, getAvailability } = useAmsa({
  publicKey: 'YOUR_PUBLIC_KEY',
});
```

#### `AmsaConfig`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `publicKey` | `string` | Yes | Your Amsa public key. |

#### Return value

| Member | Type | Description |
| --- | --- | --- |
| `isOpen` | `boolean` | `true` while the call window is open, `false` otherwise. |
| `openCall(params, events?)` | `Promise<void>` | Opens the call window and starts the call. |
| `closeCall()` | `void` | Ends the call and closes the call window. |
| `getAvailability()` | `Promise<AvailabilityResult>` | Checks whether the business is available. |

### `openCall`

```ts
openCall(params: OpenCallParams, events?: CallEvents): Promise<void>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `params` | `OpenCallParams` | Who is calling and which queue to join. |
| `events` | `CallEvents` | Optional callbacks for call events. |

#### `OpenCallParams`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `queueId` | `number` | Yes | The queue the call is routed to. |
| `callerEmail` | `string` | No | The caller's email address. |
| `callerName` | `string` | No | The caller's display name. |
| `callerMetadata` | `Record<string, any>` | No | Any extra data you want attached to the caller. Must be JSON-serializable. |

### `closeCall`

Ends the active call and closes the call window.

```tsx
closeCall();
```

### `getAvailability`

Checks whether your business is currently available. Use it to decide whether to show a call button.

```tsx
const availability = await getAvailability();

if (availability.isAvailable) {
  // Show the call button
} else {
  // Show an "unavailable" message
}
```

#### `AvailabilityResult`

| Field | Type | Description |
| --- | --- | --- |
| `isAvailable` | `boolean` | Whether an agent can take the call. |
| `waitTimeInSeconds` | `number` | Estimated wait time in seconds. |

## Events

Pass a `CallEvents` object to `openCall` to react to what happens during a call. Every callback is optional.

```ts
const events: CallEvents = {
  onStart: (e: CallStartedEvent) => {},
  onEnd: (e: CallEndedEvent) => {},
  onClose: (e: CallCloseEvent) => {},
  onError: (e: CallErrorEvent) => {},
};
```

### `onStart` → `CallStartedEvent`

Fired when the call connects.

| Field | Type |
| --- | --- |
| `callId` | `number` |
| `callerId` | `number` |
| `queueId` | `number` |

### `onEnd` → `CallEndedEvent`

Fired when the call ends.

| Field | Type | Description |
| --- | --- | --- |
| `callId` | `number` | |
| `callerId` | `number` | |
| `agentId` | `number` | |
| `queueId` | `number` | |
| `durationSeconds` | `number` | Length of the call. |
| `endedBy` | `'CALLER' \| 'AGENT' \| 'CONNECTION_LOST'` | Who or what ended the call. |

### `onClose` → `CallCloseEvent`

Fired when the call window closes, whether or not a call took place.

| Field | Type |
| --- | --- |
| `callId` | `number \| undefined` |
| `callerId` | `number \| undefined` |
| `agentId` | `number \| undefined` |
| `queueId` | `number \| undefined` |
| `status` | `'COMPLETED' \| 'ABANDONED' \| 'FAILED' \| 'DISMISSED' \| 'UNAVAILABLE'` |

`status` values:

| Value | Meaning |
| --- | --- |
| `COMPLETED` | The call finished normally. |
| `ABANDONED` | The caller left before an agent answered. |
| `FAILED` | The call failed. |
| `DISMISSED` | The caller closed the window. |
| `UNAVAILABLE` | No agent was available. |

### `onError` → `CallErrorEvent`

Fired when something goes wrong.

| Field | Type |
| --- | --- |
| `callId` | `number \| undefined` |
| `callerId` | `number \| undefined` |
| `agentId` | `number \| undefined` |
| `queueId` | `number \| undefined` |
| `code` | `'INVALID_KEY' \| 'ORIGIN_NOT_ALLOWED' \| 'UNAVAILABLE' \| 'CONNECTION_FAILED' \| 'NETWORK' \| 'PERMISSION_NOT_GRANTED' \| 'UNKNOWN'` |
| `message` | `string` |

`code` values:

| Value | Meaning |
| --- | --- |
| `INVALID_KEY` | The public key is invalid. |
| `ORIGIN_NOT_ALLOWED` | Your site's origin isn't allowed for this key. |
| `UNAVAILABLE` | The business is unavailable. |
| `CONNECTION_FAILED` | The call could not be connected. |
| `NETWORK` | A network problem occurred. |
| `PERMISSION_NOT_GRANTED` | Microphone permission was denied. |
| `UNKNOWN` | An unexpected error occurred. |

## Example: check availability, then call

```tsx
import { useAmsa } from '@useamsa/react';

export function CallButton() {
  const { openCall, getAvailability } = useAmsa({ publicKey: 'YOUR_PUBLIC_KEY' });

  const handleClick = async () => {
    const availability = await getAvailability();

    if (!availability.isAvailable) {
      alert('No agents are available right now.');
      return;
    }

    await openCall(
      { queueId: 12 },
      {
        onError: (e) => {
          if (e.code === 'PERMISSION_NOT_GRANTED') {
            // Ask the user to enable the microphone in their browser settings
          }
        },
      },
    );
  };

  return <button onClick={handleClick}>Call support</button>;
}
```

## TypeScript

All types are exported from the package:

```ts
import type {
  AmsaConfig,
  AmsaContextValue,
  AvailabilityResult,
  CallCloseEvent,
  CallEndedEvent,
  CallErrorEvent,
  CallEvents,
  CallStartedEvent,
  OpenCallParams,
} from '@useamsa/react';
```

## Troubleshooting

- **No microphone prompt, or `PERMISSION_NOT_GRANTED`:** make sure your site is served over HTTPS, then check that the user hasn't blocked microphone access for your site in the browser's settings.
- **`INVALID_KEY`:** confirm the `publicKey` matches the one in your Amsa dashboard.
- **`ORIGIN_NOT_ALLOWED`:** your site's origin isn't allowed for this key. Add it to your allowed origins in the Amsa dashboard (include the exact protocol and port, e.g. `http://localhost:3000` during development).
- **No audio:** check that the correct microphone and speaker are selected in the browser and your operating system.

## Support

- Website: [useamsa.com](https://useamsa.com)
- Issues: open an issue on the [GitHub repository](https://github.com/CyntaxxTechnologies/amsa-react/issues)

## License

See the [LICENSE](LICENSE) file.