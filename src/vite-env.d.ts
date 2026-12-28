/// <reference types="vite/client" />

// FormContainer reads process.env, which the build replaces with an empty object.
declare const process: { env: Record<string, string | undefined> };
