import { FakeChrome, installFakeChrome } from './black-list/testing/fake-chrome';
import { migratePasswordResetDelay } from './password-reset-delay-migration';

const PASSWORD = 'password';
const DELAY = 'password-reset-delay';

describe('migratePasswordResetDelay', () => {
    let fakeChrome: FakeChrome;

    afterEach(() => fakeChrome.restore());

    it('turns the 1 saved by 1.1.15 for "1 hour" into 60, once', async () => {
        fakeChrome = installFakeChrome({ [PASSWORD]: 's3cret', [DELAY]: 1 });

        await migratePasswordResetDelay();
        await migratePasswordResetDelay();

        expect(fakeChrome.store).toEqual({ [PASSWORD]: 's3cret', [DELAY]: 60 });
        expect(fakeChrome.setCalls).toEqual([{ [DELAY]: 60 }]);
    });

    [60, 240, 1440].forEach(delayMinutes => {
        it(`keeps a saved delay of ${delayMinutes}`, async () => {
            fakeChrome = installFakeChrome({ [PASSWORD]: 's3cret', [DELAY]: delayMinutes });

            await migratePasswordResetDelay();

            expect(fakeChrome.setCalls).toEqual([]);
        });
    });

    it('writes nothing for a password saved by a version without the reset delay', async () => {
        fakeChrome = installFakeChrome({ [PASSWORD]: 's3cret' });

        await migratePasswordResetDelay();

        expect(fakeChrome.store).toEqual({ [PASSWORD]: 's3cret' });
        expect(fakeChrome.setCalls).toEqual([]);
    });

    it('writes nothing for a user without a password', async () => {
        fakeChrome = installFakeChrome();

        await migratePasswordResetDelay();

        expect(fakeChrome.setCalls).toEqual([]);
    });
});
