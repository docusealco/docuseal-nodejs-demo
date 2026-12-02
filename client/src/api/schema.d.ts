/**
 * Types of the server's JSON API, used by the typed client in client.ts.
 * Maintained by hand: update them together with the server when an endpoint changes.
 */

export interface paths {
    "/api/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Health check */
        get: operations["getHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** What the SPA needs before anyone signs in */
        get: operations["getConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The signed-in account, or null when nobody is signed in */
        get: operations["getSession"];
        put?: never;
        /** Sign in with email and password */
        post: operations["login"];
        /** Sign out */
        delete: operations["logout"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/session/demo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign in as one of the demo accounts listed in the config
         * @description Signs in the demo account with that email if it exists and still has the demo password. An account that merely uses a demo email with another password is not a demo account: the answer is `422`.
         */
        post: operations["loginAsDemo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create an account and sign it in */
        post: operations["signup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Active or archived events, ordered by date */
        get: operations["listEvents"];
        put?: never;
        /** Create an event */
        post: operations["createEvent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/events/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** An event, active or archived */
        get: operations["getEvent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update an active event
         * @description The date may stay in the past; it is checked only when it changes.
         */
        patch: operations["updateEvent"];
        trace?: never;
    };
    "/api/events/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Archive an event */
        post: operations["archiveEvent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/events/{id}/attendees": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** Attendees of an event, newest first */
        get: operations["listEventAttendees"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/events/{id}/template": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /**
         * The template of an active event with what the embedded builder needs
         * @description `404` when the event has no template.
         */
        get: operations["getEventTemplate"];
        /** Use one of the account's reusable templates for an active event */
        put: operations["attachEventTemplate"];
        /** Upload PDFs as a new reusable template and use it for an active event */
        post: operations["uploadEventTemplate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Reusable templates, active or archived, newest first */
        get: operations["listTemplates"];
        put?: never;
        /** Upload PDFs as a new reusable template */
        post: operations["createTemplate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/templates/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** An active template with a token for the embedded builder */
        get: operations["getTemplate"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Store the name and party names after a save in the embedded builder */
        patch: operations["updateTemplate"];
        trace?: never;
    };
    "/api/templates/{id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** A token to open the signing form of a template in dry-run mode as one party */
        get: operations["getTemplatePreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/templates/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Archive a template here and in DocuSeal, and detach it from its events */
        post: operations["archiveTemplate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Documents of one tab, newest first */
        get: operations["listDocuments"];
        put?: never;
        /** Send a template to signers */
        post: operations["createDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload PDFs as a draft document
         * @description The draft gets its own template that is not listed among the reusable templates.
         */
        post: operations["uploadDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** A document with the token its embed needs */
        get: operations["getDocument"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a draft to its signers
         * @description `404` when the document is not a draft.
         */
        post: operations["sendDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Archive a document and its submission in DocuSeal */
        post: operations["archiveDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{id}/download": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** The signed document as a file */
        get: operations["downloadDocument"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{id}/audit-log": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        /** The audit log of a completed document as a file */
        get: operations["downloadDocumentAuditLog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/events/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        /**
         * The registration page of an event
         * @description Includes the registration this browser made earlier, which the server remembers in the session. Archived events are `404`.
         */
        get: operations["getPublicEvent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/events/{slug}/registrations": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Register for an event and get the signing form
         * @description Creates the DocuSeal submission, the attendee and the document, and remembers the registration for this browser. `422` when registration is closed or the email is already registered for the event.
         */
        post: operations["registerForEvent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/submitters/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        /** A signer, for the signing page and the confirmation page */
        get: operations["getPublicSubmitter"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/submitters/{slug}/download": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        /** The signer's copy of the document as a file */
        get: operations["downloadSignedCopy"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/webhooks/docuseal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * DocuSeal webhook
         * @description Receives `form.viewed`, `form.started`, `form.declined`, `form.completed` and `submission.expired`.
         *
         *     Each secret that is configured on the server is checked, and a failed check is `401`:
         *
         *     - `X-Webhook-Secret` equals `DOCUSEAL_WEBHOOK_SECRET`.
         *     - `X-Docuseal-Signature` is `<timestamp>.<signature>`, where the signature is the hex HMAC-SHA256 of
         *       `<timestamp>.<raw body>` with `DOCUSEAL_WEBHOOK_HMAC_SECRET` and the timestamp is at most 5 minutes
         *       away.
         *
         *     A `form.*` event changes the submitter whose `external_id` and DocuSeal id both match; a time that is
         *     already set is kept. `submission.expired` finds the submission through the `external_id` of its
         *     submitters and requires the DocuSeal id to match. Anything else is accepted and ignored.
         */
        post: operations["receiveDocusealWebhook"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Error: {
            /** @description A sentence that can be shown to the user. */
            message: string;
            /** @description Messages per input field, for `422` responses to form input. */
            errors?: {
                [key: string]: string[];
            };
        };
        Health: {
            /** @constant */
            status: "ok";
        };
        Config: {
            docuseal: components["schemas"]["DocusealConfig"];
            /** @description False until the first account is created; the SPA then sends visitors to sign up. */
            hasAccounts: boolean;
            /** @description The demo accounts that exist, for the one-click sign-in buttons. */
            demoAccounts: components["schemas"]["DemoAccount"][];
            /** @description Slug of the nearest upcoming event of a demo account that is open for registration, for the "try signing a document" link. */
            demoEventSlug: string | null;
        };
        DocusealConfig: {
            /** @description False when the API key or the user email is missing on the server. */
            configured: boolean;
            /**
             * @description Host the embedded builder and form are loaded from (the `host` option of the components).
             * @example cdn.docuseal.com
             */
            embedHost: string;
            /**
             * Format: uri
             * @description Base of a signing form URL: append `/` and a signer's `signingSlug`.
             * @example https://docuseal.com/s
             */
            formUrl: string;
            /**
             * Format: uri
             * @description Base of a template form URL: append `/` and a template's `slug`.
             * @example https://docuseal.com/d
             */
            templateFormUrl: string;
        };
        DemoAccount: {
            name: string;
            /** Format: email */
            email: string;
        };
        Account: {
            id: number;
            name: string;
            /** Format: email */
            email: string;
        };
        Session: {
            account: components["schemas"]["Account"];
        };
        CurrentSession: {
            account: components["schemas"]["Account"] | null;
        };
        LoginInput: {
            email: string;
            password: string;
        };
        DemoLoginInput: {
            /** Format: email */
            email: string;
        };
        SignupInput: {
            /** @description Organization name. */
            name: string;
            /**
             * Format: email
             * @description Unique, compared without case.
             */
            email: string;
            password: string;
        };
        /** @enum {string} */
        EventKind: "meeting" | "conference" | "sport";
        /**
         * @description Signing status.
         *
         *     - A signer is `completed`, else `declined`, else `started`, else `opened`, else `awaiting`.
         *     - A sent document is `expired` when it has an expiry time and is not completed; otherwise the least
         *       advanced status of its signers in the order `declined`, `awaiting`, `opened`, `started`,
         *       `completed`.
         *     - A document that is not sent yet is `draft`.
         * @enum {string}
         */
        Status: "draft" | "awaiting" | "opened" | "started" | "completed" | "declined" | "expired";
        TemplateSummary: {
            id: number;
            name: string;
        };
        EventSummary: {
            id: number;
            name: string;
        };
        Event: {
            id: number;
            /** @description Random public identifier used in the registration link. */
            slug: string;
            name: string;
            kind: components["schemas"]["EventKind"];
            /** Format: date */
            startsOn: string;
            description: string | null;
            /** @description True when the event has a template, is not archived and its date is today or later. */
            registrationOpen: boolean;
            template: components["schemas"]["TemplateSummary"] | null;
            attendeesCount: number;
            /** @description Attendees who completed signing. */
            signedCount: number;
            /** Format: date-time */
            archivedAt: string | null;
            /** Format: date-time */
            createdAt: string;
        };
        EventInput: {
            name: string;
            kind: components["schemas"]["EventKind"];
            /**
             * Format: date
             * @description Cannot be in the past.
             */
            startsOn: string;
            description?: string | null;
        };
        EventUpdate: {
            name?: string;
            kind?: components["schemas"]["EventKind"];
            /**
             * Format: date
             * @description Cannot be changed to a date in the past.
             */
            startsOn?: string;
            description?: string | null;
        };
        EventList: {
            data: components["schemas"]["Event"][];
            page: number;
            hasNextPage: boolean;
            counts: components["schemas"]["ArchiveCounts"];
        };
        ArchiveCounts: {
            active: number;
            archived: number;
        };
        Attendee: {
            id: number;
            name: string;
            /** Format: email */
            email: string;
            /** @description Status of the attendee's document. */
            status: components["schemas"]["Status"];
            /** Format: date-time */
            signedAt: string | null;
            /** @description Identifies the attendee's signing page, for the "Copy link" action. */
            signingSlug: string;
            /** @description The attendee's document, for "View" and "Download". */
            documentId: number | null;
            /** @description Whether the organizer archived the attendee's document. */
            documentArchived: boolean;
            /** Format: date-time */
            createdAt: string;
        };
        AttendeeList: {
            data: components["schemas"]["Attendee"][];
            page: number;
            hasNextPage: boolean;
        };
        EventTemplate: {
            template: components["schemas"]["Template"];
            builderToken: components["schemas"]["BuilderToken"];
            /** @description Other active events that use the same template and see the same field changes. */
            otherEvents: components["schemas"]["EventSummary"][];
        };
        EventTemplateInput: {
            /** @description An active reusable template of the account. */
            templateId: number;
        };
        /** @description JWT (HS256, signed with the DocuSeal API key, valid 5 hours) for the embedded builder: `{ user_email, integration_email, template_id, exp }`. */
        BuilderToken: string;
        Template: {
            id: number;
            name: string;
            /** @description DocuSeal slug of the template. */
            slug: string;
            /** @description Party names, in signing order. */
            roles: string[];
            /** @description False for the template behind a one-off uploaded document. */
            reusable: boolean;
            /** Format: date-time */
            archivedAt: string | null;
            /** Format: date-time */
            createdAt: string;
        };
        TemplateDetail: components["schemas"]["Template"] & {
            builderToken: components["schemas"]["BuilderToken"];
        };
        TemplateInput: {
            name: string;
            roles: string[];
        };
        TemplateList: {
            data: components["schemas"]["Template"][];
            page: number;
            hasNextPage: boolean;
            counts: components["schemas"]["ArchiveCounts"];
        };
        TemplatePreview: {
            template: components["schemas"]["Template"];
            /** @description The party the form is opened as. */
            role: string;
            /** @description JWT (HS256, signed with the DocuSeal API key, valid 5 hours) for the embedded form: `{ slug: template slug, role, dry_run: true, exp }`. */
            token: string;
        };
        FilesUpload: {
            /** @description One to ten PDFs (`application/pdf`), each up to 50 MB. */
            files: string[];
        };
        TemplateUpload: {
            /** @description One to ten PDFs (`application/pdf`), each up to 50 MB. */
            files: string[];
            /** @description Template name. Defaults to the first file name without its extension. */
            name?: string;
        };
        /**
         * @description `all`: not archived. `registrations`: created by event registrations. `one-off`: sent by the organizer without an event. `archived`: archived.
         * @default all
         * @enum {string}
         */
        DocumentTab: "all" | "registrations" | "one-off" | "archived";
        Signer: {
            name: string;
            /** Format: email */
            email: string | null;
            /** @description The party of the template this signer fills in. */
            role: string | null;
            status: components["schemas"]["Status"];
            /** @description Identifies the signer's signing page, for the "Copy link" action. */
            signingSlug: string;
            /** Format: date-time */
            completedAt: string | null;
        };
        Document: {
            id: number;
            status: components["schemas"]["Status"];
            template: components["schemas"]["Template"];
            /** @description The event whose registration created the document; null for a one-off document. */
            event: components["schemas"]["EventSummary"] | null;
            /** @description Empty while the document is a draft. */
            signers: components["schemas"]["Signer"][];
            /**
             * Format: date-time
             * @description When every signer had completed.
             */
            completedAt: string | null;
            /** Format: date-time */
            archivedAt: string | null;
            /** Format: date-time */
            createdAt: string;
        };
        DocumentDetail: components["schemas"]["Document"] & {
            /** @description Present while the document is a draft. */
            builderToken: components["schemas"]["BuilderToken"] | null;
            /** @description Present once the document is sent. JWT (HS256, signed with the DocuSeal API key, valid 5 hours) to show the first signer's form in preview mode: `{ slug: signingSlug, preview: true, exp }`. */
            previewToken: string | null;
        };
        DocumentList: {
            data: components["schemas"]["Document"][];
            page: number;
            hasNextPage: boolean;
            counts: {
                all: number;
                registrations: number;
                oneOff: number;
                archived: number;
            };
        };
        SignerInput: {
            /** @description The party of the template this signer fills in. */
            role?: string | null;
            /** @description Full name. Required for every signer. */
            name: string;
            /** @description Optional. An empty string is the same as no email. */
            email?: string | null;
        };
        InvitationMessage: {
            subject?: string | null;
            /** @description May contain `{{submitter.link}}`. */
            body?: string | null;
        };
        Invitation: {
            /** @description One per party of the template. */
            signers: components["schemas"]["SignerInput"][];
            /**
             * @description Whether DocuSeal emails the signers.
             * @default false
             */
            sendEmail: boolean;
            message?: components["schemas"]["InvitationMessage"] | null;
        };
        DocumentInput: components["schemas"]["Invitation"] & {
            /** @description An active template of the account. */
            templateId: number;
        };
        PublicEvent: {
            slug: string;
            name: string;
            kind: components["schemas"]["EventKind"];
            /** Format: date */
            startsOn: string;
            description: string | null;
            organizerName: string;
            /** @description Name of the document attendees sign; null when the event has none yet. */
            documentName: string | null;
            registrationOpen: boolean;
            /** @description The registration made earlier from this browser, if any. */
            registration: components["schemas"]["Registration"] | null;
        };
        RegistrationInput: {
            /** @description Full name. Prefills the `Full Name` field of the document. */
            name: string;
            /**
             * Format: email
             * @description Can register for an event once.
             */
            email: string;
        };
        Registration: {
            name: string;
            /** @description Identifies the attendee's signing page. */
            signingSlug: string;
            /** @description Whether the attendee has signed. */
            completed: boolean;
        };
        PublicSubmitter: {
            /** @description The `signingSlug`. The signing form URL is the config's `formUrl`, `/` and this slug. */
            slug: string;
            name: string;
            /** Format: email */
            email: string | null;
            status: components["schemas"]["Status"];
            /** Format: date-time */
            completedAt: string | null;
            documentName: string;
            organizerName: string;
            /** @description The event the signer registered for; null for a one-off document. */
            event: components["schemas"]["PublicEventSummary"] | null;
        };
        PublicEventSummary: {
            slug: string;
            name: string;
            kind: components["schemas"]["EventKind"];
            /** Format: date */
            startsOn: string;
        };
        /** @description A DocuSeal webhook payload. Only the properties the demo reads are listed. */
        WebhookEvent: {
            /** @example form.completed */
            event_type: string;
            /** Format: date-time */
            timestamp?: string;
            data: {
                /** @description DocuSeal id of the submitter (`form.*`) or of the submission (`submission.expired`). */
                id?: number;
                external_id?: string | null;
                /** Format: date-time */
                opened_at?: string | null;
                /** Format: date-time */
                started_at?: string | null;
                /** Format: date-time */
                declined_at?: string | null;
                /** Format: date-time */
                completed_at?: string | null;
                /** Format: date-time */
                expire_at?: string | null;
                submitters?: ({
                    external_id?: string | null;
                } & {
                    [key: string]: unknown;
                })[];
            } & {
                [key: string]: unknown;
            };
        };
    };
    responses: {
        /** @description The signed-in account. */
        Session: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Session"];
            };
        };
        /** @description The event. */
        Event: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Event"];
            };
        };
        /** @description The document. */
        Document: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Document"];
            };
        };
        /** @description The file, sent with `Content-Disposition: attachment`. */
        File: {
            headers: {
                "Content-Disposition"?: string;
                [name: string]: unknown;
            };
            content: {
                "application/pdf": string;
            };
        };
        /** @description Not signed in. */
        Unauthorized: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The record does not exist or belongs to another account. */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The input was rejected. `message` is for the user; `errors` lists the messages per field. */
        ValidationError: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description DocuSeal could not be reached or rejected the request. `message` is for the user. */
        ServiceUnavailable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: {
        Id: number;
        Slug: string;
        /** @description Page number from 1. */
        Page: number;
        /** @description `true` lists the archived records instead of the active ones. */
        Archived: boolean;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The server is up. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Health"];
                };
            };
        };
    };
    getConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description App configuration. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Config"];
                };
            };
        };
    };
    getSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The current session. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CurrentSession"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginInput"];
            };
        };
        responses: {
            200: components["responses"]["Session"];
            /** @description The email or password is incorrect. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Signed out. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    loginAsDemo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DemoLoginInput"];
            };
        };
        responses: {
            200: components["responses"]["Session"];
            422: components["responses"]["ValidationError"];
        };
    };
    signup: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignupInput"];
            };
        };
        responses: {
            201: components["responses"]["Session"];
            422: components["responses"]["ValidationError"];
        };
    };
    listEvents: {
        parameters: {
            query?: {
                /** @description `true` lists the archived records instead of the active ones. */
                archived?: components["parameters"]["Archived"];
                /** @description Page number from 1. */
                page?: components["parameters"]["Page"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of events. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventList"];
                };
            };
            401: components["responses"]["Unauthorized"];
        };
    };
    createEvent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventInput"];
            };
        };
        responses: {
            201: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            422: components["responses"]["ValidationError"];
        };
    };
    getEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
        };
    };
    updateEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventUpdate"];
            };
        };
        responses: {
            200: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
        };
    };
    archiveEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
        };
    };
    listEventAttendees: {
        parameters: {
            query?: {
                /** @description Page number from 1. */
                page?: components["parameters"]["Page"];
            };
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of attendees. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttendeeList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
        };
    };
    getEventTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The template, a builder token and the other active events that use the same template. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventTemplate"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    attachEventTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventTemplateInput"];
            };
        };
        responses: {
            200: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
        };
    };
    uploadEventTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["TemplateUpload"];
            };
        };
        responses: {
            201: components["responses"]["Event"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    listTemplates: {
        parameters: {
            query?: {
                /** @description `true` lists the archived records instead of the active ones. */
                archived?: components["parameters"]["Archived"];
                /** @description Page number from 1. */
                page?: components["parameters"]["Page"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of templates. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TemplateList"];
                };
            };
            401: components["responses"]["Unauthorized"];
        };
    };
    createTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["TemplateUpload"];
            };
        };
        responses: {
            /** @description The new template. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            401: components["responses"]["Unauthorized"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    getTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The template and a builder token. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TemplateDetail"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    updateTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TemplateInput"];
            };
        };
        responses: {
            /** @description The updated template. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
        };
    };
    getTemplatePreview: {
        parameters: {
            query?: {
                /** @description Party name. Defaults to the first party of the template. */
                role?: string;
            };
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The template, the chosen party and the preview token. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TemplatePreview"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    archiveTemplate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The archived template. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    listDocuments: {
        parameters: {
            query?: {
                tab?: components["schemas"]["DocumentTab"];
                /** @description Page number from 1. */
                page?: components["parameters"]["Page"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of documents with the size of every tab. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DocumentList"];
                };
            };
            401: components["responses"]["Unauthorized"];
        };
    };
    createDocument: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DocumentInput"];
            };
        };
        responses: {
            201: components["responses"]["Document"];
            401: components["responses"]["Unauthorized"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    uploadDocument: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["FilesUpload"];
            };
        };
        responses: {
            201: components["responses"]["Document"];
            401: components["responses"]["Unauthorized"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    getDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The document, a builder token while it is a draft and a preview token once it is sent. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DocumentDetail"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    sendDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Invitation"];
            };
        };
        responses: {
            200: components["responses"]["Document"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    archiveDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["Document"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    downloadDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["File"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    downloadDocumentAuditLog: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["parameters"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["File"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    getPublicEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The event as an attendee sees it. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicEvent"];
                };
            };
            404: components["responses"]["NotFound"];
        };
    };
    registerForEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegistrationInput"];
            };
        };
        responses: {
            /** @description The registration. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Registration"];
                };
            };
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationError"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    getPublicSubmitter: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The signer with the event it registered for, if any. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicSubmitter"];
                };
            };
            404: components["responses"]["NotFound"];
        };
    };
    downloadSignedCopy: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["parameters"]["Slug"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["File"];
            404: components["responses"]["NotFound"];
            502: components["responses"]["ServiceUnavailable"];
        };
    };
    receiveDocusealWebhook: {
        parameters: {
            query?: never;
            header?: {
                "X-Webhook-Secret"?: string;
                "X-Docuseal-Signature"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebhookEvent"];
            };
        };
        responses: {
            /** @description Accepted, whether or not it matched a record. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The body is not JSON. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description A configured secret did not match. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
