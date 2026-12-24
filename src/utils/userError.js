/** An error whose message is written for the student and shown as is. */
export class UserError extends Error {
    constructor(message, code = '') {
        super(message);
        this.name = 'UserError';
        this.code = code;
    }
}

/** What to show for any error: its own words if they were written for the student, else `fallback`. */
export const messageFor = (error, fallback) => (error instanceof UserError ? error.message : fallback);
