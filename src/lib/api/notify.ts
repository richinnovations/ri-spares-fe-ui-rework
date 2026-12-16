// src/lib/api/notify.ts
//
// Thin wrappers over Mantine notifications for API feedback. `notifyError` is wired into
// the TanStack Query cache's global onError (see providers/QueryProvider.tsx) so failures
// surface once, centrally — hooks should only add *success* notifications.

import { notifications } from '@mantine/notifications';
import { toApiError } from './errors';

/** Show a single red notification for any thrown value (normalized via toApiError). */
export function notifyError(err: unknown, fallback = 'Something went wrong'): void {
  const apiError = toApiError(err, fallback);
  // A cancelled request is expected churn (navigation, unmount) — never toast it.
  if (apiError.code === 'CANCELLED') return;

  notifications.show({
    color: 'red',
    title: 'Error',
    message: apiError.message,
  });
}

/** Show a green success notification. */
export function notifySuccess(message: string, title = 'Success'): void {
  notifications.show({ color: 'green', title, message });
}
