import { LEGACY_ONE_HOUR_PASSWORD_RESET_DELAY, STORAGE_PASSWORD_RESET_DELAY_ID } from "src/app/shared/constants";

/**
 * Idempotent migration of the "1 hour" password reset delay that 1.1.15 saved as 1 (minute).
 * Writes nothing when no delay is saved (versions before 1.1.15, no password) or another delay is saved.
 */
export async function migratePasswordResetDelay(): Promise<void> {
    try {
        const stored = await chrome.storage.sync.get(STORAGE_PASSWORD_RESET_DELAY_ID);

        if (stored[STORAGE_PASSWORD_RESET_DELAY_ID] !== LEGACY_ONE_HOUR_PASSWORD_RESET_DELAY) {
            return;
        }

        await chrome.storage.sync.set({ [STORAGE_PASSWORD_RESET_DELAY_ID]: 60 });
    }
    catch (error) {
        console.error('password: failed to migrate the password reset delay', error);
    }
}
